import { ConflictException, Injectable } from '@nestjs/common';
import { isUniqueViolation } from '../common/document-no.js';
import { fromDbDate, toDbDate, today } from '../common/dates.js';
import type { form_revisions } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateFormRevisionDto,
  FormCode,
} from './dto/create-form-revision.dto.js';

function toResponse(row: form_revisions) {
  return {
    id: row.id,
    formCode: row.form_code,
    revisionNo: row.revision_no,
    titleTh: row.title_th,
    effectiveDate: fromDbDate(row.effective_date),
  };
}

@Injectable()
export class FormRevisionsService {
  constructor(private readonly prisma: PrismaService) {}

  async list() {
    const rows = await this.prisma.form_revisions.findMany({
      orderBy: [{ form_code: 'asc' }, { revision_no: 'desc' }],
    });
    return rows.map(toResponse);
  }

  async create(dto: CreateFormRevisionDto) {
    try {
      return toResponse(
        await this.prisma.form_revisions.create({
          data: {
            form_code: dto.formCode,
            revision_no: dto.revisionNo,
            title_th: dto.titleTh,
            effective_date: toDbDate(dto.effectiveDate),
          },
        }),
      );
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('แบบฟอร์มนี้มีครั้งที่แก้ไขนี้อยู่แล้ว');
      }
      throw error;
    }
  }

  /** Revision in effect today, printed in the form footer. */
  async current(formCode: FormCode) {
    const row = await this.prisma.form_revisions.findFirst({
      where: {
        form_code: formCode,
        effective_date: { lte: toDbDate(today()) },
      },
      orderBy: [{ effective_date: 'desc' }, { revision_no: 'desc' }],
    });
    return row && toResponse(row);
  }
}
