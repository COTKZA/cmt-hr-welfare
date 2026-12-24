import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

export type UnitKind = 'companies' | 'departments';

export interface UnitRow {
  id: number;
  code: string;
  name_th: string;
  is_active: boolean;
}

type UnitData = Omit<UnitRow, 'id' | 'is_active'> & { is_active?: boolean };

/** Both tables share the same columns, so they can use one interface. */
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

  listPositions() {
    return this.prisma.positions.findMany({ orderBy: { name_th: 'asc' } });
  }

  createPosition(data: Prisma.positionsCreateInput) {
    return this.prisma.positions.create({ data });
  }

  updatePosition(id: number, data: Prisma.positionsUpdateInput) {
    return this.prisma.positions.update({ where: { id }, data });
  }

  private table(kind: UnitKind): UnitTable {
    return this.prisma[kind] as unknown as UnitTable;
  }
}
