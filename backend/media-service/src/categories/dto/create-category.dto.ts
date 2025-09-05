import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
export class CreateCategoryDto {
    @ApiProperty({
        description: 'The name of the category',
        example: 'Action'
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    name: string;

    @ApiProperty({
        description: 'A brief description of the category',
        example: 'Action movies involve a lot of excitement and physical activities.'
    })
    @IsString()
    @IsNotEmpty()  
    @MaxLength(255)
    description: string;
}
