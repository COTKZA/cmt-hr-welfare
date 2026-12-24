import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean } from 'class-validator';
import {
  IsCode,
  IsNullableText,
  IsOmittable,
  IsText,
} from '../../common/validators.js';

class CreateUnitDto {
  @IsOmittable()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateCompanyDto extends CreateUnitDto {
  @IsCode(10)
  code: string;

  @IsText(200)
  nameTh: string;
}

export class CreateDepartmentDto extends CreateUnitDto {
  @IsCode(20)
  code: string;

  @IsText(150)
  nameTh: string;
}

export class CreatePositionDto extends CreateUnitDto {
  @IsText(150)
  nameTh: string;

  @IsNullableText(150)
  nameEn?: string | null;
}

export class UpdateCompanyDto extends PartialType(CreateCompanyDto, {
  skipNullProperties: false,
}) {}

export class UpdateDepartmentDto extends PartialType(CreateDepartmentDto, {
  skipNullProperties: false,
}) {}

export class UpdatePositionDto extends PartialType(CreatePositionDto, {
  skipNullProperties: false,
}) {}
