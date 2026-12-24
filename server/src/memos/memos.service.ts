import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth-user.js';
import { toBuddhistYear, toDbDate, toDbTime, today } from '../common/dates.js';
import { toPage } from '../common/list-query.dto.js';
import { FormRevisionsService } from '../form-revisions/form-revisions.service.js';
import type { CreateMemoDto } from './dto/create-memo.dto.js';
import type { ListMemosDto } from './dto/list-memos.dto.js';
import type {
  CloseMemoResponseDto,
  SaveMemoResponseDto,
} from './dto/memo-response.dto.js';
import type { UpdateMemoDto } from './dto/update-memo.dto.js';
import { toMemoDetail, toMemoListItem } from './memos.mapper.js';
import { type MemoRow, MemosRepository } from './memos.repository.js';

/** Detail fields are stored only when their checkbox is selected. */
function toColumns(dto: UpdateMemoDto) {
  return {
    to_text: dto.toText,
    cc_text: dto.ccText ?? null,
    subject: dto.subject,
    urgency: dto.urgency,
    urgency_other: dto.urgency === 'OTHER' ? dto.urgencyOther : null,
    body: dto.body,
    req_handle: dto.reqHandle,
    req_file: dto.reqFile,
    req_approval: dto.reqApproval,
    req_comment: dto.reqComment,
    req_contact: dto.reqContact,
    contact_by_time: dto.reqContact ? toDbTime(dto.contactByTime!) : null,
    req_return: dto.reqReturn,
    return_item: dto.reqReturn ? dto.returnItem : null,
    req_inform: dto.reqInform,
    inform_by_at: dto.reqInform ? new Date(dto.informByAt!) : null,
  };
}

@Injectable()
export class MemosService {
  constructor(
    private readonly repository: MemosRepository,
    private readonly formRevisions: FormRevisionsService,
  ) {}

  async list(query: ListMemosDto) {
    const [rows, total] = await this.repository.list(query);
    return toPage(rows.map(toMemoListItem), total, query);
  }

  async findOne(id: number) {
    return toMemoDetail(await this.load(id));
  }

  async create(dto: CreateMemoDto, user: AuthUser) {
    const id = await this.repository.create(
      {
        ...toColumns(dto),
        department_id: dto.departmentId,
        memo_year_be: toBuddhistYear(today()),
        prepared_by: user.id,
      },
      dto.sickVisitId ?? null,
    );
    return this.findOne(id);
  }

  /** Editing a reviewed memo requires a new review. */
  async update(id: number, dto: UpdateMemoDto) {
    await this.load(id);
    const updated = await this.repository.updateIf(
      id,
      { approved_at: null },
      { ...toColumns(dto), reviewed_by: null, reviewed_at: null },
    );
    if (!updated) throw new ConflictException('Memo ที่อนุมัติแล้วแก้ไขไม่ได้');
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const memo = await this.load(id);
    if (memo.sick_visits.length > 0) {
      throw new ConflictException('Memo นี้ผูกกับรายการเยี่ยมไข้อยู่ ให้ยกเลิกการผูกก่อนลบ');
    }
    if (!(await this.repository.deleteUnapproved(id))) {
      throw new ConflictException('Memo ที่อนุมัติแล้วลบไม่ได้');
    }
  }

  async review(id: number, user: AuthUser) {
    await this.load(id);
    const updated = await this.repository.updateIf(
      id,
      { reviewed_at: null, approved_at: null },
      { reviewed_by: user.id, reviewed_at: new Date() },
    );
    if (!updated) throw new ConflictException('Memo นี้ทบทวนแล้ว');
    return this.findOne(id);
  }

  async approve(id: number, user: AuthUser) {
    const memo = await this.load(id);
    if (!memo.reviewed_at) {
      throw new ConflictException('ต้องทบทวน Memo ก่อนอนุมัติ');
    }
    // Match the review time so content edited in the meantime cannot be approved.
    const updated = await this.repository.updateIf(
      id,
      { reviewed_at: memo.reviewed_at, approved_at: null },
      { approved_by: user.id, approved_at: new Date() },
    );
    if (!updated) {
      throw new ConflictException('Memo นี้ถูกแก้ไขหรืออนุมัติไปแล้ว');
    }
    return this.findOne(id);
  }

  async addResponse(id: number, dto: SaveMemoResponseDto) {
    const memo = await this.load(id);
    if (!memo.approved_at) {
      throw new ConflictException('บันทึกการตอบกลับได้เมื่อ Memo อนุมัติแล้ว');
    }
    await this.repository.createResponse({
      memo_id: id,
      ...(await this.responseColumns(dto)),
    });
    return this.findOne(id);
  }

  async updateResponse(
    id: number,
    responseId: number,
    dto: SaveMemoResponseDto,
  ) {
    this.requireResponse(await this.load(id), responseId);
    const updated = await this.repository.updateOpenResponse(
      id,
      responseId,
      await this.responseColumns(dto),
    );
    if (!updated) throw new ConflictException('เรื่องที่ปิดแล้วแก้ไขไม่ได้');
    return this.findOne(id);
  }

  async closeResponse(
    id: number,
    responseId: number,
    dto: CloseMemoResponseDto,
    user: AuthUser,
  ) {
    this.requireResponse(await this.load(id), responseId);
    const updated = await this.repository.updateOpenResponse(id, responseId, {
      closed_by: user.id,
      closed_position_id: dto.positionId ?? null,
      closed_date: toDbDate(today()),
    });
    if (!updated) throw new ConflictException('เรื่องนี้ปิดไปแล้ว');
    return this.findOne(id);
  }

  async print(id: number) {
    const [memo, form] = await Promise.all([
      this.findOne(id),
      this.formRevisions.current('FR-GA-004'),
    ]);
    return { memo, form };
  }

  private async load(id: number): Promise<MemoRow> {
    const row = await this.repository.find(id);
    if (!row) throw new NotFoundException('ไม่พบ Memo');
    return row;
  }

  private requireResponse(memo: MemoRow, responseId: number) {
    if (!memo.memo_responses.some((response) => response.id === responseId)) {
      throw new NotFoundException('ไม่พบการตอบกลับ');
    }
  }

  private async responseColumns(dto: SaveMemoResponseDto) {
    const employee = await this.repository.findEmployee(dto.handledById);
    if (!employee) throw new BadRequestException('ไม่พบผู้ดำเนินการ');
    return {
      related_persons: dto.relatedPersons ?? null,
      via_direct: dto.viaDirect,
      via_phone: dto.viaPhone,
      via_meeting: dto.viaMeeting,
      via_morning_talk: dto.viaMorningTalk,
      via_other: dto.viaOther ?? null,
      informed_at: dto.informedAt ? new Date(dto.informedAt) : null,
      other_note: dto.otherNote ?? null,
      handled_by: dto.handledById,
      handled_position_id: employee.position_id,
      handled_date: toDbDate(dto.handledDate),
    };
  }
}
