import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

// Мок UsersService
const mockUsersService = {
  create: jest.fn(),
  findByEmail: jest.fn(),
  findById: jest.fn(),
};

const mockJwtService = {
  sign: jest.fn().mockReturnValue('mock_token'),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should return an access_token upon successful registration', async () => {
      mockUsersService.create.mockResolvedValue({ _id: 'user_id', email: 'test@test.com' });

      const result = await service.register('John Doe', 'test@test.com', 'password123');

      expect(result).toEqual({ access_token: 'mock_token' });
      expect(mockUsersService.create).toHaveBeenCalledWith('John Doe', 'test@test.com', 'password123');
    });

    it('should throw a ConflictException if the email is busy', async () => {
      mockUsersService.create.mockRejectedValue(new ConflictException());

      await expect(
        service.register('John Doe', 'taken@test.com', 'password'),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should return an access_token if the credentials are correct', async () => {
      const hash = await bcrypt.hash('password123', 10);
      mockUsersService.findByEmail.mockResolvedValue({
        _id: 'user_id',
        email: 'test@test.com',
        passwordHash: hash,
      });

      const result = await service.login('test@test.com', 'password123');

      expect(result).toEqual({ access_token: 'mock_token' });
    });

    it('should throw UnauthorizedException if the user is not found', async () => {
      mockUsersService.findByEmail.mockResolvedValue(null);

      await expect(
        service.login('unknown@test.com', 'password'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if the password is incorrect', async () => {
      const hash = await bcrypt.hash('correct_password', 10);
      mockUsersService.findByEmail.mockResolvedValue({
        _id: 'user_id',
        email: 'test@test.com',
        passwordHash: hash,
      });

      await expect(
        service.login('test@test.com', 'wrong_password'),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});