// src/auth/dto/login.dto.ts
import { IsEmail, IsString, MinLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class LoginDto  {
    @ApiProperty({
        description: 'The email of the user',
    })
    @IsEmail()
    email: string;
    @ApiProperty({
        description: 'The password of the user, must be at Lest 8 characters',
        minLength: 8
    })
    @IsString()
    @MinLength(8)
    password: string;
}