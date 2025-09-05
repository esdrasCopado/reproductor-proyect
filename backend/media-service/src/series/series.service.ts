import { Injectable } from '@nestjs/common';
import { CreateSeriesDto } from './dto/create-series.dto';
import { UpdateSeriesDto } from './dto/update-series.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class SeriesService {
  constructor(private prisma:PrismaService) {}

  create(createSeriesDto: CreateSeriesDto) {
    const { title, description, portadaMenu, portadaDetail, releaseDate } = createSeriesDto;

    return this.prisma.serie.create({
      data: {
        title,
        description,
        portadaMenu,
        portadaDetail,
        releaseDate
      }
    });
  }

  findAll() {
    return this.prisma.serie.findMany();
  }

  findOne(id: string) {
    return this.prisma.serie.findUnique({
      where:{id}
    });
  }

  async update(id: string, updateSeriesDto: UpdateSeriesDto) {
    try {
      const updatedSeries = await this.prisma.serie.update({
        where: { id },
        data: updateSeriesDto
      });
      return updatedSeries;
    }
    catch (error) {
      console.error('Error updating series:', error);
      throw new Error('Could not update series');
    }
  }

  remove(id: string) {
    return this.prisma.serie.delete({
      where:{id}
    });
  }
}
