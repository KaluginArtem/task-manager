import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { UsersModule } from 'src/users/users.module';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import type { StringValue } from 'ms';
@Module({
    imports: [
        UsersModule,
        PassportModule,
        JwtModule.registerAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => {
                const secret =  configService.get<string>('JWT_SECRET');
                const expiresIn = configService.get<string>('JWT_EXPIRES_IN');

                if(!secret) throw new Error('JWT_SECRET is not defined in .env');
                if(!expiresIn) throw new Error('JWT_EXPIRES_IN is not defined in .env');
                return {
                    secret,
                    signOptions: { expiresIn: expiresIn as StringValue},
                }
            },
            inject: [ConfigService],
        }),
    ],
    providers: [AuthService, JwtService],
    controllers: [AuthController],
})
export class AuthModule {}
