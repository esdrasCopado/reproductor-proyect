import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcript from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma:PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const { username, email, password, role } = createUserDto;

    const saltRounds = 10;
    const passwordHash = await bcript.hash(password, saltRounds);

    return this.prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        Admin: {
          create: {
            role: role,
          }
        }
      }
    });
  }

  findAll() {
    return this.prisma.user.findMany();
  }

  findOne(id: string) {
    return this.prisma.user.findUnique(
      {
        where:{id}
      }
    );
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    try {
      const updatedUser = await this.prisma.user.update({
        where: { id },
        data: updateUserDto
      })
      return updatedUser;
    }catch (error) {
      console.error('Error updating user:', error);
      throw new Error('Could not update user');
    }
  }

  remove(id: string) {
    return this.prisma.user.delete(
      {
        where:{id}
      }
    );
  }
}
