/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { EmployeeService } from './employee.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Employee } from './entity/employee.entity';
import { User } from '@/features/user/entity/user.entity';
import { MockRepository } from '../../test-helpers/mock-repository';
import { RedisService } from '@/cache/redis.service';
import { ReniecService } from '@/reniec/reniec.service';
import { UserService } from '@/features/user/user.service';
import { estadoEmpleado } from '@/common/enums/estados.enum';
import { RoleUser } from '@/common/enums/roles.enum';
import { Sexo, Cargo } from '@/common/enums/personas.enum';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';

describe('EmployeeService', () => {
  let service: EmployeeService;
  let employeeWriteRepo: MockRepository<Employee>;
  let employeeReadRepo: MockRepository<Employee>;
  let userWriteRepo: MockRepository<User>;
  let userReadRepo: MockRepository<User>;
  let mockRedisService: any;
  let mockReniecService: any;
  let mockUserService: any;

  beforeEach(async () => {
    // Setup mock repositories
    employeeWriteRepo = new MockRepository<Employee>();
    employeeReadRepo = new MockRepository<Employee>();
    userWriteRepo = new MockRepository<User>();
    userReadRepo = new MockRepository<User>();

    // Setup mock services
    mockRedisService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    mockReniecService = {
      validateDni: jest.fn(),
      getDniInfo: jest.fn(),
      consultarDni: jest.fn().mockResolvedValue({ success: true }),
    };

    mockUserService = {
      findById: jest.fn(),
      create: jest.fn(),
      updateById: jest.fn(),
      updateEstado: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmployeeService,
        {
          provide: getRepositoryToken(Employee, 'write'),
          useValue: employeeWriteRepo,
        },
        {
          provide: getRepositoryToken(Employee, 'read'),
          useValue: employeeReadRepo,
        },
        {
          provide: getRepositoryToken(User, 'write'),
          useValue: userWriteRepo,
        },
        {
          provide: getRepositoryToken(User, 'read'),
          useValue: userReadRepo,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
        {
          provide: ReniecService,
          useValue: mockReniecService,
        },
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    service = module.get<EmployeeService>(EmployeeService);
  });

  afterEach(() => {
    // Clean up mock data after each test
    employeeWriteRepo.clear();
    employeeReadRepo.clear();
    userWriteRepo.clear();
    userReadRepo.clear();
    jest.clearAllMocks();
  });

  describe('buscar todos los empleados', () => {
    it('matris de data de prueba', async () => {
      // Arrange
      const mockEmployees: Partial<Employee>[] = [
        {
          id: 1,
          nombre: 'Juan',
          apellido: 'Pérez',
          dni: '12345678',
          telefono: '987654321',
          sexo: Sexo.HOMBRE,
          cargo: Cargo.VETERINARIO,
          fechaNacimiento: new Date('1990-01-01'),
          salario: 3500.0,
          estado: estadoEmpleado.ACTIVO,
          usuario: { id: 1, email: 'juan@test.com' } as User,
        },
        {
          id: 2,
          nombre: 'María',
          apellido: 'García',
          dni: '87654321',
          telefono: '987654322',
          sexo: Sexo.FEMENINO,
          cargo: Cargo.RECEPCIONISTA,
          fechaNacimiento: new Date('1992-05-15'),
          salario: 2800.0,
          estado: estadoEmpleado.ACTIVO,
          usuario: { id: 2, email: 'maria@test.com' } as User,
        },
      ];

      employeeWriteRepo.find = jest.fn().mockResolvedValue(mockEmployees);

      const result = await service.findByAll();

      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('nombre');
      expect(result[0]).toHaveProperty('apellido');
      expect(result[0].nombre).toBe('Juan');
      expect(result[1].nombre).toBe('María');
    });

    it('si no exites nada array vacion', async () => {
      // Arrange
      employeeWriteRepo.find = jest.fn().mockResolvedValue([]);

      // Act
      const result = await service.findByAll();

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(0);
    });
  });

  describe('buscar por ID', () => {
    it('retorna el empleado', async () => {
      const mockEmployee: Partial<Employee> = {
        id: 1,
        nombre: 'Juan',
        apellido: 'Pérez',
        dni: '12345678',
        telefono: '987654321',
        estado: estadoEmpleado.ACTIVO,
      };

      employeeWriteRepo.findOne = jest.fn().mockResolvedValue(mockEmployee);

      const result = await service.findById(1);

      expect(result).toBeDefined();
      expect(result.id).toBe(1);
      expect(result.nombre).toBe('Juan');
      expect(result.apellido).toBe('Pérez');
    });

    it('debería lanzar HttpCustomException cuando el empleado no se encuentra', async () => {
      // Arrange
      employeeWriteRepo.findOne = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(service.findById(999)).rejects.toThrow(HttpCustomException);
    });
  });

  describe('buscar por DNI', () => {
    it('debería retornar empleado cuando el DNI existe', async () => {
      // Arrange
      const mockEmployee: Partial<Employee> = {
        id: 1,
        nombre: 'Juan',
        apellido: 'Pérez',
        dni: '12345678',
        estado: estadoEmpleado.ACTIVO,
        sexo: Sexo.HOMBRE,
        telefono: '987654321',
        cargo: Cargo.VETERINARIO,
        fechaNacimiento: new Date('1990-01-01'),
        salario: 3500.0,
        usuario: { id: 1, email: 'juan@test.com' } as User,
      };

      employeeWriteRepo.findOne = jest.fn().mockResolvedValue(mockEmployee);

      // Act
      const result = await service.findByDni('12345678');

      // Assert
      expect(result).toBeDefined();
      expect(result.dni).toBe('12345678');
      expect(result.nombre).toBe('Juan');
    });

    it('debería lanzar HttpCustomException cuando el DNI no se encuentra', async () => {
      // Arrange
      employeeWriteRepo.findOne = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(service.findByDni('99999999')).rejects.toThrow(
        HttpCustomException,
      );
    });
  });

  describe('buscar por ID de usuario', () => {
    it('debería retornar empleado cuando el ID de usuario existe', async () => {
      // Arrange
      const mockUser = { id: 1, email: 'juan@test.com' } as User;
      const mockEmployee: Partial<Employee> = {
        id: 1,
        nombre: 'Juan',
        apellido: 'Pérez',
        dni: '12345678',
        estado: estadoEmpleado.ACTIVO,
        sexo: Sexo.HOMBRE,
        telefono: '987654321',
        cargo: Cargo.VETERINARIO,
        fechaNacimiento: new Date('1990-01-01'),
        salario: 3500.0,
        usuario: mockUser,
      };

      employeeWriteRepo.findOne = jest.fn().mockResolvedValue(mockEmployee);

      // Act
      const result = await service.findByUserId(1);

      // Assert
      expect(result).toBeDefined();
      expect(result.user).toBeDefined();
      expect(result.nombre).toBe('Juan');
    });

    it('debería lanzar HttpCustomException cuando el ID de usuario no se encuentra', async () => {
      // Arrange
      employeeWriteRepo.findOne = jest.fn().mockResolvedValue(null);

      // Act & Assert
      await expect(service.findByUserId(999)).rejects.toThrow(
        HttpCustomException,
      );
    });
  });

  describe('crear empleado', () => {
    it('debería crear y guardar un nuevo empleado', async () => {
      // Arrange
      const employeeData = {
        nombre: 'Nuevo',
        apellido: 'Empleado',
        dni: '99887766',
        telefono: '999888777',
        sexo: Sexo.HOMBRE,
        cargo: Cargo.VETERINARIO,
        fechaNacimiento: new Date('1990-01-01'),
        salario: 3500.0,
        estado: estadoEmpleado.ACTIVO,
        role: RoleUser.VETERINARIO,
      };

      // Mock the create and save methods
      const createSpy = jest.fn().mockReturnValue({
        ...employeeData,
        id: 1,
        fechaContratacion: new Date(),
        estado: estadoEmpleado.ACTIVO,
      });
      (employeeWriteRepo as any).create = createSpy;

      const saveSpy = jest.fn().mockResolvedValue({
        ...employeeData,
        id: 1,
        fechaContratacion: new Date(),
        estado: estadoEmpleado.ACTIVO,
      });
      (employeeWriteRepo as any).save = saveSpy;

      // Act
      const result = await service.create(employeeData);

      // Assert
      expect(createSpy).toHaveBeenCalled();
      expect(saveSpy).toHaveBeenCalled();
      expect(result).toBeDefined();
    });
  });

  describe('actualizar estado', () => {
    it('debería actualizar el estado del empleado exitosamente', async () => {
      // Arrange
      const existingEmployee: Partial<Employee> = {
        id: 1,
        nombre: 'Juan',
        apellido: 'Pérez',
        estado: estadoEmpleado.ACTIVO,
        usuario: { id: 1, email: 'juan@test.com' } as User,
      };

      employeeWriteRepo.findOne = jest.fn().mockResolvedValue(existingEmployee);

      // Mock update method
      const updateSpy = jest.fn().mockResolvedValue({ affected: 1 });
      employeeWriteRepo.update = updateSpy;

      // Act - usar un email diferente al del empleado
      await service.updateEstado(1, estadoEmpleado.CESADO, 'admin@email.com');

      // Assert
      expect(updateSpy).toHaveBeenCalled();
    });
  });

  describe('eliminar empleado', () => {
    it('debería eliminar empleado exitosamente', async () => {
      // Arrange
      const existingEmployee: Partial<Employee> = {
        id: 1,
        nombre: 'Juan',
        apellido: 'Pérez',
        estado: estadoEmpleado.ACTIVO,
      };

      employeeWriteRepo.findOne = jest.fn().mockResolvedValue(existingEmployee);

      // Mock delete method
      const deleteSpy = jest.fn().mockResolvedValue({ affected: 1 });
      employeeWriteRepo.delete = deleteSpy;

      // Act
      const result = await service.delete(1);

      // Assert
      expect(deleteSpy).toHaveBeenCalledWith(1);
      expect(result).toEqual({ message: 'Empleado eliminado correctamente' });
    });

    it('debería lanzar error cuando el empleado no se encuentra para eliminación', async () => {
      employeeWriteRepo.findOne = jest.fn().mockResolvedValue(null);
      await expect(service.delete(999)).rejects.toThrow(HttpCustomException);
    });
  });
});
