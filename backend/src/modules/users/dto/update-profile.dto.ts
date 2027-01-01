// backend/src/modules/users/dto/update-profile.dto.ts
import {
  IsString,
  IsOptional,
  IsUrl,
  MaxLength,
  Matches,
} from 'class-validator';

export class UpdateProfileDto {
  @IsString()
  @IsOptional()
  @MaxLength(50)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(160)
  bio?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  location?: string;

  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true },
    { message: 'Website must be a valid http(s) URL' },
  )
  @MaxLength(200)
  @IsOptional()
  website?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  @Matches(/^(https?:\/\/|\/)/, {
    message: 'Avatar must be a valid http(s) URL or relative path',
  })
  avatar?: string;
}