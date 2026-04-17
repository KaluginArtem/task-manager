import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor (
        private usersService: UsersService,
        private jwtService: JwtService
    ) {}

    async register(full_name: string, email: string, password: string) {
        const user = await this.usersService.create(full_name, email, password);
        return this.signToken(user._id.toString(), user.email)
    }

    async login(email: string, password: string) {
        const user = await this.usersService.findByEmail(email);
        if(!user) throw new UnauthorizedException('Invalid email');

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if(!isMatch) throw new UnauthorizedException("Invalid password");

        return this.signToken(user._id.toString(), user.email);
    }

    private signToken(userId: string, email: string) {
        const payload = { sub: userId, email};
        return {access_token: this.jwtService.sign(payload),}
    }
}