import { Injectable } from '@nestjs/common';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { PrismaService } from 'src/prisma/prisma.service';




@Injectable()
export class MoviesService {
  constructor(private prisma:PrismaService) {}

  create(createMovieDto: CreateMovieDto) {
    const { title, description, portadaMenu, portadaDetail, src, duration, intro_start, intro_end, endCreditsStart, releaseDate } = createMovieDto;
    return this.prisma.movie.create({
      data: {
        title,
        description,
        portadaMenu,
        portadaDetail,
        src,
        duration,
        intro_start,
        intro_end,
        endCreditsStart,
        releaseDate
      }
    });
  }

  findAll() {
    return this.prisma.movie.findMany();
  }

  findOne(id: string) {
    return this.prisma.movie.findUnique({
      where: { id }
    });
  }

  async update(id: string, updateMovieDto: UpdateMovieDto) {
    try {
      const updatedMovie = await this.prisma.movie.update({
        where: { id },
        data: updateMovieDto
      });
      return updatedMovie;
    } catch (error) {
      console.error('Error updating movie:', error);
      throw new Error(`Movie with ID ${id} not found.`);
    }
  }

  remove(id: string) {
    return this.prisma.movie.delete({
      where: { id }
    });
  }
}
