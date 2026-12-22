import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export type UnitKind = 'companies' | 'departments' | 'positions';

export interface UnitRow {
  id: number;
  code: string;
  name_th: string;
  is_active: boolean;
}

type UnitData = Omit<UnitRow, 'id' | 'is_active'> & { is_active?: boolean };

/** สามตารางนี้มีคอลัมน์เหมือนกัน จึงเรียกผ่านรูปแบบเดียวกันได้ */
interface UnitTable {
  findMany(args: { orderBy: { code: 'asc' } }): Promise<UnitRow[]>;
  create(args: { data: UnitData }): Promise<UnitRow>;
  update(args: {
    where: { id: number };
    data: Partial<UnitData>;
  }): Promise<UnitRow>;
}

@Injectable()
export class OrganizationRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(kind: UnitKind) {
    return this.table(kind).findMany({ orderBy: { code: 'asc' } });
  }

  create(kind: UnitKind, data: UnitData) {
    return this.table(kind).create({ data });
  }

  update(kind: UnitKind, id: number, data: Partial<UnitData>) {
    return this.table(kind).update({ where: { id }, data });
  }

  private table(kind: UnitKind): UnitTable {
    return this.prisma[kind] as unknown as UnitTable;
  }
}
