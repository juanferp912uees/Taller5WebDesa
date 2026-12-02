import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegistroDto {
  @IsString()
  nombre!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}