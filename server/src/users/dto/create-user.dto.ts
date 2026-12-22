import {
  IsEnum,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { IsText } from '../../common/validators.js';
import { users_role } from '../../generated/prisma/enums.js';

export class CreateUserDto {
  @Matches(/^[A-Za-z0-9._-]{3,50}$/)
  username: string;

  @IsText(200)
  fullName: string;

  @IsEnum(users_role)
  role: users_role;

  @IsString()
  @MinLength(8)
  @MaxLength(200)
  password: string;
}
