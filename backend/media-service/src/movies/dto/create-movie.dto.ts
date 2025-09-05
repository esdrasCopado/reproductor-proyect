import { ApiProperty } from '@nestjs/swagger';

export class CreateMovieDto {

    @ApiProperty({
        description: 'The title of the movie',
        example: 'My Movie Title'
    })
    title: string;

    @ApiProperty({
        description: 'A brief description of the movie',
        example: 'This is a description of my movie.'
    })
    description: string;

    @ApiProperty({
        description: 'URL of the thumbnail image for the movie',
        example: 'http://example.com/thumbnail.jpg'
    })
    portadaMenu: string;

    @ApiProperty({
        description: 'URL of the detailed banner image for the movie',
        example: 'http://example.com/banner.jpg'
    })
    portadaDetail: string;

    @ApiProperty({
        description: 'URL of src video for the movie',
        example: 'http://example.com/trailer.mp4'
    })
    src: string;

    @ApiProperty({
        description: 'duration of the movie in seconds',
        example: 5400
    })
    duration: number;

    @ApiProperty({
        description: 'time markers for the movie in seconds',
        example: 0
    })
    intro_start: number;

    @ApiProperty({
        description: 'time marker for the end of intro in seconds',
        example: 120
    })
    intro_end: number;
    @ApiProperty({
        description: 'time marker for the start of end credits in seconds',
        example: 5100
    })
    endCreditsStart: number;


    @ApiProperty({
        description: 'year the movie was released',
        example: '2023'
    })
    releaseDate: number;
}
