// src/series/dto/create-series.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsDateString } from 'class-validator';

export class CreateSeriesDto {
    @ApiProperty({ 
        description: 'The title of the series',
        example: 'My Series Title' 
    })
    @IsString()
    @IsNotEmpty()
    title: string;
    
    @ApiProperty({ 
        description: 'A brief description of the series',
        example: 'This is a description of my series.' 
    })
    @IsString()
    @IsNotEmpty()
    description: string;

    @ApiProperty({ 
        description: 'URL of the thumbnail image for the series',
        example: 'http://example.com/thumbnail.jpg' 
    })
    @IsString()
    @IsNotEmpty()
    portadaMenu: string;

    @ApiProperty({ 
        description: 'URL of the detailed banner image for the series',
        example: 'http://example.com/banner.jpg'
     })
    @IsString()
    @IsNotEmpty()
    portadaDetail: string;

    @ApiProperty({ 
        description: 'year the series was released',
        example: '2023' 
    })
    @IsNotEmpty()
    releaseDate: number;
}
