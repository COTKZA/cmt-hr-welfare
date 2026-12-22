import { ConflictException, Injectable } from '@nestjs/common';
import { isUniqueViolation } from '../common/document-no.js';
import type {
  CreateDepartmentDto,
  UpdateDepartmentDto,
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

@Injectable()
export class OrganizationService {
  constructor(private readonly repository: OrganizationRepository) {}

  async list(kind: UnitKind) {
    return (await this.repository.list(kind)).map(toResponse);
  }

  create(kind: UnitKind, dto: CreateDepartmentDto) {
    return this.rejectDuplicate(
      this.repository.create(kind, {
        code: dto.code,
        name_th: dto.nameTh,
        is_active: dto.isActive,
      }),
    );
  }

  update(kind: UnitKind, id: number, dto: UpdateDepartmentDto) {
    return this.rejectDuplicate(
      this.repository.update(kind, id, {
        code: dto.code,
        name_th: dto.nameTh,
        is_active: dto.isActive,
      }),
    );
  }

  private async rejectDuplicate(saving: Promise<UnitRow>) {
    try {
      return toResponse(await saving);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('มีรหัสนี้อยู่แล้ว');
      }
      throw error;
    }
  }
}
