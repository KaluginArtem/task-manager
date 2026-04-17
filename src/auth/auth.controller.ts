import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor (private authService: AuthService) {}

    @Post('register')
    @ApiOperation({ summary: 'New user register' })
    @ApiResponse({ status: 201, description: 'Return JWT token' })
    @ApiResponse({ status: 409, description: 'Email already in use' })
    register(@Body() dto: RegisterDto) {
        return this.authService.register(dto.full_name, dto.email, dto.password);
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: 'Login' })
    @ApiResponse({ status: 200, description: 'Return JWT token' })
    @ApiResponse({ status: 401, description: 'Incorrect credentials' })
    login(@Body() dto: LoginDto) {
        return this.authService.login(dto.email, dto.password);
    }
}