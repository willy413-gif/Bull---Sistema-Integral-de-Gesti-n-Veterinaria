/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UserService } from '../features/user/user.service';
import { TokenService } from './tokens/token.service';
import { RedisService } from '../cache/redis.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { EmailService } from '../email/email.service';
import { PinoLogger } from 'nestjs-pino';
import { HttpCustomException } from '../common/exceptions/http-custom.exception';
import { LoginDto } from './dto/login.dto';
import { StatusUser } from '../common/enums/estados.enum';
import { RoleUser } from '../common/enums/roles.enum';
import * as argon2 from 'argon2';

// Mock de argon2
jest.mock('argon2');

describe('AuthService', () => {
  let service: AuthService;
  let userService: jest.Mocked<UserService>;
  let tokenService: jest.Mocked<TokenService>;
  let redisService: jest.Mocked<RedisService>;
  let jwtService: jest.Mocked<JwtService>;
  let emailService: jest.Mocked<EmailService>;

  const mockUserService = {
    findByEmail: jest.fn(),
    create: jest.fn(),
    updateById: jest.fn(),
  };

  const mockTokenService = {
    signPair: jest.fn(),
  };

  const mockRedisService = {
    getClient: jest.fn().mockReturnValue({
      get: jest.fn(),
      set: jest.fn(),
      setex: jest.fn(),
      del: jest.fn(),
    }),
  };

  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
  };

  const mockEmailService = {
    sendVerificationEmail: jest.fn(),
    sendResetPasswordEmail: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockHttpService = {
    post: jest.fn(),
  };

  const mockLogger = {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UserService,
          useValue: mockUserService,
        },
        {
          provide: TokenService,
          useValue: mockTokenService,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
        {
          provide: EmailService,
          useValue: mockEmailService,
        },
        {
          provide: PinoLogger,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userService = module.get(UserService);
    tokenService = module.get(TokenService);
    redisService = module.get(RedisService);
    jwtService = module.get(JwtService);
    emailService = module.get(EmailService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('debe definirse', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    const loginDto: LoginDto = {
      email: 'test@example.com',
      password: 'password123',
    };

    const mockUser = {
      id: 1,
      email: 'test@example.com',
      password: 'hashedPassword',
      estado: StatusUser.ACTIVE,
      role: RoleUser.ADMIN,
      empleado: {
        id: 1,
        nombre: 'Test',
        apellido: 'User',
      },
    };

    it('debe hacer login exitoso con credenciales válidas', async () => {
      // Arrange
      userService.findByEmail.mockResolvedValue(mockUser as any);
      (argon2.verify as jest.Mock).mockResolvedValue(true);
      tokenService.signPair.mockResolvedValue({
        access_token: 'access-token',
        refresh_token: 'refresh-token',
      });

      // Act
      const result = await service.login(loginDto);

      // Assert
      expect(userService.findByEmail).toHaveBeenCalledWith(loginDto.email);
      expect(argon2.verify).toHaveBeenCalledWith(
        mockUser.password,
        loginDto.password,
      );
      expect(tokenService.signPair).toHaveBeenCalled();
      expect(result).toHaveProperty('access_token', 'access-token');
      expect(result).toHaveProperty('refresh_token', 'refresh-token');
    });

    it('debe lanzar error si el usuario no existe', async () => {
      // Arrange
      userService.findByEmail.mockResolvedValue(null as any);

      // Act & Assert
      await expect(service.login(loginDto)).rejects.toThrow();
      expect(userService.findByEmail).toHaveBeenCalledWith(loginDto.email);
    });

    it('debe lanzar error si la contraseña es incorrecta', async () => {
      // Arrange
      userService.findByEmail.mockResolvedValue(mockUser as any);
      (argon2.verify as jest.Mock).mockResolvedValue(false);

      // Act & Assert
      await expect(service.login(loginDto)).rejects.toThrow();
      expect(userService.findByEmail).toHaveBeenCalledWith(loginDto.email);
      expect(argon2.verify).toHaveBeenCalledWith(
        mockUser.password,
        loginDto.password,
      );
    });

    it('debe lanzar error si el usuario está inactivo', async () => {
      // Arrange
      const inactiveUser = { ...mockUser, estado: StatusUser.DESHABILITADO };
      userService.findByEmail.mockResolvedValue(inactiveUser as any);
      (argon2.verify as jest.Mock).mockResolvedValue(true);

      // Act & Assert
      await expect(service.login(loginDto)).rejects.toThrow();
      expect(userService.findByEmail).toHaveBeenCalledWith(loginDto.email);
    });
  });

  describe('register', () => {
    const mockKey = 'verification-key-123';
    const mockPassword = 'newPassword123';
    const mockVerificationData = {
      email: 'new@example.com',
      nombre: 'New',
      apellido: 'User',
      role: RoleUser.RECEPCIONISTA,
    };

    it('debe registrar un usuario exitosamente', async () => {
      // Arrange
      const redisClient = mockRedisService.getClient();
      redisClient.get.mockResolvedValue(JSON.stringify(mockVerificationData));
      (argon2.hash as jest.Mock).mockResolvedValue('hashedPassword');
      userService.create.mockResolvedValue({
        id: 1,
        email: mockVerificationData.email,
        password: 'hashedPassword',
        estado: StatusUser.ACTIVE,
        role: mockVerificationData.role,
      } as any);
      tokenService.signPair.mockResolvedValue({
        access_token: 'access-token',
        refresh_token: 'refresh-token',
      });

      // Act
      const result = await service.register(mockKey, mockPassword);

      // Assert
      expect(redisClient.get).toHaveBeenCalledWith(`Verificacion:${mockKey}`);
      expect(argon2.hash).toHaveBeenCalledWith(mockPassword);
      expect(userService.create).toHaveBeenCalled();
      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('refresh_token');
    });

    it('debe lanzar error si la clave de verificación es inválida', async () => {
      // Arrange
      const redisClient = mockRedisService.getClient();
      redisClient.get.mockResolvedValue(null);

      // Act & Assert
      await expect(service.register(mockKey, mockPassword)).rejects.toThrow();
      expect(redisClient.get).toHaveBeenCalledWith(`Verificacion:${mockKey}`);
    });
  });

  describe('logout', () => {
    const mockJwtPayload = {
      sub: '1',
      email: 'test@example.com',
      role: RoleUser.ADMIN,
      jti: 'test-jti',
      rjti: 'test-rjti',
    };

    it('debe hacer logout exitosamente', async () => {
      // Arrange
      const redisClient = mockRedisService.getClient();
      mockConfigService.get.mockReturnValue('7d');

      // Act
      const result = await service.logout(mockJwtPayload);

      // Assert
      expect(redisClient.setex).toHaveBeenCalledWith(
        `rt:blacklist:${mockJwtPayload.rjti}`,
        expect.any(Number),
        '1',
      );
      expect(result).toBeUndefined();
    });
  });
});
