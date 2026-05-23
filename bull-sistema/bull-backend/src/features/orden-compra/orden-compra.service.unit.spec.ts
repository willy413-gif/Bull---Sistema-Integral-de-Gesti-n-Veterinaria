/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Test, TestingModule } from '@nestjs/testing';
import { OrdenCompraService } from './orden-compra.service';
import { OrdenCompra } from './entity/ordenCompra.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MockRepository } from '@/test-helpers/mock-repository';
import { RedisService } from '@/cache/redis.service';
import { DetalleCompraService } from '../detalle-compra/detalle-compra.service';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import {
  CrearOrdenCompraDto,
  ActualizarCompraDto,
} from './dto/peticones.ordenCompra.dto';
import {
  estadoOrdenCompra,
  estadoDetalleCompra,
} from '@/common/enums/estados.enum';
import { tipoCompra, tipoUnidadCompra } from '@/common/enums/tipos.enum';
import { AgregarDetalleAOrdenDto } from '../detalle-compra/dto/peticones.detalleCompra.dto';
import { ListarDetalleCompraDto } from '../detalle-compra/dto/response.detalleCompra.dto';

describe('OrdenCompraService', () => {
  let service: OrdenCompraService;
  let mockRepositoryRead: MockRepository<OrdenCompra>;
  let mockRepositoryWrite: MockRepository<OrdenCompra>;
  let mockRedisService: jest.Mocked<RedisService>;
  let mockDetalleCompraService: jest.Mocked<DetalleCompraService>;

  const mockOrdenCompra: Partial<OrdenCompra> = {
    id: 1,
    codigo: 'OC001',
    fechaCreacion: new Date('2023-01-01'),
    fechaLimite: new Date('2023-01-31'),
    productos: 2,
    servicios: 1,
    presupuesto: 1000,
    costoTotal: 850,
    estado: estadoOrdenCompra.PENDIENTE,
    detalle: [],
  };

  const createMockDetalleCompra = (
    id: number,
    estado: estadoDetalleCompra,
    costoTotal: number,
  ): ListarDetalleCompraDto => ({
    id,
    orden: 1,
    item_id: id,
    item_tipo: 'producto',
    nombre_item: `Test Item ${id}`,
    unidad: 'unidad',
    cantidad: 1,
    costo_unidad: costoTotal,
    costo_total: costoTotal,
    encargado: 'Test Encargado',
    proveedor: 'Test Proveedor',
    estado: estado,
  });

  beforeEach(async () => {
    mockRepositoryRead = new MockRepository<OrdenCompra>();
    mockRepositoryWrite = new MockRepository<OrdenCompra>();

    mockRedisService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    } as any;

    mockDetalleCompraService = {
      crearDetalleCompra: jest.fn(),
      obtenerDetallesConItems: jest.fn(),
      cancelarDetalle: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdenCompraService,
        {
          provide: getRepositoryToken(OrdenCompra, 'read'),
          useValue: mockRepositoryRead,
        },
        {
          provide: getRepositoryToken(OrdenCompra, 'write'),
          useValue: mockRepositoryWrite,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
        {
          provide: DetalleCompraService,
          useValue: mockDetalleCompraService,
        },
      ],
    }).compile();

    service = module.get<OrdenCompraService>(OrdenCompraService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('crearOrdenCompra', () => {
    it('debería crear orden de compra exitosamente', async () => {
      const detalleDto: AgregarDetalleAOrdenDto = {
        item_id: 1,
        item_tipo: tipoCompra.PRODUCTO,
        unidad: tipoUnidadCompra.UNIDAD,
        cantidad: 3,
      };

      const crearOrdenDto: CrearOrdenCompraDto = {
        codigo: 'OC002',
        fechaLimite: new Date('2023-12-31'),
        presupuesto: 1500,
        detalle: [detalleDto],
      };

      const ordenCreada = {
        id: 2,
        ...crearOrdenDto,
        fechaCreacion: new Date(),
        productos: 0,
        servicios: 0,
        costoTotal: 0,
      };

      mockRepositoryWrite.create = jest.fn().mockReturnValue(ordenCreada);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(ordenCreada);
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(ordenCreada);

      mockDetalleCompraService.crearDetalleCompra.mockResolvedValue({
        productos: 1,
        servicios: 0,
      });

      const result = await service.crearOrdenCompra(crearOrdenDto);

      expect(result).toEqual({
        menubarra: 'Orden de compra creada exitosamente',
      });

      expect(mockRepositoryWrite.create).toHaveBeenCalledWith({
        ...crearOrdenDto,
        fechaCreacion: expect.any(Date),
        costoTotal: 0,
        productos: 0,
        servicios: 0,
      });

      expect(mockDetalleCompraService.crearDetalleCompra).toHaveBeenCalledWith(
        ordenCreada,
        crearOrdenDto.detalle,
      );
    });

    it('debería lanzar error cuando falla la creación de orden', async () => {
      const crearOrdenDto: CrearOrdenCompraDto = {
        codigo: 'OC003',
        fechaLimite: new Date('2023-12-31'),
        presupuesto: 1500,
        detalle: [],
      };

      mockRepositoryWrite.create = jest.fn().mockReturnValue({});
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(null);

      await expect(service.crearOrdenCompra(crearOrdenDto)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.crearOrdenCompra(crearOrdenDto)).rejects.toThrow(
        'Error al crear la orden de compra',
      );
    });

    it('debería hacer rollback de orden cuando falla la creación de detalle', async () => {
      const crearOrdenDto: CrearOrdenCompraDto = {
        codigo: 'OC004',
        fechaLimite: new Date('2023-12-31'),
        presupuesto: 1500,
        detalle: [],
      };

      const ordenCreada = { id: 3, ...crearOrdenDto };

      mockRepositoryWrite.create = jest.fn().mockReturnValue(ordenCreada);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(ordenCreada);
      mockRepositoryWrite.remove = jest.fn().mockResolvedValue({});

      mockDetalleCompraService.crearDetalleCompra.mockRejectedValue(
        new Error('Error en detalle'),
      );

      await expect(service.crearOrdenCompra(crearOrdenDto)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.crearOrdenCompra(crearOrdenDto)).rejects.toThrow(
        'Error al crear los detalles de la orden de compra',
      );

      expect(mockRepositoryWrite.remove).toHaveBeenCalledWith(ordenCreada);
    });

    it('debería lanzar error cuando falla la recarga de orden', async () => {
      const crearOrdenDto: CrearOrdenCompraDto = {
        codigo: 'OC005',
        fechaLimite: new Date('2023-12-31'),
        presupuesto: 1500,
        detalle: [],
      };

      const ordenCreada = { id: 4, ...crearOrdenDto };

      mockRepositoryWrite.create = jest.fn().mockReturnValue(ordenCreada);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(ordenCreada);
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);

      mockDetalleCompraService.crearDetalleCompra.mockResolvedValue({
        productos: 1,
        servicios: 0,
      });

      await expect(service.crearOrdenCompra(crearOrdenDto)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.crearOrdenCompra(crearOrdenDto)).rejects.toThrow(
        'No se pudo recargar la orden',
      );
    });
  });

  describe('obtenerOrdenesCompra', () => {
    it('debería retornar todas las órdenes de compra ordenadas por fechaCreacion DESC', async () => {
      const ordenesCompra = [
        {
          ...mockOrdenCompra,
          id: 1,
          fechaCreacion: new Date('2023-01-02'),
        },
        {
          ...mockOrdenCompra,
          id: 2,
          fechaCreacion: new Date('2023-01-01'),
        },
      ];

      mockRepositoryRead.find = jest.fn().mockResolvedValue(ordenesCompra);

      const result = await service.obtenerOrdenesCompra();

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 1,
        codigo: 'OC001',
        fechaCreacion: new Date('2023-01-02'),
        productos: 2,
        servicios: 1,
        presupuesto: 1000,
        costoTotal: 850,
        fechaLimite: new Date('2023-01-31'),
        estado: estadoOrdenCompra.PENDIENTE,
      });

      expect(mockRepositoryRead.find).toHaveBeenCalledWith({
        order: { fechaCreacion: 'DESC' },
      });
    });

    it('debería retornar array vacío cuando no existen órdenes', async () => {
      mockRepositoryRead.find = jest.fn().mockResolvedValue([]);

      const result = await service.obtenerOrdenesCompra();

      expect(result).toEqual([]);
    });
  });

  describe('obtenerOrdenPorId', () => {
    it('debería retornar orden cuando existe', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockOrdenCompra);

      const result = await service.obtenerOrdenPorId(1);

      expect(result).toEqual(mockOrdenCompra);
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('debería lanzar error cuando no se encuentra la orden', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.obtenerOrdenPorId(999)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.obtenerOrdenPorId(999)).rejects.toThrow(
        'Orden de compra con ID 999 no encontrado',
      );
    });
  });

  describe('actualizarOrdenCompra', () => {
    it('debería actualizar orden exitosamente cuando está pendiente', async () => {
      const updateDto: ActualizarCompraDto = {
        fechaLimite: new Date('2023-12-31'),
        presupuesto: 2000,
      };

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue({
        ...mockOrdenCompra,
        estado: estadoOrdenCompra.PENDIENTE,
      });
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.actualizarOrdenCompra(1, updateDto);

      expect(result).toEqual({
        mensaje: 'Orden de compra actualizada exitosamente',
      });

      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, {
        fechaLimite: updateDto.fechaLimite,
        presupuesto: updateDto.presupuesto,
      });
    });

    it('debería lanzar error cuando no se encuentra la orden para actualizar', async () => {
      const updateDto: ActualizarCompraDto = {
        fechaLimite: new Date('2023-12-31'),
        presupuesto: 2000,
      };

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);

      await expect(
        service.actualizarOrdenCompra(999, updateDto),
      ).rejects.toThrow(HttpCustomException);
      await expect(
        service.actualizarOrdenCompra(999, updateDto),
      ).rejects.toThrow('Orden de compra con ID 999 no encontrado');
    });

    it('debería lanzar error cuando la orden no está pendiente para actualizar', async () => {
      const updateDto: ActualizarCompraDto = {
        fechaLimite: new Date('2023-12-31'),
        presupuesto: 2000,
      };

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue({
        ...mockOrdenCompra,
        estado: estadoOrdenCompra.COMPLETADA,
      });

      await expect(service.actualizarOrdenCompra(1, updateDto)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.actualizarOrdenCompra(1, updateDto)).rejects.toThrow(
        'Solo se pueden actualizar órdenes en estado PENDIENTE',
      );
    });

    it('debería lanzar error cuando falla la actualización', async () => {
      const updateDto: ActualizarCompraDto = {
        fechaLimite: new Date('2023-12-31'),
        presupuesto: 2000,
      };

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue({
        ...mockOrdenCompra,
        estado: estadoOrdenCompra.PENDIENTE,
      });
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 0 });

      await expect(service.actualizarOrdenCompra(1, updateDto)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.actualizarOrdenCompra(1, updateDto)).rejects.toThrow(
        'Error al actualizar la orden de compra',
      );
    });
  });

  describe('actualizareliminacionContadoresOrden', () => {
    it('debería decrementar contador de productos cuando el tipo es PRODUCTO', async () => {
      const ordenConProductos = {
        ...mockOrdenCompra,
        productos: 3,
        servicios: 2,
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(ordenConProductos);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      await service.actualizareliminacionContadoresOrden(
        1,
        tipoCompra.PRODUCTO,
      );

      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, {
        productos: 2,
      });
    });

    it('debería decrementar contador de servicios cuando el tipo es SERVICIO', async () => {
      const ordenConServicios = {
        ...mockOrdenCompra,
        productos: 3,
        servicios: 2,
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(ordenConServicios);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      await service.actualizareliminacionContadoresOrden(
        1,
        tipoCompra.SERVICIO,
      );

      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, {
        servicios: 1,
      });
    });

    it('debería lanzar error cuando no se encuentra la orden para decrementar contador', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);

      await expect(
        service.actualizareliminacionContadoresOrden(999, tipoCompra.PRODUCTO),
      ).rejects.toThrow(HttpCustomException);
      await expect(
        service.actualizareliminacionContadoresOrden(999, tipoCompra.PRODUCTO),
      ).rejects.toThrow('Orden de compra con ID 999 no encontrado');
    });

    it('no debería actualizar cuando el contador de productos es 0', async () => {
      const ordenSinProductos = {
        ...mockOrdenCompra,
        productos: 0,
        servicios: 2,
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(ordenSinProductos);
      const updateSpy = jest.spyOn(mockRepositoryWrite, 'update');

      await service.actualizareliminacionContadoresOrden(
        1,
        tipoCompra.PRODUCTO,
      );

      expect(updateSpy).not.toHaveBeenCalled();
    });

    it('debería lanzar error cuando falla la actualización del contador', async () => {
      const ordenConProductos = {
        ...mockOrdenCompra,
        productos: 3,
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(ordenConProductos);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 0 });

      await expect(
        service.actualizareliminacionContadoresOrden(1, tipoCompra.PRODUCTO),
      ).rejects.toThrow(HttpCustomException);
      await expect(
        service.actualizareliminacionContadoresOrden(1, tipoCompra.PRODUCTO),
      ).rejects.toThrow('Error al actualizar la orden de compra');
    });
  });

  describe('presupuestoDisponible', () => {
    it('debería retornar presupuesto disponible', async () => {
      const orden = { ...mockOrdenCompra, presupuesto: 1000 };
      const detalles: ListarDetalleCompraDto[] = [
        createMockDetalleCompra(1, estadoDetalleCompra.COMPLETADA, 300),
        createMockDetalleCompra(2, estadoDetalleCompra.COMPLETADA, 200),
      ];

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(orden);
      mockDetalleCompraService.obtenerDetallesConItems.mockResolvedValue(
        detalles,
      );

      const result = await service.presupuestoDisponible(1);

      expect(result).toEqual({ disponible: 500 });
    });

    it('debería retornar 0 cuando el presupuesto es excedido', async () => {
      const orden = { ...mockOrdenCompra, presupuesto: 1000 };
      const detalles: ListarDetalleCompraDto[] = [
        createMockDetalleCompra(1, estadoDetalleCompra.COMPLETADA, 800),
        createMockDetalleCompra(2, estadoDetalleCompra.COMPLETADA, 300),
      ];

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(orden);
      mockDetalleCompraService.obtenerDetallesConItems.mockResolvedValue(
        detalles,
      );

      const result = await service.presupuestoDisponible(1);

      expect(result).toEqual({ disponible: 0 });
    });

    it('should throw error when orden not found', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.presupuestoDisponible(999)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.presupuestoDisponible(999)).rejects.toThrow(
        'Orden de compra con ID 999 no encontrado',
      );
    });
  });

  describe('cancelarOrdenCompra', () => {
    it('debería cancelar orden exitosamente cuando está pendiente', async () => {
      const orden = { ...mockOrdenCompra, estado: estadoOrdenCompra.PENDIENTE };
      const detalles: ListarDetalleCompraDto[] = [
        createMockDetalleCompra(1, estadoDetalleCompra.COMPLETADA, 100),
        createMockDetalleCompra(2, estadoDetalleCompra.COMPLETADA, 100),
      ];

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(orden);
      mockDetalleCompraService.obtenerDetallesConItems.mockResolvedValue(
        detalles,
      );
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.cancelarOrdenCompra(1);

      expect(result).toEqual({
        mensaje: 'Orden de compra cancelada exitosamente',
      });

      expect(mockDetalleCompraService.cancelarDetalle).toHaveBeenCalledTimes(2);
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(
        { id: 1 },
        { estado: estadoOrdenCompra.CANCELADA },
      );
    });

    it('debería lanzar error cuando no se encuentra la orden para cancelar', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.cancelarOrdenCompra(999)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.cancelarOrdenCompra(999)).rejects.toThrow(
        'Orden de compra con ID 999 no encontrado',
      );
    });

    it('debería lanzar error cuando la orden no está pendiente para cancelar', async () => {
      const orden = {
        ...mockOrdenCompra,
        estado: estadoOrdenCompra.COMPLETADA,
      };

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(orden);

      await expect(service.cancelarOrdenCompra(1)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.cancelarOrdenCompra(1)).rejects.toThrow(
        'La orden de compra ya está cancelada o completada',
      );
    });
  });

  describe('completarOrdenCompra', () => {
    it('debería completar orden exitosamente cuando tiene detalles procesados', async () => {
      const orden = { ...mockOrdenCompra, estado: estadoOrdenCompra.PENDIENTE };
      const detalles: ListarDetalleCompraDto[] = [
        createMockDetalleCompra(1, estadoDetalleCompra.COMPLETADA, 100),
        createMockDetalleCompra(2, estadoDetalleCompra.NO_ASIGNADA, 50),
      ];

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(orden);
      mockDetalleCompraService.obtenerDetallesConItems.mockResolvedValue(
        detalles,
      );
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.completarOrdenCompra(1);

      expect(result).toEqual({
        mensaje: 'Orden de compra completada exitosamente',
      });

      expect(mockDetalleCompraService.cancelarDetalle).toHaveBeenCalledWith(2);
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(
        { id: 1 },
        { estado: estadoOrdenCompra.COMPLETADA },
      );
    });

    it('debería lanzar error cuando no existen detalles procesados', async () => {
      const orden = { ...mockOrdenCompra, estado: estadoOrdenCompra.PENDIENTE };
      const detalles: ListarDetalleCompraDto[] = [
        createMockDetalleCompra(1, estadoDetalleCompra.NO_ASIGNADA, 100),
        createMockDetalleCompra(2, estadoDetalleCompra.NO_ASIGNADA, 50),
      ];

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(orden);
      mockDetalleCompraService.obtenerDetallesConItems.mockResolvedValue(
        detalles,
      );

      await expect(service.completarOrdenCompra(1)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.completarOrdenCompra(1)).rejects.toThrow(
        'No se puede completar la orden sin detalles procesados',
      );
    });

    it('debería lanzar error cuando no se encuentra la orden para completar', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.completarOrdenCompra(999)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.completarOrdenCompra(999)).rejects.toThrow(
        'Orden de compra con ID 999 no encontrado',
      );
    });

    it('debería lanzar error cuando la orden no está pendiente para completar', async () => {
      const orden = {
        ...mockOrdenCompra,
        estado: estadoOrdenCompra.COMPLETADA,
      };

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(orden);

      await expect(service.completarOrdenCompra(1)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.completarOrdenCompra(1)).rejects.toThrow(
        'La orden de compra ya está cancelada o completada',
      );
    });

    it('debería lanzar error cuando falla la actualización de completado', async () => {
      const orden = { ...mockOrdenCompra, estado: estadoOrdenCompra.PENDIENTE };
      const detalles: ListarDetalleCompraDto[] = [
        createMockDetalleCompra(1, estadoDetalleCompra.COMPLETADA, 100),
      ];

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(orden);
      mockDetalleCompraService.obtenerDetallesConItems.mockResolvedValue(
        detalles,
      );
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 0 });

      await expect(service.completarOrdenCompra(1)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.completarOrdenCompra(1)).rejects.toThrow(
        'Error al completar la orden de compra',
      );
    });
  });
});
