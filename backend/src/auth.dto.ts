import { IsEmail, IsString, MinLength } from "class-validator";

export class LoginDto {
  @IsEmail() email: string;
  @IsString() password: string;
}

export class PasswordDto {
  @IsString() current: string;
  /** At least 10 characters. */
  @IsString() @MinLength(10) next: string;
}
