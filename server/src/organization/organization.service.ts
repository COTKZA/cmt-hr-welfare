import { ConflictException, Injectable } from '@nestjs/common';
import { isUniqueViolation } from '../common/document-no.js';
import type { positions } from '../generated/prisma/client.js';
import type {
  CreateDepartmentDto,
  CreatePositionDto,
  UpdateDepartmentDto,
  UpdatePositionDto,
} from './dto/organization.dto.js';
import {
  OrganizationRepository,
  type UnitKind,
  type UnitRow,
} from './organization.repository.js';

function toResponse(row: UnitRow) {
  return {
    id: row.id,
    code: row.code,
    nameTh: row.name_th,
    isActive: row.is_active,
  };
}

function toPosition(row: positions) {
  return {
    id: row.id,
    nameTh: row.name_th,
    nameEn: row.name_en,
    isActive: row.is_active,
  };
}

@Injectable()
export class OrganizationService {
  constructor(private readonly repository: OrganizationRepository) {}

  async list(kind: UnitKind) {
    return (await this.repository.list(kind)).map(toResponse);
  }

  async create(kind: UnitKind, dto: CreateDepartmentDto) {
    const row = await this.rejectDuplicate(
      this.repository.create(kind, {
        code: dto.code,
        name_th: dto.nameTh,
        is_active: dto.isActive,
      }),
      'มีรหัสนี้อยู่แล้ว',
    );
    return toResponse(row);
  }

  async update(kind: UnitKind, id: number, dto: UpdateDepartmentDto) {
    const row = await this.rejectDuplicate(
      this.repository.update(kind, id, {
        code: dto.code,
        name_th: dto.nameTh,
        is_active: dto.isActive,
      }),
      'มีรหัสนี้อยู่แล้ว',
    );
    return toResponse(row);
  }

  async listPositions() {
    return (await this.repository.listPositions()).map(toPosition);
  }

  async createPosition(dto: CreatePositionDto) {
    const row = await this.rejectDuplicate(
      this.repository.createPosition({
        name_th: dto.nameTh,
        name_en: dto.nameEn,
        is_active: dto.isActive,
      }),
      'มีชื่อตำแหน่งนี้อยู่แล้ว',
    );
    return toPosition(row);
  }

  async updatePosition(id: number, dto: UpdatePositionDto) {
    const row = await this.rejectDuplicate(
      this.repository.updatePosition(id, {
        name_th: dto.nameTh,
        name_en: dto.nameEn,
        is_active: dto.isActive,
      }),
      'มีชื่อตำแหน่งนี้อยู่แล้ว',
    );
    return toPosition(row);
  }

  private async rejectDuplicate<T>(saving: Promise<T>, message: string) {
    try {
      return await saving;
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(message);
      }
      throw error;
    }
  }
}
