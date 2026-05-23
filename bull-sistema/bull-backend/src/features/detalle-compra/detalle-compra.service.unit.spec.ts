/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Test, TestingModule } from '@nestjs/testing';
import { DetalleCompraService } from './detalle-compra.service';
import { DetalleCompra } from './entity/detalleCompra.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MockRepository } from '@/test-helpers/mock-repository';
import { RedisService } from '@/cache/redis.service';
import { ProductoService } from '../producto/producto.service';
import { ServicioExternoService } from '../servicio-externo/servicio-externo.service';
import { OrdenCompraService } from '../orden-compra/orden-compra.service';
import { EmployeeService } from '../employee/employee.service';
import { ProveedorService } from '../proveedor/proveedor.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import {
  tipoCompra,
  tipoUnidadCompra,
  tipoPresentacion,
} from '@/common/enums/tipos.enum';
import { estadoDetalleCompra } from '@/common/enums/estados.enum';
import {
  AgregarDetalleAOrdenDto,
  ProcesarDetalleCompraDto,
} from './dto/peticones.detalleCompra.dto';
import { OrdenCompra } from '../orden-compra/entity/ordenCompra.entity';
import { Producto } from '../producto/entity/producto.entity';
import { ServicioExterno } from '../servicio-externo/entity/serviciocExterno.entity';
import { Employee } from '../employee/entity/employee.entity';
import { Proveedor } from '../proveedor/entity/proveedor.entity';
import { EntityManager } from 'typeorm';

describe('DetalleCompraService', () => {
  let service: DetalleCompraService;
  let mockRepositoryRead: MockRepository<DetalleCompra>;
  let mockRepositoryWrite: MockRepository<DetalleCompra>;
  let mockRedisService: Partial<RedisService>;
  let mockProductoService: Partial<ProductoService>;
  let mockServicioExternoService: Partial<ServicioExternoService>;
  let mockOrdenCompraService: Partial<OrdenCompraService>;
  let mockEmployeeService: Partial<EmployeeService>;
  let mockProveedorService: Partial<ProveedorService>;
  let mockManager: Partial<EntityManager>;

  const mockOrdenCompra: Partial<OrdenCompra> = {
    id: 1,
    presupuesto: 1000,
  };

  const mockProducto: Partial<Producto> = {
    id: 1,
    nombre: 'Producto Test',
  };

  const mockServicioExterno: Partial<ServicioExterno> = {
    id: 1,
    nombre: 'Servicio Test',
  };

  const mockEmployee: Partial<Employee> = {
    id: 1,
    nombre: 'Juan',
    apellido: 'Perez',
    usuario: { id: 1 } as any,
  };

  const mockProveedor: Partial<Proveedor> = {
    id: 1,
    nombre: 'Proveedor Test',
  };

  const mockDetalleCompra: Partial<DetalleCompra> = {
    id: 1,
    orden: mockOrdenCompra as OrdenCompra,
    item_id: 1,
    item_tipo: tipoCompra.PRODUCTO,
    unidad: tipoUnidadCompra.UNIDAD,
    cantidad: 10,
    costo_unidad: 50,
    costo_total: 500,
    estado: estadoDetalleCompra.NO_ASIGNADA,
  };

  beforeEach(async () => {
    mockRepositoryRead = new MockRepository<DetalleCompra>();
    mockRepositoryWrite = new MockRepository<DetalleCompra>();

    mockRedisService = {
      get: jest.fn(),
      set: jest.fn(),
    };

    mockProductoService = {
      findById: jest.fn(),
      agregarStock: jest.fn(),
      reducirStock: jest.fn(),
    };

    mockServicioExternoService = {
      findById: jest.fn(),
    };

    mockOrdenCompraService = {
      actualizareliminacionContadoresOrden: jest.fn(),
    };

    mockEmployeeService = {
      BuscarPorUser: jest.fn(),
    };

    mockProveedorService = {
      buscarporid: jest.fn(),
    };

    mockManager = {
      findOne: jest.fn(),
      update: jest.fn(),
      transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DetalleCompraService,
        {
          provide: getRepositoryToken(DetalleCompra, 'read'),
          useValue: mockRepositoryRead,
        },
        {
          provide: getRepositoryToken(DetalleCompra, 'write'),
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
          provide: ServicioExternoService,
          useValue: mockServicioExternoService,
        },
        {
          provide: OrdenCompraService,
          useValue: mockOrdenCompraService,
        },
        {
          provide: EmployeeService,
          useValue: mockEmployeeService,
        },
        {
          provide: ProveedorService,
          useValue: mockProveedorService,
        },
      ],
    }).compile();

    service = module.get<DetalleCompraService>(DetalleCompraService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('crearDetalleCompra', () => {
    it('debería crear detalle compra exitosamente', async () => {
      const comprasDto: AgregarDetalleAOrdenDto[] = [
        {
          item_id: 1,
          item_tipo: tipoCompra.PRODUCTO,
          unidad: tipoUnidadCompra.UNIDAD,
          cantidad: 10,
        },
        {
          item_id: 2,
          item_tipo: tipoCompra.SERVICIO,
          unidad: tipoUnidadCompra.HORA,
          cantidad: 5,
        },
      ];

      const detalleProducto = {
        ...mockDetalleCompra,
        item_tipo: tipoCompra.PRODUCTO,
      };
      const detalleServicio = {
        ...mockDetalleCompra,
        id: 2,
        item_tipo: tipoCompra.SERVICIO,
      };

      mockProductoService.findById = jest.fn().mockResolvedValue(mockProducto);
      mockServicioExternoService.findById = jest
        .fn()
        .mockResolvedValue(mockServicioExterno);
      mockRepositoryWrite.create = jest
        .fn()
        .mockReturnValueOnce(detalleProducto)
        .mockReturnValueOnce(detalleServicio);
      mockRepositoryWrite.save = jest
        .fn()
        .mockResolvedValue([detalleProducto, detalleServicio]);

      const result = await service.crearDetalleCompra(
        mockOrdenCompra as OrdenCompra,
        comprasDto,
      );

      expect(result).toEqual({
        productos: 1,
        servicios: 1,
      });
      expect(mockProductoService.findById).toHaveBeenCalledWith(1);
      expect(mockServicioExternoService.findById).toHaveBeenCalledWith(2);
      expect(mockRepositoryWrite.save).toHaveBeenCalled();
    });

    it('debería lanzar BadRequestException cuando el ítem no existe', async () => {
      const comprasDto: AgregarDetalleAOrdenDto[] = [
        {
          item_id: 999,
          item_tipo: tipoCompra.PRODUCTO,
          unidad: tipoUnidadCompra.UNIDAD,
          cantidad: 10,
        },
      ];

      mockProductoService.findById = jest
        .fn()
        .mockRejectedValue(new Error('Not found'));

      await expect(
        service.crearDetalleCompra(mockOrdenCompra as OrdenCompra, comprasDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('obtenerDetallesConItems', () => {
    it('debería retornar detalle compra con ítems exitosamente', async () => {
      const mockDetalles = [
        {
          ...mockDetalleCompra,
          orden: { id: 1 },
          encargado: mockEmployee,
          proveedor: mockProveedor,
        },
      ];

      mockRepositoryRead.find = jest.fn().mockResolvedValue(mockDetalles);
      mockProductoService.findById = jest.fn().mockResolvedValue(mockProducto);

      const result = await service.obtenerDetallesConItems(1);

      expect(result).toEqual([
        {
          id: 1,
          orden: 1,
          item_id: 1,
          item_tipo: tipoCompra.PRODUCTO,
          nombre_item: 'Producto Test',
          unidad: tipoUnidadCompra.UNIDAD,
          cantidad: 10,
          costo_unidad: 50,
          costo_total: 500,
          encargado: 'Juan Perez',
          proveedor: 'Proveedor Test',
          estado: estadoDetalleCompra.NO_ASIGNADA,
        },
      ]);
      expect(mockRepositoryRead.find).toHaveBeenCalledWith({
        where: { orden: { id: 1 } },
        relations: ['proveedor', 'encargado', 'orden'],
      });
    });

    it('debería manejar ítems de servicio correctamente', async () => {
      const mockDetalles = [
        {
          ...mockDetalleCompra,
          item_tipo: tipoCompra.SERVICIO,
          orden: { id: 1 },
        },
      ];

      mockRepositoryRead.find = jest.fn().mockResolvedValue(mockDetalles);
      mockServicioExternoService.findById = jest
        .fn()
        .mockResolvedValue(mockServicioExterno);

      const result = await service.obtenerDetallesConItems(1);

      expect(result[0].nombre_item).toBe('Servicio Test');
      expect(mockServicioExternoService.findById).toHaveBeenCalledWith(1);
    });
  });

  describe('eliminarDetalleCompra', () => {
    it('debería eliminar detalle compra exitosamente', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue({
        ...mockDetalleCompra,
        orden: { id: 1 },
      });
      mockRepositoryWrite.remove = jest.fn().mockResolvedValue(undefined);
      mockOrdenCompraService.actualizareliminacionContadoresOrden = jest
        .fn()
        .mockResolvedValue(undefined);

      const result = await service.eliminarDetalleCompra(1);

      expect(result).toEqual({
        message: 'Detalle de compra con ID 1 eliminado exitosamente',
      });
      expect(mockRepositoryWrite.remove).toHaveBeenCalled();
      expect(
        mockOrdenCompraService.actualizareliminacionContadoresOrden,
      ).toHaveBeenCalledWith(1, tipoCompra.PRODUCTO);
    });

    it('debería lanzar NotFoundException cuando detalle no existe', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.eliminarDetalleCompra(999)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('AsignarEncargadoDetalleCompra', () => {
    it('debería asignar encargado exitosamente', async () => {
      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(mockDetalleCompra);
      mockEmployeeService.BuscarPorUser = jest
        .fn()
        .mockResolvedValue(mockEmployee);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.AsignarEncargadoDetalleCompra(1, 1);

      expect(result).toEqual({
        message:
          'Encargado con ID 1 asignado al detalle de compra con ID 1 exitosamente',
      });
      expect(mockEmployeeService.BuscarPorUser).toHaveBeenCalledWith(1);
      expect(mockRepositoryWrite.update).toHaveBeenCalled();
    });

    it('debería lanzar NotFoundException cuando detalle no existe', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);

      await expect(
        service.AsignarEncargadoDetalleCompra(999, 1),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('desasignarDetalleCompra', () => {
    it('debería desasignar detalle compra exitosamente', async () => {
      const detalleAsignado = {
        ...mockDetalleCompra,
        estado: estadoDetalleCompra.ASIGNADA,
        encargado: mockEmployee,
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(detalleAsignado);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.desasignarDetalleCompra(1);

      expect(result).toEqual({
        message: 'Detalle de compra con ID 1 desasignado exitosamente',
      });
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, {
        encargado: null as any,
        estado: estadoDetalleCompra.NO_ASIGNADA,
      });
    });

    it('debería lanzar NotFoundException cuando detalle no está asignado', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.desasignarDetalleCompra(1)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('procesarDetalleCompra', () => {
    it('debería procesar detalle compra para producto exitosamente', async () => {
      const procesarDto: ProcesarDetalleCompraDto = {
        costo_unidad: 60,
        costo_total: 600,
        proveedorId: 1,
      };

      const detalleAsignado = {
        ...mockDetalleCompra,
        estado: estadoDetalleCompra.ASIGNADA,
        item_tipo: tipoCompra.PRODUCTO,
        orden: { id: 1 },
      };

      mockRepositoryWrite.manager = {
        transaction: jest
          .fn()
          .mockImplementation((callback: (manager: any) => Promise<any>) => {
            const manager = {
              findOne: jest.fn().mockResolvedValue(detalleAsignado),
              update: jest.fn().mockResolvedValue({ affected: 1 }),
            };
            return callback(manager);
          }),
      } as any;

      mockRepositoryRead.find = jest.fn().mockResolvedValue([detalleAsignado]);
      mockProveedorService.buscarporid = jest
        .fn()
        .mockResolvedValue(mockProveedor);
      mockProductoService.agregarStock = jest.fn().mockResolvedValue(undefined);

      const result = await service.procesarDetalleCompra(1, procesarDto);

      expect(result).toEqual({
        message: 'Detalle de compra con ID 1 procesado exitosamente',
      });
      expect(mockProductoService.agregarStock).toHaveBeenCalledWith(
        1,
        tipoPresentacion.UNIDAD,
        10,
        expect.any(Object),
      );
    });

    it('debería lanzar NotFoundException cuando detalle no existe', async () => {
      const procesarDto: ProcesarDetalleCompraDto = {
        costo_unidad: 60,
        costo_total: 600,
      };

      mockRepositoryWrite.manager = {
        transaction: jest
          .fn()
          .mockImplementation((callback: (manager: any) => Promise<any>) => {
            const manager = {
              findOne: jest.fn().mockResolvedValue(null),
            };
            return callback(manager);
          }),
      } as any;

      await expect(
        service.procesarDetalleCompra(1, procesarDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('actualizarDetalle', () => {
    it('debería actualizar detalle exitosamente', async () => {
      const updateDto: Partial<AgregarDetalleAOrdenDto> = {
        cantidad: 15,
        unidad: tipoUnidadCompra.CAJA,
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(mockDetalleCompra);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.actualizarDetalle(1, updateDto);

      expect(result).toEqual({
        message: 'Detalle de compra con ID 1 actualizado exitosamente',
      });
      expect(mockRepositoryWrite.update).toHaveBeenCalled();
    });

    it('debería lanzar NotFoundException cuando detalle no existe', async () => {
      const updateDto: Partial<AgregarDetalleAOrdenDto> = {
        cantidad: 15,
      };

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.actualizarDetalle(999, updateDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('cancelarDetalle', () => {
    it('debería cancelar detalle y reducir stock para producto completado', async () => {
      const detalleCompletado = {
        ...mockDetalleCompra,
        estado: estadoDetalleCompra.COMPLETADA,
        item_tipo: tipoCompra.PRODUCTO,
        unidad: tipoUnidadCompra.UNIDAD,
        cantidad: 10,
      };

      mockRepositoryWrite.manager = {
        transaction: jest
          .fn()
          .mockImplementation((callback: (manager: any) => Promise<any>) => {
            const manager = {
              findOne: jest.fn().mockResolvedValue(detalleCompletado),
              update: jest.fn().mockResolvedValue({ affected: 1 }),
            };
            return callback(manager);
          }),
      } as any;

      mockProductoService.reducirStock = jest.fn().mockResolvedValue(undefined);

      const result = await service.cancelarDetalle(1);

      expect(result).toEqual({
        message: 'Detalle de compra con ID 1 cancelado exitosamente',
      });
      expect(mockProductoService.reducirStock).toHaveBeenCalledWith(
        1,
        tipoPresentacion.UNIDAD,
        10,
        expect.any(Object),
      );
    });

    it('debería cancelar detalle sin afectar stock para estado no completado', async () => {
      const detalleNoCompletado = {
        ...mockDetalleCompra,
        estado: estadoDetalleCompra.ASIGNADA,
        item_tipo: tipoCompra.PRODUCTO,
      };

      mockRepositoryWrite.manager = {
        transaction: jest
          .fn()
          .mockImplementation((callback: (manager: any) => Promise<any>) => {
            const manager = {
              findOne: jest.fn().mockResolvedValue(detalleNoCompletado),
              update: jest.fn().mockResolvedValue({ affected: 1 }),
            };
            return callback(manager);
          }),
      } as any;

      mockProductoService.reducirStock = jest.fn();

      const result = await service.cancelarDetalle(1);

      expect(result).toEqual({
        message: 'Detalle de compra con ID 1 cancelado exitosamente',
      });
      expect(mockProductoService.reducirStock).not.toHaveBeenCalled();
    });
  });
});
