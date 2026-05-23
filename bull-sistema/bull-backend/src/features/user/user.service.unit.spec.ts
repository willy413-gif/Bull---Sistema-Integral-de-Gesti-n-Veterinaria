/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './entity/user.entity';
import { MockRepository } from '../../test-helpers/mock-repository';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import { StatusUser } from '@/common/enums/estados.enum';
import { RoleUser } from '@/common/enums/roles.enum';
import { RedisService } from '@/cache/redis.service';

describe('UserService', () => {
  let service: UserService;
  let writeRepo: MockRepository<User>;
  let readRepo: MockRepository<User>;
  let mockRedisService: any;

  beforeEach(async () => {
    // Setup mock repositories
    writeRepo = new MockRepository<User>();
    readRepo = new MockRepository<User>();

    // Setup mock Redis service
    mockRedisService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(User, 'write'),
          useValue: writeRepo,
        },
        {
          provide: getRepositoryToken(User, 'read'),
          useValue: readRepo,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  afterEach(() => {
    // Clean up mock data after each test
    writeRepo.clear();
    readRepo.clear();
    jest.clearAllMocks();
  });

  describe('buscar por email', () => {
    it('debería retornar usuario cuando el email existe', async () => {
      // Arrange - AAA Pattern
      const mockUser: Partial<User> = {
        id: 1,
        email: 'test@example.com',
        role: RoleUser.ADMIN,
        estado: StatusUser.ACTIVE,
      };

      readRepo.setMockData([mockUser as User]);

      // Act
      const result = await service.findByEmail('test@example.com');

      // Assert
      expect(result).toBeDefined();
      expect(result.email).toBe('test@example.com');
      expect(result.id).toBe(1);
    });

    it('debería lanzar HttpCustomException cuando el usuario no se encuentra', async () => {
      // Arrange
      readRepo.setMockData([]); // Empty array simulates no user found

      // Act & Assert
      await expect(
        service.findByEmail('nonexistent@example.com'),
      ).rejects.toThrow(HttpCustomException);

      await expect(
        service.findByEmail('nonexistent@example.com'),
      ).rejects.toThrow('Usuario no encontrado');
    });
  });

  describe('buscar por ID', () => {
    it('debería retornar usuario cuando el ID existe', async () => {
      // Arrange
      const mockUser: Partial<User> = {
        id: 1,
        email: 'test@example.com',
        role: RoleUser.VETERINARIO,
        estado: StatusUser.ACTIVE,
      };

      readRepo.setMockData([mockUser as User]);

      // Act
      const result = await service.findById(1);

      // Assert
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
      expect(result.role).toBe(RoleUser.VETERINARIO);
    });

    it('debería lanzar HttpCustomException cuando el ID del usuario no se encuentra', async () => {
      // Arrange
      readRepo.setMockData([]);

      // Act & Assert
      await expect(service.findById(999)).rejects.toThrow(HttpCustomException);
    });
  });

  describe('verificar si existe', () => {
    it('debería retornar true cuando el usuario existe', async () => {
      // Arrange
      const mockUser: Partial<User> = {
        id: 1,
        email: 'existing@example.com',
      };

      writeRepo.setMockData([mockUser as User]);

      // Act
      const result = await service.findByExists('existing@example.com');

      // Assert
      expect(result).toBe(true);
    });

    it('debería retornar false cuando el usuario no existe', async () => {
      // Arrange
      writeRepo.setMockData([]);

      // Act
      const result = await service.findByExists('nonexistent@example.com');

      // Assert
      expect(result).toBe(false);
    });
  });

  describe('crear usuario', () => {
    it('debería crear y guardar un nuevo usuario', async () => {
      // Arrange
      const userData: Partial<User> = {
        email: 'newuser@example.com',
        role: RoleUser.RECEPCIONISTA,
        estado: StatusUser.ACTIVE,
      };

      // Mock the create method
      const createSpy = jest.fn().mockReturnValue(userData);
      (writeRepo as any).create = createSpy;

      // Act
      const result = await service.create(userData);

      // Assert
      expect(createSpy).toHaveBeenCalledWith(userData);
      expect(result.email).toBe(userData.email);
      expect(result.role).toBe(userData.role);
    });
  });

  describe('buscar todos los usuarios', () => {
    it('debería retornar array de usuarios con formato correcto', async () => {
      // Arrange
      const mockUsers: Partial<User>[] = [
        {
          id: 1,
          email: 'user1@example.com',
          role: RoleUser.ADMIN,
          fechaCreacion: new Date(),
          estado: StatusUser.ACTIVE,
        },
        {
          id: 2,
          email: 'user2@example.com',
          role: RoleUser.VETERINARIO,
          fechaCreacion: new Date(),
          estado: StatusUser.DESHABILITADO,
        },
      ];

      readRepo.setMockData(mockUsers as User[]);

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('email');
      expect(result[0]).toHaveProperty('role');
    });

    it('debería retornar array vacío cuando no existen usuarios', async () => {
      // Arrange
      readRepo.setMockData([]);

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(0);
    });
  });
});
