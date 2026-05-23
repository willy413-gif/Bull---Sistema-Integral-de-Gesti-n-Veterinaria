/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { AlmacenService } from './almacen.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Almacen } from './entity/almacen.entity';
import { MockRepository } from '../../test-helpers/mock-repository';
import { RedisService } from '@/cache/redis.service';
import { estadoAlmacen } from '@/common/enums/estados.enum';

describe('AlmacenService', () => {
  let service: AlmacenService;
  let almacenWriteRepo: MockRepository<Almacen>;
  let almacenReadRepo: MockRepository<Almacen>;
  let mockRedisService: any;

  beforeEach(async () => {
    // Setup mock repositories
    almacenWriteRepo = new MockRepository<Almacen>();
    almacenReadRepo = new MockRepository<Almacen>();

    // Setup mock services
    mockRedisService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AlmacenService,
        {
          provide: getRepositoryToken(Almacen, 'write'),
          useValue: almacenWriteRepo,
        },
        {
          provide: getRepositoryToken(Almacen, 'read'),
          useValue: almacenReadRepo,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
      ],
    }).compile();

    service = module.get<AlmacenService>(AlmacenService);
  });

  afterEach(() => {
    // Clean up mock data after each test
    almacenWriteRepo.clear();
    almacenReadRepo.clear();
    jest.clearAllMocks();
  });

  describe('crear almacén', () => {
    it('debería crear y guardar un nuevo almacén', async () => {
      // Arrange
      const almacenData = {
        direccion: 'Av. Principal 123',
      };

      // Mock generarCodigoAlmacen
      jest.spyOn(service, 'generarCodigoAlmacen').mockResolvedValue('A01');

      // Mock que no existe almacen con el codigo
      almacenReadRepo.setMockData([]);

      // Mock create and save methods
      const createSpy = jest.fn().mockReturnValue({
        ...almacenData,
        codigo: 'A01',
        fechaRegistro: new Date(),
        estado: estadoAlmacen.VACIO,
      });
      (almacenWriteRepo as any).create = createSpy;

      const saveSpy = jest.fn().mockResolvedValue({
        id: 1,
        ...almacenData,
        codigo: 'A01',
        fechaRegistro: new Date(),
        estado: estadoAlmacen.VACIO,
      });
      (almacenWriteRepo as any).save = saveSpy;

      // Act
      const result = await service.create(almacenData);

      // Assert
      expect(createSpy).toHaveBeenCalledWith(almacenData);
      expect(saveSpy).toHaveBeenCalled();
      expect(result).toEqual({ message: 'Almacen creado correctamente' });
    });

    it('debería lanzar error cuando el código ya existe', async () => {
      // Arrange
      const almacenData = {
        direccion: 'Av. Principal 123',
      };

      jest.spyOn(service, 'generarCodigoAlmacen').mockResolvedValue('A01');

      // Mock que ya existe un almacen con el codigo
      almacenReadRepo.setMockData([
        {
          id: 1,
          codigo: 'A01',
          direccion: 'Otra direccion',
          estado: estadoAlmacen.VACIO,
        } as Almacen,
      ]);

      (almacenWriteRepo as any).create = jest.fn().mockReturnValue({
        ...almacenData,
        codigo: 'A01',
      });

      // Act & Assert
      await expect(service.create(almacenData)).rejects.toThrow(
        'El codigo del almacen ya existe',
      );
    });
  });

  describe('buscar por código', () => {
    it('debería retornar almacén cuando el código existe', async () => {
      // Arrange
      const mockAlmacen: Partial<Almacen> = {
        id: 1,
        codigo: 'A01',
        direccion: 'Av. Principal 123',
        fechaRegistro: new Date('2024-01-01'),
        estado: estadoAlmacen.VACIO,
        productos: [],
      };

      almacenReadRepo.setMockData([mockAlmacen as Almacen]);

      // Act
      const result = await service.findByCodigo('A01');

      // Assert
      expect(result).toBeDefined();
      expect(result.codigo).toBe('A01');
      expect(result.direccion).toBe('Av. Principal 123');
      expect(result.productos).toEqual([]);
    });

    it('debería lanzar error cuando el almacén no se encuentra', async () => {
      // Arrange
      almacenReadRepo.setMockData([]);

      // Act & Assert
      await expect(service.findByCodigo('INVALID')).rejects.toThrow(
        'Almacen no encontrado',
      );
    });
  });

  describe('buscar por ID', () => {
    it('debería retornar almacén cuando el ID existe', async () => {
      // Arrange
      const mockAlmacen: Partial<Almacen> = {
        id: 1,
        codigo: 'A01',
        direccion: 'Av. Principal 123',
        fechaRegistro: new Date(),
        estado: estadoAlmacen.VACIO,
      };

      almacenReadRepo.setMockData([mockAlmacen as Almacen]);

      // Act
      const result = await service.findById(1);

      // Assert
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
      expect(result.codigo).toBe('A01');
    });

    it('debería lanzar error cuando el almacén no se encuentra', async () => {
      // Arrange
      almacenReadRepo.setMockData([]);

      // Act & Assert
      await expect(service.findById(999)).rejects.toThrow(
        'Almacen no encontrado',
      );
    });
  });

  describe('buscar todos los almacenes', () => {
    it('debería retornar array de almacenes con formato correcto', async () => {
      // Arrange
      const mockAlmacenes: Partial<Almacen>[] = [
        {
          id: 1,
          codigo: 'A01',
          direccion: 'Av. Principal 123',
          fechaRegistro: new Date(),
          estado: estadoAlmacen.VACIO,
          productos: [],
        },
        {
          id: 2,
          codigo: 'A02',
          direccion: 'Jr. Secundaria 456',
          fechaRegistro: new Date(),
          estado: estadoAlmacen.PARCIAL,
          productos: [{}, {}] as any, // Mock 2 productos
        },
      ];

      almacenReadRepo.setMockData(mockAlmacenes as Almacen[]);

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('codigo');
      expect(result[0]).toHaveProperty('direccion');
      expect(result[0].productos).toBe(0);
      expect(result[1].productos).toBe(2);
    });

    it('debería retornar array vacío cuando no existen almacenes', async () => {
      // Arrange
      almacenReadRepo.setMockData([]);

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(0);
    });
  });

  describe('buscar almacén con productos', () => {
    it('debería retornar almacén con productos cuando el ID existe', async () => {
      // Arrange
      const mockAlmacen: Partial<Almacen> = {
        id: 1,
        codigo: 'A01',
        direccion: 'Av. Principal 123',
        fechaRegistro: new Date(),
        estado: estadoAlmacen.PARCIAL,
        productos: [
          {
            id: 1,
            codigo: 'P001',
            nombre: 'Producto 1',
            fechaCreacion: new Date(),
            estado: 'disponible',
            tipo: 'Alimento',
            stock: [
              {
                id: 1,
                presentacion: 'blister',
                precioUnitario: 25.5,
                stock: 100,
                stockMinimo: 10,
              },
            ],
          },
        ] as any,
      };

      almacenReadRepo.setMockData([mockAlmacen as Almacen]);

      // Act
      const result = await service.findAlmacenConProductos(1);

      // Assert
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
      expect(result.productos).toHaveLength(1);
      expect(result.productos[0].nombre).toBe('Producto 1');
      expect(result.productos[0].stockPresentacion).toHaveLength(1);
    });

    it('debería lanzar error cuando el almacén no se encuentra', async () => {
      // Arrange
      almacenReadRepo.setMockData([]);

      // Act & Assert
      await expect(service.findAlmacenConProductos(999)).rejects.toThrow(
        'Almacen no encontrado',
      );
    });
  });

  describe('actualizar almacén', () => {
    it('debería actualizar almacén exitosamente', async () => {
      // Arrange
      const existingAlmacen: Partial<Almacen> = {
        id: 1,
        codigo: 'A01',
        direccion: 'Dirección original',
        estado: estadoAlmacen.VACIO,
      };

      const updateData = {
        direccion: 'Dirección actualizada',
      };

      almacenWriteRepo.setMockData([existingAlmacen as Almacen]);
      almacenReadRepo.setMockData([]);

      // Mock update method
      const updateSpy = jest.fn().mockResolvedValue({ affected: 1 });
      (almacenWriteRepo as any).update = updateSpy;

      // Act
      const result = await service.update(1, updateData);

      // Assert
      expect(updateSpy).toHaveBeenCalledWith(1, updateData);
      expect(result).toEqual({ message: 'Almacen actualizado correctamente' });
    });

    it('debería lanzar error cuando el almacén no se encuentra', async () => {
      // Arrange
      almacenWriteRepo.setMockData([]);

      // Act & Assert
      await expect(
        service.update(999, { direccion: 'Nueva dirección' }),
      ).rejects.toThrow('Almacen no encontrado');
    });

    it('debería lanzar error cuando el código ya existe', async () => {
      // Arrange
      const existingAlmacen: Partial<Almacen> = {
        id: 1,
        codigo: 'A01',
        direccion: 'Dirección 1',
      };

      const otherAlmacen: Partial<Almacen> = {
        id: 2,
        codigo: 'A02',
        direccion: 'Dirección 2',
      };

      almacenWriteRepo.setMockData([existingAlmacen as Almacen]);
      almacenReadRepo.setMockData([otherAlmacen as Almacen]);

      // Act & Assert
      await expect(service.update(1, { codigo: 'A02' })).rejects.toThrow(
        'El codigo del almacen ya existe',
      );
    });
  });

  describe('actualizar estado del almacén', () => {
    it('debería actualizar el estado del almacén exitosamente', async () => {
      // Arrange
      const existingAlmacen: Partial<Almacen> = {
        id: 1,
        codigo: 'A01',
        estado: estadoAlmacen.VACIO,
      };

      almacenWriteRepo.setMockData([existingAlmacen as Almacen]);

      // Mock update method
      const updateSpy = jest.fn().mockResolvedValue({ affected: 1 });
      (almacenWriteRepo as any).update = updateSpy;

      // Act
      const result = await service.updateEstado(1, estadoAlmacen.PARCIAL);

      // Assert
      expect(updateSpy).toHaveBeenCalledWith(1, {
        estado: estadoAlmacen.PARCIAL,
      });
      expect(result).toEqual({ message: 'Estado actualizado correctamente' });
    });

    it('debería lanzar error cuando el almacén no se encuentra', async () => {
      // Arrange
      almacenWriteRepo.setMockData([]);

      // Act & Assert
      await expect(
        service.updateEstado(999, estadoAlmacen.LLENO),
      ).rejects.toThrow('Almacen no encontrado');
    });
  });

  describe('generar código de almacén', () => {
    it('debería generar A01 cuando no existen almacenes', async () => {
      // Arrange
      almacenWriteRepo.setMockData([]);

      // Act
      const result = await service.generarCodigoAlmacen();

      // Assert
      expect(result).toBe('A01');
    });

    it('debería generar el siguiente código secuencial', async () => {
      // Arrange
      const existingAlmacenes = [
        { id: 1, codigo: 'A01' },
        { id: 2, codigo: 'A02' },
      ];

      almacenWriteRepo.setMockData(existingAlmacenes as Almacen[]);

      // Act
      const result = await service.generarCodigoAlmacen();

      // Assert
      expect(result).toBe('A03');
    });
  });
});
