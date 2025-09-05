// src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcript from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService
    ){}
    async validateUser(email: string, password: string){
        const user = await this.prisma.user.findUnique({ 
            where: { email },
            include: { Admin: true }
        })

        if(!user) throw new UnauthorizedException('Invalid credentials');

        const passwordValid = await bcript.compare(password, user.passwordHash);
        if(!passwordValid) throw new UnauthorizedException('Invalid credentials');
        
        return user;
    }
    async login(LoginDto: LoginDto){
        const user = await this.validateUser(LoginDto.email, LoginDto.password);
        const payload = { sub: user.id, email: user.email, roles: [user.Admin?.role || 'USER'] };
        return {
            access_token: this.jwtService.sign(payload)
        }
    }
}
