/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProveedorService } from './proveedor.service';
import { Proveedor } from './entity/proveedor.entity';
import { RedisService } from '@/cache/redis.service';
import { ReniecService } from '@/reniec/reniec.service';
import { MockRepository } from '@/test-helpers/mock-repository';
import { estadoProveedor } from '@/common/enums/estados.enum';
import { tipoDocumento, tipoEntidad } from '@/common/enums/tipos.enum';
import { RegistraProvedorDto } from './dto/request.proveedor.dto';

describe('ProveedorService', () => {
  let service: ProveedorService;
  let mockRepositoryRead: MockRepository<Proveedor>;
  let mockRepositoryWrite: MockRepository<Proveedor>;
  let mockRedisService: jest.Mocked<RedisService>;
  let mockReniecService: jest.Mocked<ReniecService>;

  const mockProveedor = {
    id: 1,
    nombre: 'Proveedor Test',
    telefono: '987654321',
    docIdentidad: '12345678',
    tipoDoc: tipoDocumento.DNI,
    direccion: 'Calle Test 123',
    correo: 'test@proveedor.com',
    estado: estadoProveedor.PRUEBA,
    fechaCreacion: new Date('2023-01-15'),
    description: 'Proveedor de materiales',
    tipoProveedor: tipoEntidad.NATURAL,
    especialidad: 'Materiales',
    ventas: [],
  };

  beforeEach(async () => {
    mockRepositoryRead = new MockRepository();
    mockRepositoryWrite = new MockRepository();

    // Configurar mocks básicos para evitar errores de spy
    mockRepositoryWrite.save = jest.fn();
    mockRepositoryWrite.update = jest.fn();
    mockRepositoryWrite.findOneBy = jest.fn();
    mockRepositoryWrite.create = jest.fn();

    mockRedisService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    } as any;
    mockReniecService = {
      consultarDni: jest.fn(),
      consultarRuc: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProveedorService,
        {
          provide: getRepositoryToken(Proveedor, 'read'),
          useValue: mockRepositoryRead,
        },
        {
          provide: getRepositoryToken(Proveedor, 'write'),
          useValue: mockRepositoryWrite,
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

    service = module.get<ProveedorService>(ProveedorService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('debería retornar todos los proveedores con información completa', async () => {
      const proveedoresConVentas = [
        { ...mockProveedor, ventas: [{ id: 1 }, { id: 2 }] },
        {
          id: 2,
          nombre: 'Proveedor 2',
          telefono: '987654322',
          docIdentidad: '12345679',
          tipoDoc: tipoDocumento.RUC,
          direccion: 'Calle Test 456',
          correo: 'test2@proveedor.com',
          estado: estadoProveedor.INACTIVO,
          fechaCreacion: new Date('2023-02-15'),
          description: 'Proveedor de servicios',
          tipoProveedor: tipoEntidad.JURIDICO,
          especialidad: 'Servicios',
          ventas: [{ id: 3 }],
        },
      ];

      mockRepositoryRead.find = jest
        .fn()
        .mockResolvedValue(proveedoresConVentas);

      const resultado = await service.findAll();

      expect(resultado).toHaveLength(2);
      expect(resultado[0]).toEqual({
        id: 1,
        nombre: 'Proveedor Test',
        telefono: '987654321',
        docIdentidad: '12345678',
        tipoDoc: tipoDocumento.DNI,
        direccion: 'Calle Test 123',
        correo: 'test@proveedor.com',
        estado: estadoProveedor.PRUEBA,
        fechaCreacion: new Date('2023-01-15'),
        description: 'Proveedor de materiales',
        tipoProveedor: tipoEntidad.NATURAL,
        especialidad: 'Materiales',
        totalVentas: 2,
      });
      expect(resultado[1].totalVentas).toBe(1);
      expect(mockRepositoryRead.find).toHaveBeenCalledWith({
        relations: ['ventas'],
      });
    });

    it('debería manejar proveedores sin ventas', async () => {
      const proveedoresSinVentas = [
        { ...mockProveedor, ventas: [] },
        { ...mockProveedor, id: 2, ventas: null },
      ];

      mockRepositoryRead.find = jest
        .fn()
        .mockResolvedValue(proveedoresSinVentas);

      const resultado = await service.findAll();

      expect(resultado).toHaveLength(2);
      expect(resultado[0].totalVentas).toBe(0);
      expect(resultado[1].totalVentas).toBe(0);
    });

    it('debería retornar array vacío cuando no hay proveedores', async () => {
      mockRepositoryRead.find = jest.fn().mockResolvedValue([]);

      const resultado = await service.findAll();

      expect(resultado).toEqual([]);
      expect(mockRepositoryRead.find).toHaveBeenCalledWith({
        relations: ['ventas'],
      });
    });
  });

  describe('findByDocumento', () => {
    it('debería retornar proveedor cuando existe por documento', async () => {
      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue({ ...mockProveedor, ventas: [{ id: 1 }] });

      const resultado = await service.findByDocumento('12345678');

      expect(resultado).toEqual({
        id: 1,
        nombre: 'Proveedor Test',
        telefono: '987654321',
        docIdentidad: '12345678',
        tipoDoc: tipoDocumento.DNI,
        direccion: 'Calle Test 123',
        correo: 'test@proveedor.com',
        estado: estadoProveedor.PRUEBA,
        fechaCreacion: new Date('2023-01-15'),
        description: 'Proveedor de materiales',
        tipoProveedor: tipoEntidad.NATURAL,
        especialidad: 'Materiales',
        totalVentas: 1,
      });
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { docIdentidad: '12345678' },
        relations: ['ventas'],
      });
    });

    it('debería lanzar error cuando proveedor no existe', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.findByDocumento('99999999')).rejects.toThrow(
        'Proveedor no encontrado',
      );
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { docIdentidad: '99999999' },
        relations: ['ventas'],
      });
    });

    it('debería manejar proveedor sin ventas', async () => {
      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue({ ...mockProveedor, ventas: null });

      const resultado = await service.findByDocumento('12345678');

      expect(resultado.totalVentas).toBe(0);
    });
  });

  describe('findById', () => {
    it('debería retornar proveedor cuando existe por ID', async () => {
      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue({ ...mockProveedor, ventas: [] });

      const resultado = await service.findById(1);

      expect(resultado).toEqual({
        id: 1,
        nombre: 'Proveedor Test',
        telefono: '987654321',
        docIdentidad: '12345678',
        tipoDoc: tipoDocumento.DNI,
        direccion: 'Calle Test 123',
        correo: 'test@proveedor.com',
        estado: estadoProveedor.PRUEBA,
        fechaCreacion: new Date('2023-01-15'),
        description: 'Proveedor de materiales',
        tipoProveedor: tipoEntidad.NATURAL,
        especialidad: 'Materiales',
        totalVentas: 0,
      });
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['ventas'],
      });
    });

    it('debería lanzar error cuando proveedor no existe por ID', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.findById(999)).rejects.toThrow(
        'Proveedor no encontrado',
      );
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
        relations: ['ventas'],
      });
    });
  });

  describe('buscarporid', () => {
    it('debería retornar entidad proveedor cuando existe', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockProveedor);

      const resultado = await service.buscarporid(1);

      expect(resultado).toEqual(mockProveedor);
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('debería lanzar error cuando proveedor no existe', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.buscarporid(999)).rejects.toThrow(
        'Proveedor no encontrado',
      );
    });
  });

  describe('create', () => {
    const createDto: RegistraProvedorDto = {
      nombre: 'Nuevo Proveedor',
      telefono: '987654321',
      docIdentidad: '87654321',
      tipoDoc: tipoDocumento.DNI,
      direccion: 'Nueva Dirección',
      correo: 'nuevo@proveedor.com',
      description: 'Nuevo proveedor de test',
      tipoProveedor: tipoEntidad.NATURAL,
      estado: estadoProveedor.RECOMENDADO,
      especialidad: 'Test',
    };

    it('debería crear proveedor exitosamente con DNI', async () => {
      mockRepositoryWrite.create = jest.fn().mockReturnValue(createDto);
      mockRepositoryWrite.findOneBy = jest.fn().mockResolvedValue(null);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({});
      mockReniecService.consultarDni.mockResolvedValue({} as any);

      const resultado = await service.create(createDto);

      expect(resultado).toEqual({ mensaje: 'Proveedor creado exitosamente' });
      expect(mockRepositoryWrite.findOneBy).toHaveBeenCalledWith({
        docIdentidad: '87654321',
      });
      expect(mockReniecService.consultarDni).toHaveBeenCalledWith('87654321');
      expect(mockRepositoryWrite.save).toHaveBeenCalled();
    });

    it('debería crear proveedor exitosamente con RUC', async () => {
      const createDtoRuc = { ...createDto, tipoDoc: tipoDocumento.RUC };

      mockRepositoryWrite.create = jest.fn().mockReturnValue(createDtoRuc);
      mockRepositoryWrite.findOneBy = jest.fn().mockResolvedValue(null);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({});
      mockReniecService.consultarRuc.mockResolvedValue({} as any);

      const resultado = await service.create(createDtoRuc);

      expect(resultado).toEqual({ mensaje: 'Proveedor creado exitosamente' });
      expect(mockReniecService.consultarRuc).toHaveBeenCalledWith('87654321');
      expect(mockRepositoryWrite.save).toHaveBeenCalled();
    });

    it('debería lanzar error cuando ya existe proveedor con mismo documento', async () => {
      mockRepositoryWrite.create = jest.fn().mockReturnValue(createDto);
      mockRepositoryWrite.findOneBy = jest
        .fn()
        .mockResolvedValue(mockProveedor);

      await expect(service.create(createDto)).rejects.toThrow(
        'Ya existe un proveedor con ese documento de identidad',
      );
      expect(mockReniecService.consultarDni).not.toHaveBeenCalled();
      expect(mockRepositoryWrite.save).not.toHaveBeenCalled();
    });

    it('debería manejar errores de validación RENIEC para DNI', async () => {
      mockRepositoryWrite.create = jest.fn().mockReturnValue(createDto);
      mockRepositoryWrite.findOneBy = jest.fn().mockResolvedValue(null);
      mockReniecService.consultarDni.mockRejectedValue(
        new Error('DNI no válido'),
      );

      await expect(service.create(createDto)).rejects.toThrow('DNI no válido');
      expect(mockRepositoryWrite.save).not.toHaveBeenCalled();
    });

    it('debería manejar errores de validación RENIEC para RUC', async () => {
      const createDtoRuc = { ...createDto, tipoDoc: tipoDocumento.RUC };

      mockRepositoryWrite.create = jest.fn().mockReturnValue(createDtoRuc);
      mockRepositoryWrite.findOneBy = jest.fn().mockResolvedValue(null);
      mockReniecService.consultarRuc.mockRejectedValue(
        new Error('RUC no válido'),
      );

      await expect(service.create(createDtoRuc)).rejects.toThrow(
        'RUC no válido',
      );
      expect(mockRepositoryWrite.save).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    const updateDto = {
      nombre: 'Proveedor Actualizado',
      telefono: '999888777',
      direccion: 'Nueva dirección actualizada',
    };

    it('debería actualizar proveedor exitosamente', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockProveedor);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const resultado = await service.update(1, updateDto);

      expect(resultado).toEqual({
        mensaje: 'Proveedor actualizado exitosamente',
      });
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, updateDto);
    });

    it('debería lanzar error cuando proveedor no existe para actualizar', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.update(999, updateDto)).rejects.toThrow(
        'Proveedor no encontrado',
      );
      expect(mockRepositoryWrite.update).not.toHaveBeenCalled();
    });

    it('debería validar DNI cuando se actualiza documento DNI diferente', async () => {
      const updateDtoConDni = {
        ...updateDto,
        tipoDoc: tipoDocumento.DNI,
        docIdentidad: '98765432',
      };

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockProveedor);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });
      mockReniecService.consultarDni.mockResolvedValue({} as any);

      const resultado = await service.update(1, updateDtoConDni);

      expect(resultado).toEqual({
        mensaje: 'Proveedor actualizado exitosamente',
      });
      expect(mockReniecService.consultarDni).toHaveBeenCalledWith('98765432');
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(
        1,
        updateDtoConDni,
      );
    });

    it('debería validar RUC cuando se actualiza documento RUC diferente', async () => {
      const updateDtoConRuc = {
        ...updateDto,
        tipoDoc: tipoDocumento.RUC,
        docIdentidad: '20123456789',
      };

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockProveedor);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });
      mockReniecService.consultarRuc.mockResolvedValue({} as any);

      const resultado = await service.update(1, updateDtoConRuc);

      expect(resultado).toEqual({
        mensaje: 'Proveedor actualizado exitosamente',
      });
      expect(mockReniecService.consultarRuc).toHaveBeenCalledWith(
        '20123456789',
      );
    });

    it('debería lanzar error cuando falta documento para validación DNI', async () => {
      const updateDtoSinDoc = {
        ...updateDto,
        tipoDoc: tipoDocumento.DNI,
        docIdentidad: undefined,
      };

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockProveedor);

      await expect(service.update(1, updateDtoSinDoc)).rejects.toThrow(
        'El documento de identidad es requerido para consultar DNI',
      );
      expect(mockReniecService.consultarDni).not.toHaveBeenCalled();
    });

    it('debería lanzar error cuando falta documento para validación RUC', async () => {
      const updateDtoSinDoc = {
        ...updateDto,
        tipoDoc: tipoDocumento.RUC,
        docIdentidad: undefined,
      };

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockProveedor);

      await expect(service.update(1, updateDtoSinDoc)).rejects.toThrow(
        'El documento de identidad es requerido para consultar RUC',
      );
      expect(mockReniecService.consultarRuc).not.toHaveBeenCalled();
    });

    it('debería lanzar error cuando no se pudo actualizar', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockProveedor);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 0 });

      await expect(service.update(1, updateDto)).rejects.toThrow(
        'No se pudo actualizar el proveedor',
      );
    });

    it('no debería validar cuando el documento es el mismo', async () => {
      const updateDtoMismoDoc = {
        ...updateDto,
        tipoDoc: tipoDocumento.DNI,
        docIdentidad: '12345678', // mismo documento que mockProveedor
      };

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockProveedor);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const resultado = await service.update(1, updateDtoMismoDoc);

      expect(resultado).toEqual({
        mensaje: 'Proveedor actualizado exitosamente',
      });
      expect(mockReniecService.consultarDni).not.toHaveBeenCalled();
      expect(mockReniecService.consultarRuc).not.toHaveBeenCalled();
    });
  });

  describe('updateEstado', () => {
    it('debería actualizar estado exitosamente', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockProveedor);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({});

      const resultado = await service.updateEstado(
        1,
        estadoProveedor.NO_RECOMENDADO,
      );

      expect(resultado).toEqual({
        mensaje: 'Estado del proveedor actualizado exitosamente',
      });
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, {
        estado: estadoProveedor.NO_RECOMENDADO,
      });
    });

    it('debería lanzar error cuando proveedor no existe para actualizar estado', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(
        service.updateEstado(999, estadoProveedor.RECOMENDADO),
      ).rejects.toThrow('Proveedor no encontrado');
      expect(mockRepositoryWrite.update).not.toHaveBeenCalled();
    });

    it('debería manejar diferentes estados válidos', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockProveedor);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({});

      const estados = [
        estadoProveedor.RECOMENDADO,
        estadoProveedor.INACTIVO,
        estadoProveedor.PRUEBA,
      ];

      for (const estado of estados) {
        await service.updateEstado(1, estado);
        expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, { estado });
      }
    });
  });
});
