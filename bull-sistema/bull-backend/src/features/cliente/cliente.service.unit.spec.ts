/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { ClienteService } from './cliente.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Cliente } from './entity/cliente.entity';
import { MockRepository } from '../../test-helpers/mock-repository';
import { RedisService } from '@/cache/redis.service';
import { ReniecService } from '@/reniec/reniec.service';
import { estadoCliente } from '@/common/enums/estados.enum';
import { tipoDocumento, tipoEntidad } from '@/common/enums/tipos.enum';

describe('ClienteService', () => {
  let service: ClienteService;
  let writeRepo: MockRepository<Cliente>;
  let readRepo: MockRepository<Cliente>;
  let mockRedisService: any;
  let mockReniecService: any;

  beforeEach(async () => {
    // Setup mock repositories
    writeRepo = new MockRepository<Cliente>();
    readRepo = new MockRepository<Cliente>();

    // Setup mock services
    mockRedisService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    mockReniecService = {
      validateDni: jest.fn(),
      getDniInfo: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClienteService,
        {
          provide: getRepositoryToken(Cliente, 'write'),
          useValue: writeRepo,
        },
        {
          provide: getRepositoryToken(Cliente, 'read'),
          useValue: readRepo,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
        {
          provide: ReniecService,
          useValue: mockReniecService,
        },
      ],
    }).compile();

    service = module.get<ClienteService>(ClienteService);
  });

  afterEach(() => {
    // Clean up mock data after each test
    writeRepo.clear();
    readRepo.clear();
    jest.clearAllMocks();
  });

  describe('buscar todos los clientes', () => {
    it('debería retornar array de clientes con formato correcto', async () => {
      // Arrange
      const mockClientes: Partial<Cliente>[] = [
        {
          id: 1,
          nombre: 'Juan Pérez',
          telefono: '987654321',
          docIdentidad: '12345678',
          tipoDoc: tipoDocumento.DNI,
          direccion: 'Av. Principal 123',
          correo: 'juan@email.com',
          fechaRegistro: new Date(),
          tipoCliente: tipoEntidad.NATURAL,
          estado: estadoCliente.HABILITADO,
        },
        {
          id: 2,
          nombre: 'María García',
          telefono: '987654322',
          docIdentidad: '87654321',
          tipoDoc: tipoDocumento.DNI,
          direccion: 'Jr. Secundaria 456',
          correo: 'maria@email.com',
          fechaRegistro: new Date(),
          tipoCliente: tipoEntidad.NATURAL,
          estado: estadoCliente.HABILITADO,
        },
      ];

      readRepo.setMockData(mockClientes as Cliente[]);

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('nombre');
      expect(result[0]).toHaveProperty('telefono');
      expect(result[0].nombre).toBe('Juan Pérez');
      expect(result[1].nombre).toBe('María García');
    });

    it('debería retornar array vacío cuando no existen clientes', async () => {
      // Arrange
      readRepo.setMockData([]);

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(0);
    });
  });

  describe('buscar por ID', () => {
    it('debería retornar cliente cuando el ID existe', async () => {
      // Arrange
      const mockCliente: Partial<Cliente> = {
        id: 1,
        nombre: 'Juan Pérez',
        telefono: '987654321',
        docIdentidad: '12345678',
        tipoDoc: tipoDocumento.DNI,
        estado: estadoCliente.HABILITADO,
      };

      readRepo.setMockData([mockCliente as Cliente]);

      // Act
      const result = await service.findById(1);

      // Assert
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
      expect(result.nombre).toBe('Juan Pérez');
    });

    it('debería lanzar HttpCustomException cuando el cliente no se encuentra', async () => {
      // Arrange
      readRepo.setMockData([]);

      // Act & Assert
      await expect(service.findById(999)).rejects.toThrow(
        'Cliente no encontrado',
      );
    });
  });

  describe('crear cliente', () => {
    it('debería crear y guardar un nuevo cliente', async () => {
      // Arrange
      const clienteData = {
        nombre: 'Nuevo Cliente',
        telefono: '999888777',
        docIdentidad: '99887766',
        tipoDoc: tipoDocumento.DNI,
        direccion: 'Nueva dirección',
        correo: 'nuevo@email.com',
        tipoCliente: tipoEntidad.NATURAL,
        estado: estadoCliente.HABILITADO,
      };

      // Mock ReniecService methods
      mockReniecService.consultarDni = jest.fn().mockResolvedValue({
        nombres: 'Nuevo',
        apellidos: 'Cliente',
      });

      // Mock ReniecService methods
      mockReniecService.consultarDni = jest.fn().mockResolvedValue({
        nombres: 'Nuevo',
        apellidos: 'Cliente',
      });

      // Mock the create method
      const createSpy = jest.fn().mockReturnValue({
        ...clienteData,
        id: 1,
        fechaRegistro: new Date(),
        estado: estadoCliente.HABILITADO,
      });
      (writeRepo as any).create = createSpy;

      const saveSpy = jest.fn().mockResolvedValue({
        ...clienteData,
        id: 1,
        fechaRegistro: new Date(),
        estado: estadoCliente.HABILITADO,
      });
      (writeRepo as any).save = saveSpy;

      // Act
      const result = await service.createCliente(clienteData);

      // Assert
      expect(createSpy).toHaveBeenCalled();
      expect(saveSpy).toHaveBeenCalled();
      expect(result).toBeDefined();
    });
  });

  describe('buscar por documento de identidad', () => {
    it('debería retornar cliente cuando el documento existe', async () => {
      // Arrange
      const mockCliente: Partial<Cliente> = {
        id: 1,
        nombre: 'Juan Pérez',
        docIdentidad: '12345678',
        tipoDoc: tipoDocumento.DNI,
        estado: estadoCliente.HABILITADO,
      };

      readRepo.setMockData([mockCliente as Cliente]);

      // Act
      const result = await service.findByDocIdentidad('12345678');

      // Assert
      expect(result).toBeDefined();
      expect(result.docIdentidad).toBe('12345678');
      expect(result.nombre).toBe('Juan Pérez');
    });
  });

  describe('actualizar cliente', () => {
    it('debería actualizar cliente exitosamente', async () => {
      // Arrange
      const existingCliente: Partial<Cliente> = {
        id: 1,
        nombre: 'Juan Pérez',
        telefono: '987654321',
        estado: estadoCliente.HABILITADO,
      };

      const updateData = {
        nombre: 'Juan Carlos Pérez',
        telefono: '999888777',
      };

      readRepo.setMockData([existingCliente as Cliente]);
      writeRepo.setMockData([existingCliente as Cliente]);

      // Mock update method
      const updateSpy = jest.fn().mockResolvedValue({ affected: 1 });
      (writeRepo as any).update = updateSpy;

      // Act
      await service.updateCliente(1, updateData);

      // Assert
      expect(updateSpy).toHaveBeenCalled();
    });
  });

  describe('actualizar estado', () => {
    it('debería actualizar el estado del cliente exitosamente', async () => {
      // Arrange
      const existingCliente: Partial<Cliente> = {
        id: 1,
        nombre: 'Juan Pérez',
        estado: estadoCliente.HABILITADO,
      };

      readRepo.setMockData([existingCliente as Cliente]);
      writeRepo.setMockData([existingCliente as Cliente]);

      // Mock update method
      const updateSpy = jest.fn().mockResolvedValue({ affected: 1 });
      (writeRepo as any).update = updateSpy;

      // Act
      await service.updateStatus(1, estadoCliente.BANEADO);

      // Assert
      expect(updateSpy).toHaveBeenCalled();
    });
  });
});
