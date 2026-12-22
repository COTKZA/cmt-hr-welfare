import { PickType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto.js';

export class ResetPasswordDto extends PickType(CreateUserDto, ['password']) {}
