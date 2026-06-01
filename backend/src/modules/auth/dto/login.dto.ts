import { IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @MinLength(1)
  emailOrUsername: string;  // Bisa email atau username, tanpa @

  @IsString()
  @MinLength(6)
  password: string;
}