import { Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) { }

  create(createCategoryDto: CreateCategoryDto) {
    const { name, description } = createCategoryDto;
    return this.prisma.category.create({
      data: {
        name,
        description
      }
    });
  }

  findAll() {
    return this.prisma.category.findMany();
  }

  findOne(id: string) {
    return this.prisma.category.findUnique({
      where: { id }
    });
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    try {
      const updateCategory = await this.prisma.category.update({
        where: { id },
        data: updateCategoryDto
      });
      return updateCategory;
    }catch (error) {
      console.error('Error updating category:', error);
      throw new Error('Could not update category');
    }

  }

  remove(id: string) {
    return this.prisma.category.delete({
      where: { id }
    });
  }
}
