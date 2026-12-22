import { OmitType } from '@nestjs/mapped-types';
import { CreateMemoDto } from './create-memo.dto.js';

/** หน่วยงานแก้ไม่ได้ เพราะเป็นส่วนหนึ่งของเลขที่ Memo */
export class UpdateMemoDto extends OmitType(CreateMemoDto, [
  'departmentId',
  'sickVisitId',
]) {}
