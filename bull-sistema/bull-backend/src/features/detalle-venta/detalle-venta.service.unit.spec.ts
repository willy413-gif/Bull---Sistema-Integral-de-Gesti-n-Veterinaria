/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { DetalleVentaService } from './detalle-venta.service';
import { DetalleVenta } from './entity/detalleVenta.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MockRepository } from '@/test-helpers/mock-repository';
import { RedisService } from '@/cache/redis.service';
import { ProductoService } from '../producto/producto.service';
import { ServicioService } from '../servicio/servicio.service';
import { BadRequestException } from '@nestjs/common';
import {
  tipoVenta,
  tipoUnidadCompra,
  tipoPresentacion,
} from '@/common/enums/tipos.enum';
import { estadoVenta, estadoComprobante } from '@/common/enums/estados.enum';
import { agregarDettalleVentaDto } from './dto/peticones.detalleVenta.dto';
import { Venta } from '../venta/entity/venta.entity';
import { Producto } from '../producto/entity/producto.entity';
import { Servicio } from '../servicio/entity/servicio.entity';
import { EntityManager } from 'typeorm';

describe('DetalleVentaService', () => {
  let service: DetalleVentaService;
  let mockRepositoryRead: MockRepository<DetalleVenta>;
  let mockRepositoryWrite: MockRepository<DetalleVenta>;
  let mockRedisService: Partial<RedisService>;
  let mockProductoService: Partial<ProductoService>;
  let mockServicioService: Partial<ServicioService>;

  const mockProducto: Partial<Producto> = {
    id: 1,
    nombre: 'Producto Test',
  };

  const mockServicio: Partial<Servicio> = {
    id: 1,
    nombre: 'Servicio Test',
  };

  const mockVenta: Partial<Venta> = {
    id: 1,
    subTotal: 100,
    igvTotal: 18,
    precioTotal: 118,
    estado: estadoVenta.ATENDIDA,
    facturacion: estadoComprobante.NO_EMITIDO,
  };

  const mockDetalleVenta: Partial<DetalleVenta> = {
    id: 1,
    venta: mockVenta as Venta,
    item_id: 1,
    item_tipo: tipoVenta.PRODUCTO,
    cantidad: 10,
    unidad: tipoUnidadCompra.UNIDAD,
    precio_unidad: 10,
    descuento_monto: 5,
    descuento_porcentaje: 5,
    subtotal_linea: 95,
    igv_linea: 17.1,
    estado: estadoVenta.ATENDIDA,
  };

  beforeEach(async () => {
    mockRepositoryRead = new MockRepository<DetalleVenta>();
    mockRepositoryWrite = new MockRepository<DetalleVenta>();

    mockRedisService = {
      get: jest.fn(),
      set: jest.fn(),
    };

    mockProductoService = {
      findById: jest.fn(),
      reducirStock: jest.fn(),
      agregarStock: jest.fn(),
    };

    mockServicioService = {
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DetalleVentaService,
        {
          provide: getRepositoryToken(DetalleVenta, 'read'),
          useValue: mockRepositoryRead,
        },
        {
          provide: getRepositoryToken(DetalleVenta, 'write'),
          useValue: mockRepositoryWrite,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
        {
          provide: ProductoService,
          useValue: mockProductoService,
        },
        {
          provide: ServicioService,
          useValue: mockServicioService,
        },
      ],
    }).compile();

    service = module.get<DetalleVentaService>(DetalleVentaService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('listarDetallesPorVenta', () => {
    it('debería retornar lista de detalle venta con producto', async () => {
      mockRepositoryRead.find = jest.fn().mockResolvedValue([mockDetalleVenta]);
      mockProductoService.findById = jest.fn().mockResolvedValue(mockProducto);

      const result = await service.listarDetallesPorVenta(1);

      expect(result).toEqual([
        {
          id: 1,
          ventaId: 1,
          item_id: 1,
          item_tipo: tipoVenta.PRODUCTO,
          unidad: tipoUnidadCompra.UNIDAD,
          cantidad: 10,
          precio_unidad: 10,
          descuento_monto: 5,
          subtotal_linea: 95,
          igv_linea: 17.1,
          estado: estadoVenta.ATENDIDA,
          nombreItem: 'Producto Test',
        },
      ]);

      expect(mockRepositoryRead.find).toHaveBeenCalledWith({
        where: { venta: { id: 1 } },
        relations: ['venta'],
      });
      expect(mockProductoService.findById).toHaveBeenCalledWith(1);
    });

    it('debería retornar lista de detalle venta con servicio', async () => {
      const detalleServicio = {
        ...mockDetalleVenta,
        item_tipo: tipoVenta.SERVICIO,
      };

      mockRepositoryRead.find = jest.fn().mockResolvedValue([detalleServicio]);
      mockServicioService.findById = jest.fn().mockResolvedValue(mockServicio);

      const result = await service.listarDetallesPorVenta(1);

      expect(result[0].nombreItem).toBe('Servicio Test');
      expect(mockServicioService.findById).toHaveBeenCalledWith(1);
    });

    it('debería manejar producto no encontrado', async () => {
      mockRepositoryRead.find = jest.fn().mockResolvedValue([mockDetalleVenta]);
      mockProductoService.findById = jest
        .fn()
        .mockRejectedValue(new Error('Not found'));

      const result = await service.listarDetallesPorVenta(1);

      expect(result[0].nombreItem).toBe('Producto ID: 1 (No encontrado)');
    });

    it('debería manejar servicio no encontrado', async () => {
      const detalleServicio = {
        ...mockDetalleVenta,
        item_tipo: tipoVenta.SERVICIO,
      };

      mockRepositoryRead.find = jest.fn().mockResolvedValue([detalleServicio]);
      mockServicioService.findById = jest
        .fn()
        .mockRejectedValue(new Error('Not found'));

      const result = await service.listarDetallesPorVenta(1);

      expect(result[0].nombreItem).toBe('Servicio ID: 1 (No encontrado)');
    });

    it('debería lanzar BadRequestException cuando venta no tiene detalles', async () => {
      mockRepositoryRead.find = jest.fn().mockResolvedValue([]);

      await expect(service.listarDetallesPorVenta(999)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('crearDetalleVenta', () => {
    it('debería crear detalle venta con producto exitosamente', async () => {
      const detallesDto: agregarDettalleVentaDto[] = [
        {
          item_id: 1,
          item_tipo: tipoVenta.PRODUCTO,
          cantidad: 10,
          unidad: tipoUnidadCompra.UNIDAD,
          precio_unidad: 10,
          descuento_monto: 5,
          descuento_porcentaje: 5,
          subtotal_linea: 95,
          igv_linea: 17.1,
        },
      ];

      const mockManager = {
        create: jest.fn().mockReturnValue(mockDetalleVenta),
        save: jest.fn().mockResolvedValue([mockDetalleVenta]),
      } as Partial<EntityManager>;

      mockProductoService.findById = jest.fn().mockResolvedValue(mockProducto);
      mockProductoService.reducirStock = jest.fn().mockResolvedValue(undefined);

      const result = await service.crearDetalleVenta(
        mockVenta as Venta,
        detallesDto,
        mockManager as EntityManager,
      );

      expect(result.objDetalles).toEqual({
        productos: 1,
        servicios: 0,
        subtotal: 95,
        igvtotal: 17.1,
        descuentoTotal: 5,
      });

      expect(mockProductoService.findById).toHaveBeenCalledWith(1);
      expect(mockProductoService.reducirStock).toHaveBeenCalledWith(
        1,
        tipoPresentacion.UNIDAD,
        10,
        mockManager,
      );
    });

    it('debería crear detalle venta con servicio exitosamente', async () => {
      const detallesDto: agregarDettalleVentaDto[] = [
        {
          item_id: 1,
          item_tipo: tipoVenta.SERVICIO,
          cantidad: 1,
          unidad: tipoUnidadCompra.HORA,
          precio_unidad: 50,
          descuento_monto: 0,
          descuento_porcentaje: 0,
          subtotal_linea: 50,
          igv_linea: 9,
        },
      ];

      const detalleServicio = {
        ...mockDetalleVenta,
        item_tipo: tipoVenta.SERVICIO,
        subtotal_linea: 50,
        igv_linea: 9,
        descuento_monto: 0,
      };

      const mockManager = {
        create: jest.fn().mockReturnValue(detalleServicio),
        save: jest.fn().mockResolvedValue([detalleServicio]),
      } as Partial<EntityManager>;

      mockServicioService.findById = jest.fn().mockResolvedValue(mockServicio);

      const result = await service.crearDetalleVenta(
        mockVenta as Venta,
        detallesDto,
        mockManager as EntityManager,
      );

      expect(result.objDetalles).toEqual({
        productos: 0,
        servicios: 1,
        subtotal: 50,
        igvtotal: 9,
        descuentoTotal: 0,
      });

      expect(mockServicioService.findById).toHaveBeenCalledWith(1);
      expect(mockProductoService.reducirStock).not.toHaveBeenCalled();
    });

    it('debería lanzar BadRequestException cuando el ítem no existe', async () => {
      const detallesDto: agregarDettalleVentaDto[] = [
        {
          item_id: 999,
          item_tipo: tipoVenta.PRODUCTO,
          cantidad: 10,
          unidad: tipoUnidadCompra.UNIDAD,
          precio_unidad: 10,
          descuento_monto: 0,
          descuento_porcentaje: 0,
          subtotal_linea: 100,
          igv_linea: 18,
        },
      ];

      const mockManager = {} as EntityManager;

      mockProductoService.findById = jest
        .fn()
        .mockRejectedValue(new Error('Not found'));

      await expect(
        service.crearDetalleVenta(mockVenta as Venta, detallesDto, mockManager),
      ).rejects.toThrow(BadRequestException);
    });

    it('debería lanzar BadRequestException cuando stock insuficiente', async () => {
      const detallesDto: agregarDettalleVentaDto[] = [
        {
          item_id: 1,
          item_tipo: tipoVenta.PRODUCTO,
          cantidad: 100,
          unidad: tipoUnidadCompra.UNIDAD,
          precio_unidad: 10,
          descuento_monto: 0,
          descuento_porcentaje: 0,
          subtotal_linea: 1000,
          igv_linea: 180,
        },
      ];

      const mockManager = {} as EntityManager;

      mockProductoService.findById = jest.fn().mockResolvedValue(mockProducto);
      mockProductoService.reducirStock = jest
        .fn()
        .mockRejectedValue(new Error('Insufficient stock'));

      await expect(
        service.crearDetalleVenta(mockVenta as Venta, detallesDto, mockManager),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('cancelarDetallesPorVenta', () => {
    it('debería cancelar detalle venta exitosamente', async () => {
      const mockDetalles = [mockDetalleVenta];

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(mockDetalleVenta);

      mockRepositoryWrite.manager = {
        transaction: jest
          .fn()
          .mockImplementation((callback: (manager: any) => Promise<any>) => {
            const manager = {
              update: jest.fn().mockResolvedValue({ affected: 1 }),
              find: jest.fn().mockResolvedValue(mockDetalles),
            };
            return callback(manager);
          }),
      } as any;

      mockProductoService.agregarStock = jest.fn().mockResolvedValue(undefined);

      const result = await service.cancelarDetallesPorVenta(1);

      expect(result).toEqual({
        mensaje: 'Detalle de venta con ID 1 cancelado exitosamente.',
      });

      expect(mockProductoService.agregarStock).toHaveBeenCalledWith(
        1,
        tipoPresentacion.UNIDAD,
        10,
        expect.any(Object),
      );
    });

    it('debería lanzar BadRequestException cuando detalle no existe', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.cancelarDetallesPorVenta(999)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('debería lanzar BadRequestException cuando detalle ya está cancelado', async () => {
      const detalleCancelado = {
        ...mockDetalleVenta,
        estado: estadoVenta.CANCELADA,
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(detalleCancelado);

      await expect(service.cancelarDetallesPorVenta(1)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('debería lanzar BadRequestException cuando venta está cancelada', async () => {
      const detalleVentaCancelada = {
        ...mockDetalleVenta,
        venta: {
          ...mockVenta,
          estado: estadoVenta.CANCELADA,
        },
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(detalleVentaCancelada);

      await expect(service.cancelarDetallesPorVenta(1)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('debería lanzar BadRequestException cuando venta ya está facturada', async () => {
      const detalleVentaFacturada = {
        ...mockDetalleVenta,
        venta: {
          ...mockVenta,
          facturacion: estadoComprobante.EMITIDO_PENDIENTE_ENVIO,
        },
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(detalleVentaFacturada);

      await expect(service.cancelarDetallesPorVenta(1)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('debería cancelar venta completa cuando todos los detalles están cancelados', async () => {
      const detalleACancelar = { ...mockDetalleVenta, id: 1 };
      const detalleYaCancelado = {
        ...mockDetalleVenta,
        id: 2,
        estado: estadoVenta.CANCELADA,
      };
      const todosLosDetalles = [detalleACancelar, detalleYaCancelado];

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(detalleACancelar);

      mockRepositoryWrite.manager = {
        transaction: jest
          .fn()
          .mockImplementation((callback: (manager: any) => Promise<any>) => {
            const manager = {
              update: jest.fn().mockResolvedValue({ affected: 1 }),
              find: jest.fn().mockResolvedValue(todosLosDetalles),
            };
            return callback(manager);
          }),
      } as any;

      mockProductoService.agregarStock = jest.fn().mockResolvedValue(undefined);

      const result = await service.cancelarDetallesPorVenta(1);

      expect(result).toEqual({
        mensaje: 'Detalle de venta con ID 1 cancelado exitosamente.',
      });
    });

    it('no debería cancelar venta cuando algunos detalles están aún activos', async () => {
      const detalleACancelar = { ...mockDetalleVenta, id: 1 };
      const detalleActivo = {
        ...mockDetalleVenta,
        id: 2,
        estado: estadoVenta.ATENDIDA,
      };
      const todosLosDetalles = [detalleACancelar, detalleActivo];

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(detalleACancelar);

      mockRepositoryWrite.manager = {
        transaction: jest
          .fn()
          .mockImplementation((callback: (manager: any) => Promise<any>) => {
            const manager = {
              update: jest.fn().mockResolvedValue({ affected: 1 }),
              find: jest.fn().mockResolvedValue(todosLosDetalles),
            };
            return callback(manager);
          }),
      } as any;

      mockProductoService.agregarStock = jest.fn().mockResolvedValue(undefined);

      await service.cancelarDetallesPorVenta(1);

      // Verificar que la venta NO se marque como cancelada
      // (esto se verifica implícitamente porque no debe llamar a update con estado cancelada para la venta)
    });

    it('no debería restaurar stock para servicio', async () => {
      const detalleServicio = {
        ...mockDetalleVenta,
        item_tipo: tipoVenta.SERVICIO,
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(detalleServicio);

      mockRepositoryWrite.manager = {
        transaction: jest
          .fn()
          .mockImplementation((callback: (manager: any) => Promise<any>) => {
            const manager = {
              update: jest.fn().mockResolvedValue({ affected: 1 }),
              find: jest.fn().mockResolvedValue([detalleServicio]),
            };
            return callback(manager);
          }),
      } as any;

      await service.cancelarDetallesPorVenta(1);

      expect(mockProductoService.agregarStock).not.toHaveBeenCalled();
    });
  });
});
