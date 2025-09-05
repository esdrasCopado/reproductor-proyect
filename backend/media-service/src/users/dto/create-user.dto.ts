import { ApiProperty } from "@nestjs/swagger";
import {
    IsEmail,
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    MinLength,
} from "class-validator";

import { Role } from "@prisma/client";

export class CreateUserDto {

    @ApiProperty({
        description: 'The name of the user unique',
        example: 'john_doe',
     })
    @IsString()
    @IsNotEmpty()
    username: string;


    @ApiProperty({ 
        description: 'The email of the user, must be unique',
        example: 'john.do@mail.com'
     })
     @IsEmail()
    email: string;

    @ApiProperty({ 
        description: 'The password of the user, must be at Lest 8 characters',
        example: 'strongPassword123',
        minLength: 8
    })
    @IsString()
    @MinLength(8)
    password: string;

    @ApiProperty({
        description: 'The role of the user, can be USER or ADMIN',
        example: 'USER',
        required: false,
        default: Role.USER
     })
     @IsEnum(Role)
     @IsOptional()
    role?: Role=Role.USER;
}
