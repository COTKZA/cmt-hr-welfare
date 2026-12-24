import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import {
  fromDbDate,
  fromDbDateOrNull,
  toDbDate,
  toDbDateOrNull,
} from '../common/dates.js';
import { isUniqueViolation } from '../common/document-no.js';
import { toMoney } from '../common/money.js';
import type { Prisma, relationships } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateRelationshipDto,
  SaveFuneralRateDto,
  UpdateRelationshipDto,
} from './dto/funeral-rates.dto.js';

const include = {
  relationships: true,
  companies: true,
} satisfies Prisma.funeral_benefit_ratesInclude;

type RateRow = Prisma.funeral_benefit_ratesGetPayload<{
  include: typeof include;
}>;

function toRelationship(row: relationships) {
  return {
    code: row.code,
    nameTh: row.name_th,
    sortOrder: row.sort_order,
    isActive: row.is_active,
  };
}

function toRate(row: RateRow) {
  return {
    id: row.id,
    relationship: {
      code: row.relationships.code,
      nameTh: row.relationships.name_th,
    },
    company: row.companies && {
      id: row.companies.id,
      code: row.companies.code,
      nameTh: row.companies.name_th,
    },
    minLevel: row.min_level,
    maxLevel: row.max_level,
    minServiceMonths: row.min_service_months,
    maxServiceMonths: row.max_service_months,
    amount: toMoney(row.amount),
    effectiveFrom: fromDbDate(row.effective_from),
    effectiveTo: fromDbDateOrNull(row.effective_to),
  };
}

@Injectable()
export class FuneralRatesService {
  constructor(private readonly prisma: PrismaService) {}

  async listRelationships() {
    const rows = await this.prisma.relationships.findMany({
      orderBy: { sort_order: 'asc' },
    });
    return rows.map(toRelationship);
  }

  async createRelationship(dto: CreateRelationshipDto) {
    try {
      return toRelationship(
        await this.prisma.relationships.create({
          data: {
            code: dto.code,
            name_th: dto.nameTh,
            sort_order: dto.sortOrder,
            is_active: dto.isActive,
          },
        }),
      );
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('มีรหัสความสัมพันธ์นี้อยู่แล้ว');
      }
      throw error;
    }
  }

  async updateRelationship(code: string, dto: UpdateRelationshipDto) {
    return toRelationship(
      await this.prisma.relationships.update({
        where: { code },
        data: {
          name_th: dto.nameTh,
          sort_order: dto.sortOrder,
          is_active: dto.isActive,
        },
      }),
    );
  }

  async listRates() {
    const rows = await this.prisma.funeral_benefit_rates.findMany({
      include,
      orderBy: [
        { relationships: { sort_order: 'asc' } },
        { company_id: 'asc' },
        { effective_from: 'desc' },
        { min_level: 'desc' },
        { min_service_months: 'asc' },
      ],
    });
    return rows.map(toRate);
  }

  createRate(dto: SaveFuneralRateDto) {
    return this.saveRate(null, dto);
  }

  updateRate(id: number, dto: SaveFuneralRateDto) {
    return this.saveRate(id, dto);
  }

  private async saveRate(id: number | null, dto: SaveFuneralRateDto) {
    const max = dto.maxServiceMonths ?? null;
    if (max !== null && max <= dto.minServiceMonths) {
      throw new BadRequestException('อายุงานสิ้นสุดต้องมากกว่าอายุงานเริ่มต้น');
    }
    const minLevel = dto.minLevel ?? null;
    const maxLevel = dto.maxLevel ?? null;
    if ((minLevel === null) !== (maxLevel === null)) {
      throw new BadRequestException('กรุณากรอกระดับให้ครบทั้งสองช่อง หรือเว้นว่างทั้งคู่');
    }
    if (minLevel !== null && maxLevel !== null && maxLevel < minLevel) {
      throw new BadRequestException('ระดับสิ้นสุดต้องไม่น้อยกว่าระดับเริ่มต้น');
    }
    if (dto.effectiveTo && dto.effectiveTo < dto.effectiveFrom) {
      throw new BadRequestException('วันสิ้นสุดต้องไม่ก่อนวันที่เริ่มใช้');
    }
    const data = {
      relationship_code: dto.relationshipCode,
      company_id: dto.companyId ?? null,
      min_level: minLevel,
      max_level: maxLevel,
      min_service_months: dto.minServiceMonths,
      max_service_months: max,
      amount: dto.amount,
      effective_from: toDbDate(dto.effectiveFrom),
      effective_to: toDbDateOrNull(dto.effectiveTo),
    };
    const row = await this.prisma.$transaction(async (tx) => {
      // Lock the relationship so concurrent requests cannot save overlapping ranges.
      await tx.$queryRaw`
        SELECT code FROM relationships WHERE code = ${dto.relationshipCode} FOR UPDATE`;
      const overlapping = await tx.funeral_benefit_rates.findFirst({
        where: {
          ...(id !== null && { id: { not: id } }),
          relationship_code: data.relationship_code,
          company_id: data.company_id,
          ...(max !== null && { min_service_months: { lt: max } }),
          ...(data.effective_to && {
            effective_from: { lte: data.effective_to },
          }),
          AND: [
            ...(minLevel !== null && maxLevel !== null
              ? [
                  {
                    OR: [
                      { min_level: null },
                      {
                        min_level: { lte: maxLevel },
                        max_level: { gte: minLevel },
                      },
                    ],
                  },
                ]
              : []),
            {
              OR: [
                { max_service_months: null },
                { max_service_months: { gt: data.min_service_months } },
              ],
            },
            {
              OR: [
                { effective_to: null },
                { effective_to: { gte: data.effective_from } },
              ],
            },
          ],
        },
      });
      if (overlapping) {
        throw new ConflictException(
          'ระดับ อายุงาน และวันที่ใช้ทับกับอัตราที่มีอยู่ ให้กำหนดวันสิ้นสุดของอัตราเดิมก่อน',
        );
      }
      return id === null
        ? tx.funeral_benefit_rates.create({ data, include })
        : tx.funeral_benefit_rates.update({ where: { id }, data, include });
    });
    return toRate(row);
  }
}
