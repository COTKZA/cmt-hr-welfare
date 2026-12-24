import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  Max,
  ValidateNested,
} from 'class-validator';
import { ListQueryDto } from '../../common/list-query.dto.js';
import { IsDateOnly } from '../../common/validators.js';
import { IsSignature } from '../../files/signature.js';

export class IssueItemDto {
  @IsInt()
  @IsPositive()
  variantId: number;

  @IsInt()
  @IsPositive()
  @Max(999)
  quantity: number;
}

export class SaveNewHireIssueDto {
  @IsDateOnly()
  issueDate: string;

  @IsInt()
  @IsPositive()
  employeeId: number;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ArrayUnique((item: IssueItemDto) => item.variantId)
  @ValidateNested({ each: true })
  @Type(() => IssueItemDto)
  items: IssueItemDto[];
}

export class ListNewHireIssuesDto extends ListQueryDto {
  @IsOptional()
  @IsDateOnly()
  from?: string;

  @IsOptional()
  @IsDateOnly()
  to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  departmentId?: number;

  @IsOptional()
  @IsIn(['WAITING_RECEIPT', 'RECEIVED'])
  status?: 'WAITING_RECEIPT' | 'RECEIVED';
}

export class ReceiveNewHireIssueDto {
  @IsSignature()
  signature: string;
}

export class PrintNewHireIssuesDto {
  @IsDateOnly()
  date: string;
}
