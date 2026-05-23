/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ServicioService } from './servicio.service';
import { Servicio } from './entity/servicio.entity';
import { RedisService } from '@/cache/redis.service';
import { MockRepository } from '@/test-helpers/mock-repository';
import { estadoServicio } from '@/common/enums/estados.enum';
import { TipoServicio } from '@/common/enums/tipos.enum';
import { registrarServicoDto } from './dto/request.servicio.dto';

describe('ServicioService', () => {
  let service: ServicioService;
  let mockRepositoryRead: MockRepository<Servicio>;
  let mockRepositoryWrite: MockRepository<Servicio>;
  let mockRedisService: jest.Mocked<RedisService>;

  const mockServicio = {
    id: 1,
    codigo: 'S0001',
    nombre: 'Consulta Veterinaria',
    precio: 50.0,
    estado: estadoServicio.ACTIVO,
    tipo: TipoServicio.CLINICO,
    descripcion: 'Consulta general veterinaria',
    fechaCreacion: new Date('2023-01-15'),
  };

  beforeEach(async () => {
    mockRepositoryRead = new MockRepository();
    mockRepositoryWrite = new MockRepository();

    // Configurar mocks básicos para evitar errores de spy
    mockRepositoryWrite.save = jest.fn();
    mockRepositoryWrite.update = jest.fn();
    mockRepositoryWrite.findOne = jest.fn();
    mockRepositoryWrite.create = jest.fn();
    mockRepositoryRead.find = jest.fn();
    mockRepositoryRead.findOne = jest.fn();

    mockRedisService = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ServicioService,
        {
          provide: getRepositoryToken(Servicio, 'read'),
          useValue: mockRepositoryRead,
        },
        {
          provide: getRepositoryToken(Servicio, 'write'),
          useValue: mockRepositoryWrite,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
      ],
    }).compile();

    service = module.get<ServicioService>(ServicioService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('debería retornar todos los servicios', async () => {
      const servicios = [
        mockServicio,
        {
          id: 2,
          codigo: 'S0002',
          nombre: 'Baño y Corte',
          precio: 30.0,
          estado: estadoServicio.ACTIVO,
          tipo: TipoServicio.ESTETICO,
          descripcion: 'Servicio de baño y corte de pelo',
          fechaCreacion: new Date('2023-02-01'),
        },
      ];

      mockRepositoryRead.find = jest.fn().mockResolvedValue(servicios);

      const resultado = await service.findAll();

      expect(resultado).toEqual(servicios);
      expect(resultado).toHaveLength(2);
      expect(mockRepositoryRead.find).toHaveBeenCalled();
    });

    it('debería retornar array vacío cuando no hay servicios', async () => {
      mockRepositoryRead.find = jest.fn().mockResolvedValue([]);

      const resultado = await service.findAll();

      expect(resultado).toEqual([]);
      expect(mockRepositoryRead.find).toHaveBeenCalled();
    });

    it('debería manejar servicios con diferentes tipos', async () => {
      const serviciosVariados = [
        { ...mockServicio, tipo: TipoServicio.CLINICO },
        {
          ...mockServicio,
          id: 2,
          codigo: 'S0002',
          nombre: 'Alquiler Jaula',
          tipo: TipoServicio.ALQUILER,
        },
        {
          ...mockServicio,
          id: 3,
          codigo: 'S0003',
          nombre: 'Peluquería',
          tipo: TipoServicio.ESTETICO,
        },
      ];

      mockRepositoryRead.find = jest.fn().mockResolvedValue(serviciosVariados);

      const resultado = await service.findAll();

      expect(resultado).toHaveLength(3);
      expect(resultado[0].tipo).toBe(TipoServicio.CLINICO);
      expect(resultado[1].tipo).toBe(TipoServicio.ALQUILER);
      expect(resultado[2].tipo).toBe(TipoServicio.ESTETICO);
    });
  });

  describe('findById', () => {
    it('debería retornar servicio cuando existe', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockServicio);

      const resultado = await service.findById(1);

      expect(resultado).toEqual(mockServicio);
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('debería lanzar error cuando servicio no existe', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.findById(999)).rejects.toThrow(
        'Servicio no encontrado',
      );
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
      });
    });

    it('debería manejar IDs grandes para búsqueda', async () => {
      const servicioConIdGrande = { ...mockServicio, id: 9999 };

      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(servicioConIdGrande);

      const resultado = await service.findById(9999);

      expect(resultado).toEqual(servicioConIdGrande);
      expect(resultado.id).toBe(9999);
    });
  });

  describe('createServicio', () => {
    const createDto: Partial<registrarServicoDto> = {
      nombre: 'Nuevo Servicio',
      precio: 45.0,
      estado: estadoServicio.ACTIVO,
      tipo: TipoServicio.CLINICO,
      descripcion: 'Descripción del nuevo servicio',
    };

    it('debería crear servicio exitosamente', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);
      mockRepositoryRead.find = jest.fn().mockResolvedValue([mockServicio]);
      mockRepositoryWrite.create = jest.fn().mockReturnValue({
        ...createDto,
        id: 2,
        codigo: 'S0002',
        fechaCreacion: new Date(),
      });
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({});

      const resultado = await service.createServicio(createDto);

      expect(resultado).toEqual({ mensaje: 'Servicio creado exitosamente' });
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { nombre: createDto.nombre },
      });
      expect(mockRepositoryWrite.create).toHaveBeenCalledWith({
        ...createDto,
        fechaCreacion: expect.any(Date),
        codigo: 'S0002',
      });
      expect(mockRepositoryWrite.save).toHaveBeenCalled();
    });

    it('debería lanzar error cuando ya existe servicio con mismo nombre', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockServicio);

      await expect(service.createServicio(createDto)).rejects.toThrow(
        'El servicio con este nombre ya existe',
      );
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { nombre: createDto.nombre },
      });
      expect(mockRepositoryWrite.create).not.toHaveBeenCalled();
      expect(mockRepositoryWrite.save).not.toHaveBeenCalled();
    });

    it('debería generar código automáticamente para primer servicio', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);
      mockRepositoryRead.find = jest.fn().mockResolvedValue([]);
      mockRepositoryWrite.create = jest.fn().mockReturnValue({
        ...createDto,
        id: 1,
        codigo: 'S0001',
        fechaCreacion: new Date(),
      });
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({});

      const resultado = await service.createServicio(createDto);

      expect(resultado).toEqual({ mensaje: 'Servicio creado exitosamente' });
      expect(mockRepositoryWrite.create).toHaveBeenCalledWith({
        ...createDto,
        fechaCreacion: expect.any(Date),
        codigo: 'S0001',
      });
    });

    it('debería manejar diferentes tipos de servicio', async () => {
      const tiposServicio = [
        TipoServicio.CLINICO,
        TipoServicio.ESTETICO,
        TipoServicio.ALQUILER,
      ];

      for (const tipo of tiposServicio) {
        const createDtoTipo = {
          ...createDto,
          tipo,
          nombre: `Servicio ${tipo}`,
        };

        mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);
        mockRepositoryRead.find = jest.fn().mockResolvedValue([mockServicio]);
        mockRepositoryWrite.create = jest.fn().mockReturnValue({
          ...createDtoTipo,
          id: 2,
          codigo: 'S0002',
          fechaCreacion: new Date(),
        });
        mockRepositoryWrite.save = jest.fn().mockResolvedValue({});

        const resultado = await service.createServicio(createDtoTipo);

        expect(resultado).toEqual({ mensaje: 'Servicio creado exitosamente' });
        expect(mockRepositoryWrite.create).toHaveBeenCalledWith({
          ...createDtoTipo,
          fechaCreacion: expect.any(Date),
          codigo: 'S0002',
        });
      }
    });

    it('debería establecer fechaCreacion automáticamente', async () => {
      const fechaAntes = new Date();
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);
      mockRepositoryRead.find = jest.fn().mockResolvedValue([]);
      mockRepositoryWrite.create = jest.fn().mockReturnValue({});
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({});

      await service.createServicio(createDto);

      const fechaDespues = new Date();
      const llamadaCreate = (mockRepositoryWrite.create as jest.Mock).mock
        .calls[0][0];

      expect(llamadaCreate.fechaCreacion).toBeInstanceOf(Date);
      expect(llamadaCreate.fechaCreacion.getTime()).toBeGreaterThanOrEqual(
        fechaAntes.getTime(),
      );
      expect(llamadaCreate.fechaCreacion.getTime()).toBeLessThanOrEqual(
        fechaDespues.getTime(),
      );
    });
  });

  describe('updateServicio', () => {
    const updateDto: Partial<registrarServicoDto> = {
      nombre: 'Servicio Actualizado',
      precio: 60.0,
      descripcion: 'Descripción actualizada',
    };

    it('debería actualizar servicio exitosamente', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(mockServicio);
      mockRepositoryWrite.save = jest
        .fn()
        .mockResolvedValue({ ...mockServicio, ...updateDto });

      const resultado = await service.updateServicio(1, updateDto);

      expect(resultado).toEqual({ ...mockServicio, ...updateDto });
      expect(mockRepositoryWrite.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(mockRepositoryWrite.save).toHaveBeenCalledWith({
        ...mockServicio,
        ...updateDto,
      });
    });

    it('debería lanzar error cuando servicio no existe', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.updateServicio(999, updateDto)).rejects.toThrow(
        'Servicio no encontrado',
      );
      expect(mockRepositoryWrite.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
      });
      expect(mockRepositoryWrite.save).not.toHaveBeenCalled();
    });

    it('debería actualizar solo campos proporcionados', async () => {
      const updateParcial = { precio: 75.0 };

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(mockServicio);
      mockRepositoryWrite.save = jest
        .fn()
        .mockResolvedValue({ ...mockServicio, precio: 75.0 });

      const resultado = await service.updateServicio(1, updateParcial);

      expect(resultado.precio).toBe(75.0);
      expect(resultado.nombre).toBe(mockServicio.nombre); // No debería cambiar
      expect(mockRepositoryWrite.save).toHaveBeenCalledWith({
        ...mockServicio,
        precio: 75.0,
      });
    });

    it('debería actualizar estado del servicio', async () => {
      const updateEstado = { estado: estadoServicio.INACTIVO };

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(mockServicio);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({
        ...mockServicio,
        estado: estadoServicio.INACTIVO,
      });

      const resultado = await service.updateServicio(1, updateEstado);

      expect(resultado.estado).toBe(estadoServicio.INACTIVO);
      expect(mockRepositoryWrite.save).toHaveBeenCalledWith({
        ...mockServicio,
        estado: estadoServicio.INACTIVO,
      });
    });

    it('debería actualizar tipo de servicio', async () => {
      const updateTipo = { tipo: TipoServicio.ESTETICO };

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(mockServicio);
      mockRepositoryWrite.save = jest
        .fn()
        .mockResolvedValue({ ...mockServicio, tipo: TipoServicio.ESTETICO });

      const resultado = await service.updateServicio(1, updateTipo);

      expect(resultado.tipo).toBe(TipoServicio.ESTETICO);
      expect(mockRepositoryWrite.save).toHaveBeenCalledWith({
        ...mockServicio,
        tipo: TipoServicio.ESTETICO,
      });
    });
  });

  describe('updateStatus', () => {
    it('debería actualizar estado exitosamente', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(mockServicio);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const resultado = await service.updateStatus(1, estadoServicio.INACTIVO);

      expect(resultado).toEqual({
        mensaje: 'Estado actualizado correctamente',
      });
      expect(mockRepositoryWrite.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, {
        estado: estadoServicio.INACTIVO,
      });
    });

    it('debería lanzar error cuando servicio no existe', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);

      await expect(
        service.updateStatus(999, estadoServicio.ACTIVO),
      ).rejects.toThrow('Servicio no encontrado');
      expect(mockRepositoryWrite.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
      });
      expect(mockRepositoryWrite.update).not.toHaveBeenCalled();
    });

    it('debería lanzar error cuando no se pudo actualizar', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(mockServicio);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 0 });

      await expect(
        service.updateStatus(1, estadoServicio.INACTIVO),
      ).rejects.toThrow('No se pudo actualizar el estado del servicio');
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, {
        estado: estadoServicio.INACTIVO,
      });
    });

    it('debería manejar todos los estados válidos', async () => {
      const estadosValidos = [estadoServicio.ACTIVO, estadoServicio.INACTIVO];

      for (const estado of estadosValidos) {
        mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(mockServicio);
        mockRepositoryWrite.update = jest
          .fn()
          .mockResolvedValue({ affected: 1 });

        const resultado = await service.updateStatus(1, estado);

        expect(resultado).toEqual({
          mensaje: 'Estado actualizado correctamente',
        });
        expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, { estado });
      }
    });
  });

  describe('generarCodigoServicio', () => {
    it('debería generar código S0001 cuando no hay servicios', async () => {
      mockRepositoryRead.find = jest.fn().mockResolvedValue([]);

      const codigo = await service.generarCodigoServicio();

      expect(codigo).toBe('S0001');
      expect(mockRepositoryRead.find).toHaveBeenCalledWith({
        order: { id: 'DESC' },
        take: 1,
      });
    });

    it('debería generar siguiente código basado en último ID', async () => {
      const ultimoServicio = [{ ...mockServicio, id: 5 }];
      mockRepositoryRead.find = jest.fn().mockResolvedValue(ultimoServicio);

      const codigo = await service.generarCodigoServicio();

      expect(codigo).toBe('S0006');
      expect(mockRepositoryRead.find).toHaveBeenCalledWith({
        order: { id: 'DESC' },
        take: 1,
      });
    });

    it('debería manejar IDs grandes correctamente', async () => {
      const ultimoServicio = [{ ...mockServicio, id: 999 }];
      mockRepositoryRead.find = jest.fn().mockResolvedValue(ultimoServicio);

      const codigo = await service.generarCodigoServicio();

      expect(codigo).toBe('S1000');
    });

    it('debería padear con ceros correctamente para números pequeños', async () => {
      const ultimoServicio = [{ ...mockServicio, id: 1 }];
      mockRepositoryRead.find = jest.fn().mockResolvedValue(ultimoServicio);

      const codigo = await service.generarCodigoServicio();

      expect(codigo).toBe('S0002');
    });

    it('debería manejar ID 9999 y más allá', async () => {
      const ultimoServicio = [{ ...mockServicio, id: 9999 }];
      mockRepositoryRead.find = jest.fn().mockResolvedValue(ultimoServicio);

      const codigo = await service.generarCodigoServicio();

      expect(codigo).toBe('S10000');
    });

    it('debería generar códigos secuenciales consecutivos', async () => {
      const ids = [1, 2, 3, 5, 10];

      for (const id of ids) {
        const ultimoServicio = [{ ...mockServicio, id }];
        mockRepositoryRead.find = jest.fn().mockResolvedValue(ultimoServicio);

        const codigo = await service.generarCodigoServicio();
        const expectedId = id + 1;
        const expectedCodigo = `S${expectedId.toString().padStart(4, '0')}`;

        expect(codigo).toBe(expectedCodigo);
      }
    });
  });
});
