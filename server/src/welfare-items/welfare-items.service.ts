import { ConflictException, Injectable } from '@nestjs/common';
import { isUniqueViolation } from '../common/document-no.js';
import { toMoneyOrNull } from '../common/money.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateWelfareItemDto,
  UpdateItemVariantDto,
  UpdateWelfareItemDto,
} from './dto/welfare-items.dto.js';
import { SURVEY_ITEM_CODES, SURVEY_ONLY_ITEM_CODES } from './item-codes.js';

const withVariants = {
  item_variants: {
    include: { sizes: true },
    orderBy: { sizes: { sort_order: 'asc' } },
  },
} satisfies Prisma.welfare_itemsInclude;

type ItemRow = Prisma.welfare_itemsGetPayload<{ include: typeof withVariants }>;

function toResponse(row: ItemRow) {
  return {
    id: row.id,
    code: row.code,
    nameTh: row.name_th,
    category: row.category,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    usedInSurvey: SURVEY_ITEM_CODES.includes(row.code),
    usedInNewHire: !SURVEY_ONLY_ITEM_CODES.includes(row.code),
    variants: row.item_variants.map((variant) => ({
      id: variant.id,
      sizeId: variant.size_id,
      sizeCode: variant.sizes.code,
      currentPrice: toMoneyOrNull(variant.current_price),
      isActive: variant.is_active,
    })),
  };
}

@Injectable()
export class WelfareItemsService {
  constructor(private readonly prisma: PrismaService) {}

  async list() {
    const rows = await this.prisma.welfare_items.findMany({
      include: withVariants,
      orderBy: { sort_order: 'asc' },
    });
    return rows.map(toResponse);
  }

  async listSizes() {
    const rows = await this.prisma.sizes.findMany({
      orderBy: { sort_order: 'asc' },
    });
    return rows.map((row) => ({ id: row.id, code: row.code }));
  }

  /** Creates the item with its variants: every size for shirts, FREE for everything else. */
  async create(dto: CreateWelfareItemDto) {
    const sizes = await this.prisma.sizes.findMany({
      where: { code: dto.category === 'SHIRT' ? { not: 'FREE' } : 'FREE' },
    });
    try {
      return toResponse(
        await this.prisma.welfare_items.create({
          data: {
            code: dto.code,
            name_th: dto.nameTh,
            category: dto.category,
            sort_order: dto.sortOrder,
            is_active: dto.isActive,
            item_variants: {
              create: sizes.map((size) => ({ size_id: size.id })),
            },
          },
          include: withVariants,
        }),
      );
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('มีรหัสสิ่งของนี้อยู่แล้ว');
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdateWelfareItemDto) {
    return toResponse(
      await this.prisma.welfare_items.update({
        where: { id },
        data: {
          name_th: dto.nameTh,
          sort_order: dto.sortOrder,
          is_active: dto.isActive,
        },
        include: withVariants,
      }),
    );
  }

  async updateVariant(id: number, dto: UpdateItemVariantDto): Promise<void> {
    await this.prisma.item_variants.update({
      where: { id },
      data: { current_price: dto.currentPrice, is_active: dto.isActive },
    });
  }
}
