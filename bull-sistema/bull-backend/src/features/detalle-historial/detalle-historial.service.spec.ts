/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { DetalleHistorialService } from './detalle-historial.service';
import { DetalleHistorial } from './entity/detalleHistorial.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MockRepository } from '@/test-helpers/mock-repository';
import { estadoCita } from '@/common/enums/estados.enum';
import { TipoServicio } from '@/common/enums/tipos.enum';
import { Cita } from '../citas/entity/citas.entity';
import { Employee } from '../employee/entity/employee.entity';
import { Servicio } from '../servicio/entity/servicio.entity';
import { Diagnostico } from '../diagnostico/entity/detalleVenta.entity';
import { Tratamiento } from '../tratamientos/entity/tratamiento.entity';

describe('DetalleHistorialService', () => {
  let service: DetalleHistorialService;
  let mockRepositoryRead: MockRepository<DetalleHistorial>;
  let mockRepositoryWrite: MockRepository<DetalleHistorial>;

  const mockEmployee: Partial<Employee> = {
    id: 1,
    dni: '12345678',
    nombre: 'Dr. Juan Perez',
  };

  const mockServicio: Partial<Servicio> = {
    id: 1,
    nombre: 'Consulta General',
    tipo: TipoServicio.CLINICO,
  };

  const mockCita: Partial<Cita> = {
    id: 1,
    estado: estadoCita.PROGRAMADA,
    encargado: mockEmployee as Employee,
    tipoCita: mockServicio as Servicio,
  };

  const mockDiagnostico: Partial<Diagnostico> = {
    id: 1,
    diagnostico: 'Gripe felina',
    sintomas: 'Fiebre, estornudos, letargo',
  };

  const mockTratamiento: Partial<Tratamiento> = {
    id: 1,
    nombre: 'Antibióticos',
    descripcion: 'Amoxicilina 500mg',
    fechaInicio: new Date('2023-01-15'),
    fechaFin: new Date('2023-01-25'),
  };

  const mockDetalleHistorial: Partial<DetalleHistorial> = {
    id: 1,
    fecha: new Date('2023-01-15'),
    receta: 'Amoxicilina 500mg cada 12 horas por 10 días',
    cita: mockCita as Cita,
    diagnostico: mockDiagnostico as Diagnostico,
    tratamientos: [mockTratamiento as Tratamiento],
  };

  beforeEach(async () => {
    mockRepositoryRead = new MockRepository<DetalleHistorial>();
    mockRepositoryWrite = new MockRepository<DetalleHistorial>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DetalleHistorialService,
        {
          provide: getRepositoryToken(DetalleHistorial, 'read'),
          useValue: mockRepositoryRead,
        },
        {
          provide: getRepositoryToken(DetalleHistorial, 'write'),
          useValue: mockRepositoryWrite,
        },
      ],
    }).compile();

    service = module.get<DetalleHistorialService>(DetalleHistorialService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findById', () => {
    it('debería retornar detalle historial con información completa', async () => {
      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(mockDetalleHistorial);

      const result = await service.findById(1);

      expect(result).toEqual({
        id: 1,
        fecha: new Date('2023-01-15'),
        cita: {
          id: 1,
          tipoCita: {
            id: 1,
            nombre: 'Consulta General',
            tipo: TipoServicio.CLINICO,
          },
          encargado: {
            dni: '12345678',
            nombre: 'Dr. Juan Perez',
          },
          estado: estadoCita.PROGRAMADA,
        },
        tratamientos: [
          {
            id: 1,
            nombre: 'Antibióticos',
            descripcion: 'Amoxicilina 500mg',
            fechaInicio: new Date('2023-01-15'),
            fechaFin: new Date('2023-01-25'),
          },
        ],
        diagnostico: {
          id: 1,
          diagnostico: 'Gripe felina',
          sintomas: 'Fiebre, estornudos, letargo',
        },
        receta: 'Amoxicilina 500mg cada 12 horas por 10 días',
      });

      const findOneSpy = mockRepositoryRead.findOne as jest.Mock;
      expect(findOneSpy).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: [
          'cita',
          'cita.encargado',
          'cita.tipoCita',
          'historial',
          'tratamientos',
          'diagnostico',
        ],
      });
    });

    it('debería retornar detalle historial con encargado nulo', async () => {
      const detalleWithoutEncargado = {
        ...mockDetalleHistorial,
        cita: {
          ...mockCita,
          encargado: null,
        },
      };

      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(detalleWithoutEncargado);

      const result = await service.findById(1);

      expect(result.cita.encargado).toBeNull();
    });

    it('debería retornar detalle historial con tratamientos nulo', async () => {
      const detalleWithoutTratamientos = {
        ...mockDetalleHistorial,
        tratamientos: null,
      };

      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(detalleWithoutTratamientos);

      const result = await service.findById(1);

      expect(result.tratamientos).toBeNull();
    });

    it('debería retornar detalle historial con diagnóstico nulo', async () => {
      const detalleWithoutDiagnostico = {
        ...mockDetalleHistorial,
        diagnostico: null,
      };

      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(detalleWithoutDiagnostico);

      const result = await service.findById(1);

      expect(result.diagnostico).toBeNull();
    });

    it('debería retornar receta vacía cuando la receta es nula', async () => {
      const detalleWithoutReceta = {
        ...mockDetalleHistorial,
        receta: null,
      };

      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(detalleWithoutReceta);

      const result = await service.findById(1);

      expect(result.receta).toBe('');
    });

    it('debería lanzar error cuando el detalle historial no se encuentra', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.findById(999)).rejects.toThrow(
        'Detalle de historial no encontrado',
      );
    });
  });

  describe('ActualizarDetalleHistorial', () => {
    it('debería actualizar detalle historial y estado de cita exitosamente', async () => {
      const receta = 'Nueva receta: Paracetamol 500mg cada 8 horas';

      mockRepositoryWrite.manager = {
        transaction: jest
          .fn()
          .mockImplementation((callback: (manager: any) => Promise<any>) => {
            const manager = {
              findOne: jest.fn().mockResolvedValue(mockDetalleHistorial),
              update: jest.fn().mockResolvedValue({ affected: 1 }),
            };
            return callback(manager);
          }),
      } as any;

      const result = await service.ActualizarDetalleHistorial(1, receta);

      expect(result).toEqual({
        mensaje: 'Detalle de historial procesado exitosamente',
      });
    });

    it('debería lanzar error cuando el detalle historial no se encuentra en actualización', async () => {
      const receta = 'Nueva receta test';

      mockRepositoryWrite.manager = {
        transaction: jest
          .fn()
          .mockImplementation((callback: (manager: any) => Promise<any>) => {
            const manager = {
              findOne: jest.fn().mockResolvedValue(null),
              update: jest.fn(),
            };
            return callback(manager);
          }),
      } as any;

      await expect(
        service.ActualizarDetalleHistorial(999, receta),
      ).rejects.toThrow('Detalle de historial no encontrado');
    });

    it('debería manejar transacciones con operaciones correctas del entity manager', async () => {
      const receta = 'Receta de prueba';
      const mockEntityManager = {
        findOne: jest.fn().mockResolvedValue(mockDetalleHistorial),
        update: jest.fn().mockResolvedValue({ affected: 1 }),
      };

      mockRepositoryWrite.manager = {
        transaction: jest
          .fn()
          .mockImplementation(
            async (callback: (manager: any) => Promise<any>) => {
              return await callback(mockEntityManager);
            },
          ),
      } as any;

      await service.ActualizarDetalleHistorial(1, receta);

      expect(mockEntityManager.findOne).toHaveBeenCalledWith(DetalleHistorial, {
        where: { id: 1 },
        relations: ['cita'],
      });

      expect(mockEntityManager.update).toHaveBeenCalledWith(
        DetalleHistorial,
        1,
        {
          receta,
          fecha: expect.any(Date),
        },
      );

      expect(mockEntityManager.update).toHaveBeenCalledWith(Cita, 1, {
        estado: estadoCita.ATENDIDA,
      });
    });
  });
});
