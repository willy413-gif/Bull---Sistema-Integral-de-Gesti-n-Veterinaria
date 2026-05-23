/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { HistorialService } from './historial.service';
import { Historial } from './entity/historial.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MockRepository } from '@/test-helpers/mock-repository';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import { crearAlmacen } from './dto/peticiones.historial.dto';
import { Paciente } from '../paciente/entity/paciente.entity';
import { DetalleHistorial } from '../detalle-historial/entity/detalleHistorial.entity';
import { Cita } from '../citas/entity/citas.entity';
import { Employee } from '../employee/entity/employee.entity';
import { Servicio } from '../servicio/entity/servicio.entity';
import { estadoCita, estadoPaciente } from '@/common/enums/estados.enum';
import { TipoServicio } from '@/common/enums/tipos.enum';
import { Cliente } from '../cliente/entity/cliente.entity';

describe('HistorialService', () => {
  let service: HistorialService;
  let mockRepositoryRead: MockRepository<Historial>;
  let mockRepositoryWrite: MockRepository<Historial>;

  const mockCliente: Partial<Cliente> = {
    id: 1,
    nombre: 'Juan Pérez',
  };

  const mockPaciente: Partial<Paciente> = {
    id: 1,
    nombre: 'Firulais',
    estado: estadoPaciente.ACTIVO,
    cliente: mockCliente as Cliente,
  };

  const mockEmployee: Partial<Employee> = {
    id: 1,
    dni: '12345678',
    nombre: 'Dr. García',
  };

  const mockTipoCita: Partial<Servicio> = {
    id: 1,
    nombre: 'Consulta General',
    tipo: TipoServicio.CLINICO,
  };

  const mockCita: Partial<Cita> = {
    id: 1,
    estado: estadoCita.ATENDIDA,
    tipoCita: mockTipoCita as Servicio,
    encargado: mockEmployee as Employee,
  };

  const mockDetalleHistorial: Partial<DetalleHistorial> = {
    id: 1,
    fecha: new Date('2023-01-15'),
    receta: 'Antibióticos durante 7 días',
    cita: mockCita as Cita,
  };

  const mockHistorial: Partial<Historial> = {
    id: 1,
    codigo: 'H001',
    fechaCreacion: new Date('2023-01-01'),
    paciente: mockPaciente as Paciente,
    detalleHistorial: [mockDetalleHistorial as DetalleHistorial],
  };

  beforeEach(async () => {
    mockRepositoryRead = new MockRepository<Historial>();
    mockRepositoryWrite = new MockRepository<Historial>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HistorialService,
        {
          provide: getRepositoryToken(Historial, 'read'),
          useValue: mockRepositoryRead,
        },
        {
          provide: getRepositoryToken(Historial, 'write'),
          useValue: mockRepositoryWrite,
        },
      ],
    }).compile();

    service = module.get<HistorialService>(HistorialService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findByPaciente', () => {
    it('debería retornar lista de historial para paciente existente', async () => {
      mockRepositoryRead.find = jest.fn().mockResolvedValue([mockHistorial]);

      const result = await service.findByPaciente(1);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: 1,
        codigo: 'H001',
        fechaCreacion: new Date('2023-01-01'),
        detalleHistorial: [
          {
            id: 1,
            fecha: new Date('2023-01-15'),
            receta: 'Antibióticos durante 7 días',
            cita: {
              id: 1,
              estado: estadoCita.ATENDIDA,
              tipoCita: {
                id: 1,
                nombre: 'Consulta General',
              },
              encargado: {
                dni: '12345678',
                nombre: 'Dr. García',
              },
            },
          },
        ],
        paciente: {
          id: 1,
          nombre: 'Firulais',
          estado: estadoPaciente.ACTIVO,
        },
      });

      expect(mockRepositoryRead.find).toHaveBeenCalledWith({
        where: { paciente: { id: 1 } },
        relations: [
          'detalleHistorial',
          'detalleHistorial.tratamientos',
          'detalleHistorial.diagnostico',
          'detalleHistorial.cita',
          'detalleHistorial.cita.tipoCita',
          'detalleHistorial.cita.encargado',
          'paciente',
        ],
      });
    });

    it('debería manejar historial con detalleHistorial nulo', async () => {
      const historialSinDetalles = {
        ...mockHistorial,
        detalleHistorial: null,
      };

      mockRepositoryRead.find = jest
        .fn()
        .mockResolvedValue([historialSinDetalles]);

      const result = await service.findByPaciente(1);

      expect(result[0].detalleHistorial).toBeNull();
    });

    it('debería manejar detalleHistorial con encargado nulo', async () => {
      const detallesSinEncargado = {
        ...mockDetalleHistorial,
        cita: {
          ...mockCita,
          encargado: null,
        },
      };

      const historialSinEncargado = {
        ...mockHistorial,
        detalleHistorial: [detallesSinEncargado],
      };

      mockRepositoryRead.find = jest
        .fn()
        .mockResolvedValue([historialSinEncargado]);

      const result = await service.findByPaciente(1);

      expect(result[0].detalleHistorial?.[0].cita.encargado).toBeNull();
    });

    it('debería lanzar HttpCustomException cuando no se encuentran historiales', async () => {
      mockRepositoryRead.find = jest.fn().mockResolvedValue([]);

      await expect(service.findByPaciente(999)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.findByPaciente(999)).rejects.toThrow(
        'No se encontraron historiales para el paciente dado',
      );
    });

    it('debería retornar múltiples historiales para paciente', async () => {
      const segundoHistorial = {
        ...mockHistorial,
        id: 2,
        codigo: 'H002',
        fechaCreacion: new Date('2023-02-01'),
      };

      mockRepositoryRead.find = jest
        .fn()
        .mockResolvedValue([mockHistorial, segundoHistorial]);

      const result = await service.findByPaciente(1);

      expect(result).toHaveLength(2);
      expect(result[0].codigo).toBe('H001');
      expect(result[1].codigo).toBe('H002');
    });
  });

  describe('findByCodigo', () => {
    it('debería retornar historial cuando el código existe', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockHistorial);

      const result = await service.findByCodigo('H001');

      expect(result).toEqual(mockHistorial);
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { codigo: 'H001' },
        relations: ['paciente', 'paciente.cliente'],
      });
    });

    it('debería lanzar HttpCustomException cuando el código no se encuentra', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.findByCodigo('H999')).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.findByCodigo('H999')).rejects.toThrow(
        'Historial no encontrado',
      );
    });

    it('debería manejar diferentes formatos de código', async () => {
      const historialConCodigoEspecial = {
        ...mockHistorial,
        codigo: 'ABC12',
      };

      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(historialConCodigoEspecial);

      const result = await service.findByCodigo('ABC12');

      expect(result.codigo).toBe('ABC12');
    });
  });

  describe('crearHistorial', () => {
    it('debería crear historial exitosamente cuando el paciente no tiene historial existente', async () => {
      const nuevoHistorial: crearAlmacen = {
        codigo: 'H003',
        pacienteId: 2,
      };

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null); // No existe historial previo
      mockRepositoryWrite.create = jest.fn().mockReturnValue({
        ...nuevoHistorial,
        id: 3,
        fechaCreacion: expect.any(Date),
        paciente: { id: 2 },
      });
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({
        ...nuevoHistorial,
        id: 3,
      });

      const result = await service.crearHistorial(nuevoHistorial);

      expect(result).toEqual({
        mensaje: 'Historial registrado exitosamente',
      });

      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { paciente: { id: 2 } },
      });

      expect(mockRepositoryWrite.create).toHaveBeenCalledWith({
        codigo: 'H003',
        fechaCreacion: expect.any(Date),
        paciente: { id: 2 },
      });

      expect(mockRepositoryWrite.save).toHaveBeenCalled();
    });

    it('debería lanzar error cuando el paciente ya tiene historial', async () => {
      const nuevoHistorial: crearAlmacen = {
        codigo: 'H004',
        pacienteId: 1,
      };

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockHistorial); // Ya existe historial

      const createSpy = jest.spyOn(mockRepositoryWrite, 'create');
      const saveSpy = jest.spyOn(mockRepositoryWrite, 'save');

      await expect(service.crearHistorial(nuevoHistorial)).rejects.toThrow(
        'El paciente ya tiene un historial registrado',
      );

      expect(createSpy).not.toHaveBeenCalled();
      expect(saveSpy).not.toHaveBeenCalled();
    });

    it('debería crear historial con fecha correcta', async () => {
      const nuevoHistorial: crearAlmacen = {
        codigo: 'H005',
        pacienteId: 3,
      };

      const mockDate = new Date('2023-12-01');
      jest.spyOn(global, 'Date').mockImplementation(() => mockDate as any);

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);
      mockRepositoryWrite.create = jest.fn().mockReturnValue({
        ...nuevoHistorial,
        fechaCreacion: mockDate,
      });
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({});

      await service.crearHistorial(nuevoHistorial);

      expect(mockRepositoryWrite.create).toHaveBeenCalledWith({
        codigo: 'H005',
        fechaCreacion: mockDate,
        paciente: { id: 3 },
      });

      jest.restoreAllMocks();
    });

    it('debería manejar diferentes longitudes de código', async () => {
      const nuevoHistorial: crearAlmacen = {
        codigo: 'A1',
        pacienteId: 4,
      };

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);
      mockRepositoryWrite.create = jest.fn().mockReturnValue(nuevoHistorial);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({});

      const result = await service.crearHistorial(nuevoHistorial);

      expect(result.mensaje).toBe('Historial registrado exitosamente');
      expect(mockRepositoryWrite.create).toHaveBeenCalledWith(
        expect.objectContaining({ codigo: 'A1' }),
      );
    });
  });

  describe('updateHistorial', () => {
    it('debería actualizar historial exitosamente cuando existe', async () => {
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.updateHistorial(1, 'H999');

      expect(result).toEqual({
        mensaje: 'Historial actualizado exitosamente',
      });

      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, {
        codigo: 'H999',
      });
    });

    it('debería lanzar error cuando no se encuentra historial para actualizar', async () => {
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 0 });

      await expect(service.updateHistorial(999, 'H999')).rejects.toThrow(
        'Historial no encontrado',
      );
    });

    it('debería actualizar con diferentes formatos de código', async () => {
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.updateHistorial(1, 'XYZ99');

      expect(result.mensaje).toBe('Historial actualizado exitosamente');
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, {
        codigo: 'XYZ99',
      });
    });

    it('debería manejar actualización con el mismo código', async () => {
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.updateHistorial(1, 'H001');

      expect(result.mensaje).toBe('Historial actualizado exitosamente');
    });

    it('debería actualizar múltiples veces exitosamente', async () => {
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      await service.updateHistorial(1, 'H100');
      await service.updateHistorial(1, 'H200');

      expect(mockRepositoryWrite.update).toHaveBeenCalledTimes(2);
      expect(mockRepositoryWrite.update).toHaveBeenNthCalledWith(1, 1, {
        codigo: 'H100',
      });
      expect(mockRepositoryWrite.update).toHaveBeenNthCalledWith(2, 1, {
        codigo: 'H200',
      });
    });
  });
});
