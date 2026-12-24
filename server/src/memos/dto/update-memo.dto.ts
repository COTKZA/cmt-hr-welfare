import { OmitType } from '@nestjs/mapped-types';
import { CreateMemoDto } from './create-memo.dto.js';

/** The department is part of the memo number and cannot change. */
export class UpdateMemoDto extends OmitType(CreateMemoDto, [
  'departmentId',
  'sickVisitId',
]) {}
