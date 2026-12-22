import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean } from 'class-validator';
import { IsCode, IsOmittable, IsText } from '../../common/validators.js';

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

/** ใช้กับทั้งแผนกและตำแหน่ง */
export class CreateDepartmentDto extends CreateUnitDto {
  @IsCode(20)
  code: string;

  @IsText(150)
  nameTh: string;
}

export class UpdateCompanyDto extends PartialType(CreateCompanyDto, {
  skipNullProperties: false,
}) {}

export class UpdateDepartmentDto extends PartialType(CreateDepartmentDto, {
  skipNullProperties: false,
}) {}
