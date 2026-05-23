/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { VentaService } from './venta.service';
import { Venta } from './entity/venta.entity';
import { RedisService } from '@/cache/redis.service';
import { ClienteService } from '../cliente/cliente.service';
import { DetalleVentaService } from '../detalle-venta/detalle-venta.service';
import { EmployeeService } from '../employee/employee.service';
import { MockRepository } from '@/test-helpers/mock-repository';
import {
  tipoComprobante,
  tipoVenta,
  tipoUnidadCompra,
} from '@/common/enums/tipos.enum';
import {
  estadoComprobante,
  estadoVenta,
  StatusUser,
} from '@/common/enums/estados.enum';
import { RegistrarVentaDto } from './dto/peticones.venta.dto';
import { RoleUser } from '@/common/enums/roles.enum';

describe('VentaService', () => {
  let service: VentaService;
  let mockRepositoryRead: MockRepository<Venta>;
  let mockRepositoryWrite: MockRepository<Venta>;
  let mockRedisService: jest.Mocked<RedisService>;
  let mockClienteService: jest.Mocked<ClienteService>;
  let mockDetalleVentaService: jest.Mocked<DetalleVentaService>;
  let mockEmployeeService: jest.Mocked<EmployeeService>;
  let mockEntityManager: any;

  const mockVenta = {
    id: 1,
    numero: 1,
    fechaRegistro: new Date('2023-01-15'),
    serie: 'B001',
    productos: 2,
    servicios: 1,
    subTotal: 100.0,
    descuentotal: 10.0,
    igvTotal: 18.0,
    tasaIgv: 0.18,
    precioTotal: 108.0,
    estado: estadoVenta.ATENDIDA,
    tipoComprobante: tipoComprobante.BOLETA,
    facturacion: estadoComprobante.NO_EMITIDO,
    urlComprobante: null,
    cliente: {
      id: 1,
      nombre: 'Juan Pérez',
    },
    encargado: {
      id: 1,
      nombre: 'María González',
    },
    detalle: [],
  };

  const mockCliente = {
    id: 1,
    nombre: 'Juan Pérez',
    docIdentidad: '12345678',
    telefono: '987654321',
    tipoDoc: 'dni' as any,
    direccion: 'Av. Principal 123',
    correo: 'juan@email.com',
    estado: 'habilitado' as any,
    fechaCreacion: new Date(),
    fechaRegistro: new Date(),
    tipoCliente: 'natural' as any,
    ventas: [],
    mascotas: [],
  };

  const mockEmployee = {
    id: 1,
    nombre: 'María',
    apellido: 'González',
    telefono: '987654321',
    dni: '87654321',
    sexo: 'femenino' as any,
    cargo: 'veterinario' as any,
    estado: 'activo' as any,
    fechaNacimiento: new Date('1990-01-01'),
    fechaIngreso: new Date('2020-01-01'),
    salario: 3000.0,
    userId: 100,
    user: null,
    usuario: {
      id: 100,
      email: 'maria.gonzalez@clinica.com',
      password: 'hashedpassword',
      role: RoleUser.VETERINARIO,
      fechaCreacion: new Date('2020-01-01'),
      estado: StatusUser.ACTIVE,
      empleadoID: {} as any, // Evitar referencia circular
    },
    ventasRegistradas: [],
    historiales: [],
    compras: [],
    citas: [],
  };

  beforeEach(async () => {
    mockRepositoryRead = new MockRepository();
    mockRepositoryWrite = new MockRepository();

    // Configurar mocks básicos
    mockRepositoryWrite.save = jest.fn();
    mockRepositoryWrite.update = jest.fn();
    mockRepositoryWrite.findOne = jest.fn();
    mockRepositoryWrite.create = jest.fn();
    mockRepositoryWrite.count = jest.fn();
    mockRepositoryRead.find = jest.fn();
    mockRepositoryRead.findOne = jest.fn();

    // Mock del EntityManager para transacciones
    mockEntityManager = {
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      transaction: jest.fn(),
    };
    mockRepositoryWrite.manager = mockEntityManager;

    mockRedisService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    } as any;

    mockClienteService = {
      findByDocIdentidad: jest.fn(),
    } as any;

    mockDetalleVentaService = {
      crearDetalleVenta: jest.fn(),
    } as any;

    mockEmployeeService = {
      BuscarPorUser: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VentaService,
        {
          provide: getRepositoryToken(Venta, 'read'),
          useValue: mockRepositoryRead,
        },
        {
          provide: getRepositoryToken(Venta, 'write'),
          useValue: mockRepositoryWrite,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
        {
          provide: ClienteService,
          useValue: mockClienteService,
        },
        {
          provide: DetalleVentaService,
          useValue: mockDetalleVentaService,
        },
        {
          provide: EmployeeService,
          useValue: mockEmployeeService,
        },
      ],
    }).compile();

    service = module.get<VentaService>(VentaService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('rellenarNumero', () => {
    it('debería generar número 1 para primer comprobante BOLETA', async () => {
      mockRepositoryWrite.count = jest.fn().mockResolvedValue(0);

      const numero = await service.rellenarNumero(tipoComprobante.BOLETA);

      expect(numero).toBe(1);
      expect(mockRepositoryWrite.count).toHaveBeenCalledWith({
        where: { tipoComprobante: tipoComprobante.BOLETA },
      });
    });

    it('debería generar número 1 para primer comprobante FACTURA', async () => {
      mockRepositoryWrite.count = jest.fn().mockResolvedValue(0);

      const numero = await service.rellenarNumero(tipoComprobante.FACTURA);

      expect(numero).toBe(1);
      expect(mockRepositoryWrite.count).toHaveBeenCalledWith({
        where: { tipoComprobante: tipoComprobante.FACTURA },
      });
    });

    it('debería generar siguiente número basado en comprobantes existentes', async () => {
      mockRepositoryWrite.count = jest.fn().mockResolvedValue(5);

      const numero = await service.rellenarNumero(tipoComprobante.BOLETA);

      expect(numero).toBe(6);
      expect(mockRepositoryWrite.count).toHaveBeenCalledWith({
        where: { tipoComprobante: tipoComprobante.BOLETA },
      });
    });

    it('debería manejar números grandes correctamente', async () => {
      mockRepositoryWrite.count = jest.fn().mockResolvedValue(999);

      const numero = await service.rellenarNumero(tipoComprobante.FACTURA);

      expect(numero).toBe(1000);
    });

    it('debería generar números independientes para BOLETA y FACTURA', async () => {
      // Para BOLETA
      mockRepositoryWrite.count = jest.fn().mockResolvedValue(10);
      const numeroBoleta = await service.rellenarNumero(tipoComprobante.BOLETA);

      // Para FACTURA
      mockRepositoryWrite.count = jest.fn().mockResolvedValue(3);
      const numeroFactura = await service.rellenarNumero(
        tipoComprobante.FACTURA,
      );

      expect(numeroBoleta).toBe(11);
      expect(numeroFactura).toBe(4);
    });
  });

  describe('registrarVenta', () => {
    const registrarVentaDto: RegistrarVentaDto = {
      serie: 'B001',
      numero: 1,
      tipoComprobante: tipoComprobante.BOLETA,
      cliente: '12345678',
      detalles: [
        {
          item_id: 1,
          item_tipo: tipoVenta.PRODUCTO,
          cantidad: 2,
          unidad: tipoUnidadCompra.UNIDAD,
          precio_unidad: 50.0,
          descuento_porcentaje: 10.0,
          descuento_monto: 5.0,
          subtotal_linea: 95.0,
          igv_linea: 17.1,
        },
      ],
    };

    it('debería registrar venta exitosamente', async () => {
      // Setup mocks
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);
      mockEmployeeService.BuscarPorUser.mockResolvedValue(mockEmployee);
      mockClienteService.findByDocIdentidad.mockResolvedValue(mockCliente);

      const mockResultadoDetalles = {
        objDetalles: {
          subtotal: 95.0,
          descuentoTotal: 5.0,
          igvtotal: 17.1,
          productos: 1,
          servicios: 0,
        },
        detalles: [],
      };

      mockDetalleVentaService.crearDetalleVenta.mockResolvedValue(
        mockResultadoDetalles,
      );

      // Mock transaction
      mockEntityManager.transaction = jest
        .fn()
        .mockImplementation(async (callback) => {
          mockEntityManager.create.mockReturnValue({
            ...registrarVentaDto,
            id: 1,
            fechaRegistro: new Date(),
          });
          mockEntityManager.save.mockResolvedValue({ id: 1 });
          mockEntityManager.update.mockResolvedValue({});

          return await callback(mockEntityManager);
        });

      const resultado = await service.registrarVenta(registrarVentaDto, 100);

      expect(resultado).toEqual({ mensaje: 'Venta registrada exitosamente' });
      expect(mockRepositoryWrite.findOne).toHaveBeenCalledWith({
        where: {
          serie: 'B001',
          numero: 1,
          tipoComprobante: tipoComprobante.BOLETA,
        },
      });
      expect(mockEmployeeService.BuscarPorUser).toHaveBeenCalledWith(100);
      expect(mockClienteService.findByDocIdentidad).toHaveBeenCalledWith(
        '12345678',
      );
    });

    it('debería lanzar error cuando venta ya existe', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(mockVenta);

      await expect(
        service.registrarVenta(registrarVentaDto, 100),
      ).rejects.toThrow('La venta B001-1 de tipo Boleta ya existe.');
      expect(mockEmployeeService.BuscarPorUser).not.toHaveBeenCalled();
      expect(mockClienteService.findByDocIdentidad).not.toHaveBeenCalled();
    });

    it('debería lanzar error cuando empleado no existe', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);
      mockEmployeeService.BuscarPorUser.mockRejectedValue(
        new Error('Empleado no encontrado'),
      );

      await expect(
        service.registrarVenta(registrarVentaDto, 999),
      ).rejects.toThrow('Empleado no encontrado');
      expect(mockClienteService.findByDocIdentidad).not.toHaveBeenCalled();
    });

    it('debería lanzar error cuando cliente no existe', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);
      mockEmployeeService.BuscarPorUser.mockResolvedValue(mockEmployee);
      mockClienteService.findByDocIdentidad.mockRejectedValue(
        new Error('Cliente no encontrado'),
      );

      await expect(
        service.registrarVenta(registrarVentaDto, 100),
      ).rejects.toThrow('Cliente no encontrado');
    });

    it('debería manejar errores en transacción', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);
      mockEmployeeService.BuscarPorUser.mockResolvedValue(mockEmployee);
      mockClienteService.findByDocIdentidad.mockResolvedValue(mockCliente);

      mockEntityManager.transaction = jest
        .fn()
        .mockImplementation(async (callback) => {
          mockEntityManager.create.mockImplementation(() => {
            throw new Error('Error en base de datos');
          });
          return await callback(mockEntityManager);
        });

      await expect(
        service.registrarVenta(registrarVentaDto, 100),
      ).rejects.toThrow('Error al registrar la venta: Error en base de datos');
    });

    it('debería crear venta con estado ATENDIDA por defecto', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);
      mockEmployeeService.BuscarPorUser.mockResolvedValue(mockEmployee);
      mockClienteService.findByDocIdentidad.mockResolvedValue(mockCliente);

      const mockResultadoDetalles = {
        objDetalles: {
          subtotal: 95.0,
          descuentoTotal: 5.0,
          igvtotal: 17.1,
          productos: 1,
          servicios: 0,
        },
        detalles: [],
      };

      mockDetalleVentaService.crearDetalleVenta.mockResolvedValue(
        mockResultadoDetalles,
      );

      mockEntityManager.transaction = jest
        .fn()
        .mockImplementation(async (callback) => {
          mockEntityManager.create.mockReturnValue({
            ...registrarVentaDto,
            id: 1,
            fechaRegistro: new Date(),
          });
          mockEntityManager.save.mockResolvedValue({ id: 1 });
          mockEntityManager.update.mockResolvedValue({});

          return await callback(mockEntityManager);
        });

      await service.registrarVenta(registrarVentaDto, 100);

      expect(mockEntityManager.create).toHaveBeenCalledWith(Venta, {
        ...registrarVentaDto,
        fechaRegistro: expect.any(Date),
        productos: 0,
        servicios: 0,
        estado: estadoVenta.ATENDIDA,
        cliente: { id: 1 },
        encargado: mockEmployee,
      });
    });

    it('debería manejar diferentes tipos de comprobante', async () => {
      const ventaDtos = [
        { ...registrarVentaDto, tipoComprobante: tipoComprobante.BOLETA },
        { ...registrarVentaDto, tipoComprobante: tipoComprobante.FACTURA },
      ];

      for (const ventaDto of ventaDtos) {
        mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);
        mockEmployeeService.BuscarPorUser.mockResolvedValue(mockEmployee);
        mockClienteService.findByDocIdentidad.mockResolvedValue(mockCliente);

        const mockResultadoDetalles = {
          objDetalles: {
            subtotal: 95.0,
            descuentoTotal: 5.0,
            igvtotal: 17.1,
            productos: 1,
            servicios: 0,
          },
          detalles: [],
        };

        mockDetalleVentaService.crearDetalleVenta.mockResolvedValue(
          mockResultadoDetalles,
        );

        mockEntityManager.transaction = jest
          .fn()
          .mockImplementation(async (callback) => {
            mockEntityManager.create.mockReturnValue({
              ...ventaDto,
              id: 1,
              fechaRegistro: new Date(),
            });
            mockEntityManager.save.mockResolvedValue({ id: 1 });
            mockEntityManager.update.mockResolvedValue({});

            return await callback(mockEntityManager);
          });

        const resultado = await service.registrarVenta(ventaDto, 100);

        expect(resultado).toEqual({ mensaje: 'Venta registrada exitosamente' });
        expect(mockEntityManager.create).toHaveBeenCalledWith(
          Venta,
          expect.objectContaining({
            tipoComprobante: ventaDto.tipoComprobante,
          }),
        );
      }
    });
  });

  describe('findAll', () => {
    it('debería retornar todas las ventas con información completa', async () => {
      const ventasConRelaciones = [
        mockVenta,
        {
          id: 2,
          numero: 2,
          fechaRegistro: new Date('2023-02-01'),
          serie: 'F001',
          productos: 1,
          servicios: 2,
          precioTotal: 200.0,
          estado: estadoVenta.PENDIENTE,
          tipoComprobante: tipoComprobante.FACTURA,
          facturacion: estadoComprobante.EMITIDO_PENDIENTE_ENVIO,
          cliente: { id: 2, nombre: 'Ana López' },
          encargado: { id: 2, nombre: 'Carlos Ruiz' },
        },
      ];

      mockRepositoryRead.find = jest
        .fn()
        .mockResolvedValue(ventasConRelaciones);

      const resultado = await service.findAll();

      expect(resultado).toHaveLength(2);
      expect(resultado[0]).toEqual({
        id: 1,
        fechaRegistro: new Date('2023-01-15'),
        serie: 'B001',
        numero: 1,
        tipoComprobante: tipoComprobante.BOLETA,
        facturacion: estadoComprobante.NO_EMITIDO,
        productos: 2,
        servicios: 1,
        precioTotal: 108.0,
        estado: estadoVenta.ATENDIDA,
        clienteNombre: 'Juan Pérez',
        encargadoNombre: 'María González',
      });

      expect(mockRepositoryRead.find).toHaveBeenCalledWith({
        relations: ['cliente', 'encargado'],
        order: { id: 'DESC' },
      });
    });

    it('debería retornar array vacío cuando no hay ventas', async () => {
      mockRepositoryRead.find = jest.fn().mockResolvedValue([]);

      const resultado = await service.findAll();

      expect(resultado).toEqual([]);
      expect(mockRepositoryRead.find).toHaveBeenCalled();
    });

    it('debería ordenar ventas por ID descendente', async () => {
      const ventasOrdenadas = [
        { ...mockVenta, id: 3 },
        { ...mockVenta, id: 2 },
        { ...mockVenta, id: 1 },
      ];

      mockRepositoryRead.find = jest.fn().mockResolvedValue(ventasOrdenadas);

      const resultado = await service.findAll();

      expect(resultado[0].id).toBe(3);
      expect(resultado[1].id).toBe(2);
      expect(resultado[2].id).toBe(1);
    });
  });

  describe('findALLPdf', () => {
    const mockVentaCompleta = {
      ...mockVenta,
      detalle: [
        {
          id: 1,
          item_id: 1,
          item_tipo: 'producto',
          unidad: 'unidad',
          cantidad: 2,
          precio_unidad: 50.0,
          descuento_monto: 5.0,
          subtotal_linea: 95.0,
          igv_linea: 17.1,
          estado: 'activo',
        },
      ],
    };

    it('debería retornar venta con detalles para PDF', async () => {
      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(mockVentaCompleta);

      const resultado = await service.findALLPdf(1);

      expect(resultado).toEqual({
        id: 1,
        fechaRegistro: new Date('2023-01-15'),
        serie: 'B001',
        numero: 1,
        clienteNombre: 'Juan Pérez',
        tipoComprobante: tipoComprobante.BOLETA,
        descuentoTotal: 10.0,
        igvTotal: 18.0,
        precioTotal: 108.0,
        Detalles: [
          {
            id: 1,
            ventaId: 1,
            item_id: 1,
            item_tipo: 'producto',
            unidad: 'unidad',
            cantidad: 2,
            precio_unidad: 50.0,
            descuento_monto: 5.0,
            subtotal_linea: 95.0,
            igv_linea: 17.1,
            estado: 'activo',
            nombreItem: 'fdfdgdgd',
          },
        ],
      });

      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['cliente', 'encargado', 'detalle'],
        order: { id: 'DESC' },
      });
    });

    it('debería lanzar error cuando venta no existe', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.findALLPdf(999)).rejects.toThrow(
        'Venta con ID 999 no encontrada',
      );
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
        relations: ['cliente', 'encargado', 'detalle'],
        order: { id: 'DESC' },
      });
    });

    it('debería manejar venta sin detalles', async () => {
      const ventaSinDetalles = { ...mockVenta, detalle: null };
      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(ventaSinDetalles);

      const resultado = await service.findALLPdf(1);

      expect(resultado.Detalles).toEqual([]);
    });

    it('debería manejar venta con detalles vacíos', async () => {
      const ventaDetallesVacios = { ...mockVenta, detalle: [] };
      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(ventaDetallesVacios);

      const resultado = await service.findALLPdf(1);

      expect(resultado.Detalles).toEqual([]);
    });

    it('debería incluir ventaId en cada detalle', async () => {
      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(mockVentaCompleta);

      const resultado = await service.findALLPdf(1);

      expect(resultado.Detalles[0].ventaId).toBe(1);
      expect(resultado.Detalles[0].nombreItem).toBe('fdfdgdgd');
    });
  });
});
