/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { ProductoService } from './producto.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Producto } from './entity/producto.entity';
import { Stock } from '@/features/stok-producto/entity/stock.entity';
import { MockRepository } from '../../test-helpers/mock-repository';
import { RedisService } from '@/cache/redis.service';
import { AlmacenService } from '../almacen/almacen.service';
import { estadoProducto } from '@/common/enums/estados.enum';
import { tipoPresentacion, tipoProducto } from '@/common/enums/tipos.enum';

describe('ProductoService', () => {
  let service: ProductoService;
  let productoWriteRepo: MockRepository<Producto>;
  let productoReadRepo: MockRepository<Producto>;
  let stockWriteRepo: MockRepository<Stock>;
  let stockReadRepo: MockRepository<Stock>;
  let mockRedisService: any;
  let mockAlmacenService: any;

  beforeEach(async () => {
    // Setup mock repositories
    productoWriteRepo = new MockRepository<Producto>();
    productoReadRepo = new MockRepository<Producto>();
    stockWriteRepo = new MockRepository<Stock>();
    stockReadRepo = new MockRepository<Stock>();

    // Setup mock services
    mockRedisService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    mockAlmacenService = {
      findById: jest.fn(),
      findByCodigo: jest.fn(),
      create: jest.fn(),
      updateStatus: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductoService,
        {
          provide: getRepositoryToken(Producto, 'write'),
          useValue: productoWriteRepo,
        },
        {
          provide: getRepositoryToken(Producto, 'read'),
          useValue: productoReadRepo,
        },
        {
          provide: getRepositoryToken(Stock, 'write'),
          useValue: stockWriteRepo,
        },
        {
          provide: getRepositoryToken(Stock, 'read'),
          useValue: stockReadRepo,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
        {
          provide: AlmacenService,
          useValue: mockAlmacenService,
        },
      ],
    }).compile();

    service = module.get<ProductoService>(ProductoService);
  });

  afterEach(() => {
    // Clean up mock data after each test
    productoWriteRepo.clear();
    productoReadRepo.clear();
    stockWriteRepo.clear();
    stockReadRepo.clear();
    jest.clearAllMocks();
  });

  describe('listar productos', () => {
    it('debería retornar array de productos con formato correcto', async () => {
      // Arrange
      const mockProductos: Partial<Producto>[] = [
        {
          id: 1,
          codigo: 'PROD001',
          nombre: 'Producto 1',
          fechaCreacion: new Date(),
          estado: estadoProducto.DISPONIBLE,
          tipo: tipoProducto.ALIMENTO,
          stock: [],
          almacen: {
            id: 1,
            codigo: 'ALM001',
          } as any,
        },
        {
          id: 2,
          codigo: 'PROD002',
          nombre: 'Producto 2',
          fechaCreacion: new Date(),
          estado: estadoProducto.DISPONIBLE,
          tipo: tipoProducto.FARMACIA,
          stock: [],
          almacen: {
            id: 2,
            codigo: 'ALM002',
          } as any,
        },
      ];

      productoReadRepo.setMockData(mockProductos as Producto[]);

      // Act
      const result = await service.listarProducto();

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('nombre');
      expect(result[0]).toHaveProperty('codigo');
      expect(result[0].nombre).toBe('Producto 1');
      expect(result[1].nombre).toBe('Producto 2');
    });

    it('debería retornar array vacío cuando no existen productos', async () => {
      // Arrange
      productoReadRepo.setMockData([]);

      // Act
      const result = await service.listarProducto();

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(0);
    });
  });

  describe('buscar por ID', () => {
    it('debería retornar producto cuando el ID existe', async () => {
      // Arrange
      const mockProducto: Partial<Producto> = {
        id: 1,
        codigo: 'PROD001',
        nombre: 'Producto Test',
        fechaCreacion: new Date(),
        estado: estadoProducto.DISPONIBLE,
        tipo: tipoProducto.ALIMENTO,
        stock: [],
        almacen: {
          id: 1,
          codigo: 'ALM001',
        } as any,
      };

      productoReadRepo.setMockData([mockProducto as Producto]);

      // Act
      const result = await service.findById(1);

      // Assert
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
      expect(result.nombre).toBe('Producto Test');
    });

    it('debería lanzar error cuando el producto no se encuentra', async () => {
      // Arrange
      productoReadRepo.setMockData([]);

      // Act & Assert
      await expect(service.findById(999)).rejects.toThrow(
        'Producto no encontrado',
      );
    });
  });

  describe('crear producto', () => {
    it('debería crear y guardar un nuevo producto', async () => {
      // Arrange
      const productoData = {
        codigo: 'PROD001',
        nombre: 'Nuevo Producto',
        tipo: tipoProducto.ACCESORIOS,
        estado: estadoProducto.DISPONIBLE,
        almacen: 'ALM001',
        stockPresentacion: [
          {
            presentacion: tipoPresentacion.BLISTER,
            precioUnitario: 25.0,
            stock: 100,
            stockMinimo: 10,
          },
        ],
      };

      mockAlmacenService.findByCodigo.mockResolvedValue({
        id: 1,
        codigo: 'ALM001',
        estado: 'parcial',
      });

      // Mock generarCodigoProducto
      jest.spyOn(service, 'generarCodigoProducto').mockResolvedValue('P001');

      // Mock transaction manager
      const mockManager = {
        update: jest.fn().mockResolvedValue({ affected: 1 }),
        getRepository: jest.fn().mockReturnValue({
          save: jest.fn().mockResolvedValue({ id: 1, ...productoData }),
          create: jest.fn().mockReturnValue({ id: 1, ...productoData }),
        }),
      };
      (productoWriteRepo as any).manager = {
        transaction: jest.fn().mockImplementation(async (callback) => {
          return await callback(mockManager);
        }),
      };

      // Act
      const result = await service.createProducto(productoData);

      // Assert
      expect(result).toBeDefined();
      expect(result.mensaje).toBe(
        'Producto registrado exitosamente con stock personalizado',
      );
      expect(mockAlmacenService.findByCodigo).toHaveBeenCalledWith('ALM001');
    });
  });

  describe('actualizar estado', () => {
    it('debería actualizar el estado del producto exitosamente', async () => {
      // Arrange
      const existingProducto: Partial<Producto> = {
        id: 1,
        codigo: 'PROD001',
        nombre: 'Producto Original',
        estado: estadoProducto.DISPONIBLE,
      };

      productoReadRepo.setMockData([existingProducto as Producto]);

      // Mock update method
      const updateSpy = jest.fn().mockResolvedValue({ affected: 1 });
      (productoWriteRepo as any).update = updateSpy;

      // Act
      await service.updateStatus(1, estadoProducto.DESCONTINUADO);

      // Assert
      expect(updateSpy).toHaveBeenCalledWith(1, {
        estado: estadoProducto.DESCONTINUADO,
      });
    });
  });

  describe('buscar por código', () => {
    it('debería retornar producto cuando el código existe', async () => {
      // Arrange
      const mockProducto: Partial<Producto> = {
        id: 1,
        codigo: 'PROD001',
        nombre: 'Producto Test',
        fechaCreacion: new Date(),
        estado: estadoProducto.DISPONIBLE,
        tipo: tipoProducto.ALIMENTO,
        stock: [],
        almacen: {
          id: 1,
          codigo: 'ALM001',
        } as any,
      };

      productoReadRepo.setMockData([mockProducto as Producto]);

      // Act
      const result = await service.findByCodigo('PROD001');

      // Assert
      expect(result).toBeDefined();
      expect(result.codigo).toBe('PROD001');
      expect(result.nombre).toBe('Producto Test');
    });

    it('debería lanzar error cuando el código no se encuentra', async () => {
      // Arrange
      productoReadRepo.setMockData([]);

      // Act & Assert
      await expect(service.findByCodigo('INVALID')).rejects.toThrow(
        'Producto no encontrado',
      );
    });
  });
});
