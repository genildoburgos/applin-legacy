import { IsEmail } from 'class-validator';

export class RequestAppLoginDto {
  @IsEmail()
  email!: string;
}
