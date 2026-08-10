import { IsEmail } from 'class-validator';

export class RequestAppAuthDto {
  @IsEmail()
  email: string;
}
