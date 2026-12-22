import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { IsText } from '../../common/validators.js';

export class SignInDto {
  @IsText(50)
  username: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  password: string;
}
