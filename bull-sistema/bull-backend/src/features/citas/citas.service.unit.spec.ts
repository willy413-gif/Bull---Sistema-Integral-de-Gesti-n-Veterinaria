/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { CitasService } from './citas.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Cita } from './entity/citas.entity';
import { MockRepository } from '../../test-helpers/mock-repository';
import { estadoCita } from '@/common/enums/estados.enum';
import { RoleUser } from '@/common/enums/roles.enum';
import { TipoServicio } from '@/common/enums/tipos.enum';

describe('CitasService', () => {
  let service: CitasService;
  let citaWriteRepo: MockRepository<Cita>;
  let citaReadRepo: MockRepository<Cita>;

  beforeEach(async () => {
    citaWriteRepo = new MockRepository<Cita>();
    citaReadRepo = new MockRepository<Cita>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CitasService,
        {
          provide: getRepositoryToken(Cita, 'write'),
          useValue: citaWriteRepo,
        },
        {
          provide: getRepositoryToken(Cita, 'read'),
          useValue: citaReadRepo,
        },
      ],
    }).compile();

    service = module.get<CitasService>(CitasService);
  });

  afterEach(() => {
    citaWriteRepo.clear();
    citaReadRepo.clear();
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('debería retornar array de citas con formato correcto', async () => {
      // Arrange
      const mockCitas: Partial<Cita>[] = [
        {
          id: 1,
          fechaProgramada: new Date('2024-12-01'),
          horaProgramada: '10:00',
          estado: estadoCita.PROGRAMADA,
          tipoCita: {
            nombre: 'Consulta General',
            precio: 50.0,
            tipo: TipoServicio.CLINICO,
          } as any,
          encargado: {
            dni: '12345678',
            nombre: 'Dr. Pérez',
          } as any,
          detalleHistorial: {
            id: 1,
            historial: {
              codigo: 'HIS001',
              paciente: {
                nombre: 'Max',
                raza: { nombre: 'Golden Retriever' },
                cliente: {
                  nombre: 'Juan Pérez',
                  telefono: '987654321',
                },
              },
            },
          } as any,
        },
        {
          id: 2,
          fechaProgramada: new Date('2024-12-02'),
          horaProgramada: '14:30',
          estado: estadoCita.ATENDIDA,
          tipoCita: {
            nombre: 'Vacunación',
            precio: 30.0,
            tipo: TipoServicio.CLINICO,
          } as any,
          encargado: undefined,
          detalleHistorial: {
            id: 2,
            historial: {
              codigo: 'HIS002',
              paciente: {
                nombre: 'Luna',
                raza: { nombre: 'Pastor Alemán' },
                cliente: {
                  nombre: 'María García',
                  telefono: '987654322',
                },
              },
            },
          } as any,
        },
      ];

      citaReadRepo.setMockData(mockCitas as Cita[]);

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(2);

      expect(result[0]).toHaveProperty('id', 1);
      expect(result[0]).toHaveProperty('fechaProgramada');
      expect(result[0]).toHaveProperty('horaProgramada', '10:00');
      expect(result[0].tipoCita.nombre).toBe('Consulta General');
      expect(result[0].tipoCita.precio).toBe(50.0);
      expect(result[0].encargado).toBeDefined();
      expect(result[0].encargado?.nombre).toBe('Dr. Pérez');
      expect(result[0].Paciente.nombre).toBe('Max');
      expect(result[0].Paciente.cliente.nombre).toBe('Juan Pérez');

      expect(result[1].id).toBe(2);
      expect(result[1].encargado).toBeNull();
      expect(result[1].Paciente.nombre).toBe('Luna');
    });

    it('debería retornar array vacío cuando no existen citas', async () => {
      // Arrange
      citaReadRepo.setMockData([]);

      // Act
      const result = await service.findAll();

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(0);
    });
  });

  describe('findByEstado', () => {
    it('debería retornar citas filtradas por estado PROGRAMADA', async () => {
      // Arrange
      const mockCitas: Partial<Cita>[] = [
        {
          id: 1,
          fechaProgramada: new Date('2024-12-01'),
          horaProgramada: '10:00',
          estado: estadoCita.PROGRAMADA,
          detalleHistorial: {
            historial: {
              paciente: {
                nombre: 'Max',
                raza: { nombre: 'Golden Retriever' },
                cliente: {
                  nombre: 'Juan Pérez',
                  telefono: '987654321',
                },
              },
            },
          } as any,
        },
        {
          id: 2,
          fechaProgramada: new Date('2024-12-02'),
          horaProgramada: '14:30',
          estado: estadoCita.PROGRAMADA,
          detalleHistorial: {
            historial: {
              paciente: {
                nombre: 'Luna',
                raza: { nombre: 'Pastor Alemán' },
                cliente: {
                  nombre: 'María García',
                  telefono: '987654322',
                },
              },
            },
          } as any,
        },
      ];

      citaReadRepo.setMockData(mockCitas as Cita[]);

      // Act
      const result = await service.findByEstado(estadoCita.PROGRAMADA);

      // Assert
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe(1);
      expect(result[0].paciente.nombre).toBe('Max');
      expect(result[0].paciente.cliente.nombre).toBe('Juan Pérez');
      expect(result[1].paciente.nombre).toBe('Luna');
    });
  });

  describe('registrarCita', () => {
    it('debería registrar nueva cita exitosamente', async () => {
      // Arrange
      const citaData = {
        fechaProgramada: new Date('2024-12-01'),
        horaProgramada: '10:00',
        estado: estadoCita.PROGRAMADA,
        tipoCita: 1,
        pacienteId: 1,
        encargado: 1,
      };

      // Mock transaction manager
      const mockManager = {
        findOne: jest
          .fn()
          .mockResolvedValueOnce({
            // Historial
            id: 1,
            paciente: { id: 1 },
            cliente: { nombre: 'Juan' },
          })
          .mockResolvedValueOnce({
            // Servicio
            id: 1,
            nombre: 'Consulta',
            precio: 50,
          })
          .mockResolvedValueOnce({
            // Employee
            id: 1,
            nombre: 'Dr. Pérez',
          }),
        create: jest
          .fn()
          .mockReturnValueOnce({ id: 1, ...citaData }) // Cita
          .mockReturnValueOnce({ id: 1 }), // DetalleHistorial
        save: jest
          .fn()
          .mockResolvedValueOnce({ id: 1, ...citaData }) // Cita guardada
          .mockResolvedValueOnce({ id: 1 }), // DetalleHistorial guardado
      };

      (citaWriteRepo as any).manager = {
        transaction: jest.fn().mockImplementation(async (callback) => {
          return await callback(mockManager);
        }),
      };

      // Act
      const result = await service.registrarCita(citaData);

      // Assert
      expect(result).toBeDefined();
      expect(result.mensaje).toBe('Cita registrada exitosamente');
      expect(result.citaId).toBe(1);
      expect(result.detalleHistorialId).toBe(1);
      expect(mockManager.findOne).toHaveBeenCalledTimes(3);
      expect(mockManager.save).toHaveBeenCalledTimes(2);
    });
  });

  describe('actualizarCita', () => {
    it('debería actualizar cita exitosamente', async () => {
      // Arrange
      const citaId = 1;
      const updateData = {
        fechaProgramada: new Date('2024-12-05'),
        horaProgramada: '15:00',
        tipoCita: 1, // Mismo servicio, no debe cambiar
      };

      const mockCita = {
        id: 1,
        estado: estadoCita.PROGRAMADA,
        fechaProgramada: new Date('2024-12-01'),
        horaProgramada: '10:00',
        tipoCita: { id: 1, nombre: 'Consulta General' },
        detalleHistorial: { id: 1 },
      };

      const mockDetalleHistorial = {
        id: 1,
        fecha: new Date('2024-12-01'),
        cita: { id: 1 },
      };

      // Mock transaction manager
      const mockManager = {
        findOne: jest.fn().mockImplementation((entity) => {
          if (entity.name === 'Cita') {
            return Promise.resolve(mockCita);
          }
          if (entity.name === 'DetalleHistorial') {
            return Promise.resolve(mockDetalleHistorial);
          }
          return Promise.resolve(null);
        }),
        save: jest.fn().mockResolvedValue(mockCita),
      };

      (citaWriteRepo as any).manager = {
        transaction: jest.fn().mockImplementation(async (callback) => {
          return await callback(mockManager);
        }),
      };

      // Act
      const result = await service.actualizarCita(citaId, updateData);

      // Assert
      expect(result).toBeDefined();
      expect(result.mensaje).toBe('Cita reprogramada exitosamente');
      expect(mockManager.findOne).toHaveBeenCalled();
      expect(mockManager.save).toHaveBeenCalled();
    });

    it('debería lanzar error cuando cita no se encuentra', async () => {
      // Arrange
      const citaId = 999;
      const updateData = {
        fechaProgramada: new Date('2024-12-05'),
        horaProgramada: '15:00',
      };

      // Mock transaction manager que no encuentra la cita
      const mockManager = {
        findOne: jest.fn().mockResolvedValue(null), // Cita no encontrada
      };

      (citaWriteRepo as any).manager = {
        transaction: jest.fn().mockImplementation(async (callback) => {
          return await callback(mockManager);
        }),
      };

      // Act & Assert
      await expect(service.actualizarCita(citaId, updateData)).rejects.toThrow(
        'Cita no encontrada',
      );
    });

    it('debería lanzar error cuando cita no está PROGRAMADA', async () => {
      // Arrange
      const citaId = 1;
      const updateData = {
        fechaProgramada: new Date('2024-12-05'),
        horaProgramada: '15:00',
      };

      const mockCita = {
        id: 1,
        estado: estadoCita.ATENDIDA, // Estado incorrecto
        fechaProgramada: new Date('2024-12-01'),
        horaProgramada: '10:00',
        tipoCita: { id: 1 },
        detalleHistorial: { id: 1 },
      };

      const mockManager = {
        findOne: jest.fn().mockResolvedValue(mockCita),
      };

      (citaWriteRepo as any).manager = {
        transaction: jest.fn().mockImplementation(async (callback) => {
          return await callback(mockManager);
        }),
      };

      // Act & Assert
      await expect(service.actualizarCita(citaId, updateData)).rejects.toThrow(
        'Solo se pueden reprogramar citas con estado PROGRAMADA',
      );
    });
  });

  describe('cancelarCita', () => {
    it('debería cancelar cita exitosamente', async () => {
      // Arrange
      const mockCita: Partial<Cita> = {
        id: 1,
        estado: estadoCita.PROGRAMADA,
        fechaProgramada: new Date('2024-12-01'),
        horaProgramada: '10:00',
      };

      citaReadRepo.setMockData([mockCita as Cita]);

      const saveSpy = jest.fn().mockResolvedValue({
        ...mockCita,
        estado: estadoCita.CANCELADA,
      });
      (citaWriteRepo as any).save = saveSpy;

      // Act
      const result = await service.cancelarCita(1);

      // Assert
      expect(result).toBeDefined();
      expect(result.mensaje).toBe('Cita cancelada exitosamente');
      expect(saveSpy).toHaveBeenCalled();
    });
  });

  describe('asignarCita', () => {
    it('debería asignar empleado a cita exitosamente', async () => {
      // Arrange
      const mockCita: Partial<Cita> = {
        id: 1,
        estado: estadoCita.PROGRAMADA,
        encargado: undefined,
        fechaProgramada: new Date('2024-12-01'),
        horaProgramada: '10:00',
      };

      const mockEmpleado = {
        sub: '1',
        role: RoleUser.VETERINARIO,
      };

      citaReadRepo.setMockData([mockCita as Cita]);

      const saveSpy = jest.fn().mockResolvedValue({
        ...mockCita,
        encargado: { id: 1 },
      });
      (citaWriteRepo as any).save = saveSpy;

      // Act
      const result = await service.asignarCita(1, mockEmpleado as any);

      // Assert
      expect(result).toBeDefined();
      expect(result.mensaje).toBe('Empleado asignado a la cita exitosamente');
      expect(saveSpy).toHaveBeenCalled();
    });
  });
});
