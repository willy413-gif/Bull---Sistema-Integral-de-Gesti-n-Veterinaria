/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { DiagnosticoService } from './diagnotico.service';
import { Diagnostico } from './entity/detalleVenta.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MockRepository } from '@/test-helpers/mock-repository';
import { agregarDettalleVentaDto } from './dto/peticones.diagnostico.dto';
import { DetalleHistorial } from '../detalle-historial/entity/detalleHistorial.entity';
import { Cita } from '../citas/entity/citas.entity';
import { Employee } from '../employee/entity/employee.entity';
import { JwtPayload } from '@/common/types/jwt-payload.type';

describe('DiagnosticoService', () => {
  let service: DiagnosticoService;
  let mockRepositoryRead: MockRepository<Diagnostico>;
  let mockRepositoryWrite: MockRepository<Diagnostico>;

  const mockEmployee: Partial<Employee> = {
    id: 1,
    nombre: 'Dr. Juan Perez',
  };

  const mockCita: Partial<Cita> = {
    id: 1,
    encargado: mockEmployee as Employee,
  };

  const mockDetalleHistorial: Partial<DetalleHistorial> = {
    id: 1,
    cita: mockCita as Cita,
  };

  const mockDiagnostico: Partial<Diagnostico> = {
    id: 1,
    sintomas: 'Fiebre, pérdida de apetito, letargo',
    diagnostico: 'Infección respiratoria felina',
    detalleHistorial: mockDetalleHistorial as DetalleHistorial,
  };

  const mockJwtPayload: JwtPayload = {
    sub: '1',
    email: 'doctor@test.com',
    role: 'veterinario',
    jti: 'test-jti-1',
    rjti: 'test-rjti-1',
  };

  beforeEach(async () => {
    mockRepositoryRead = new MockRepository<Diagnostico>();
    mockRepositoryWrite = new MockRepository<Diagnostico>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DiagnosticoService,
        {
          provide: getRepositoryToken(Diagnostico, 'read'),
          useValue: mockRepositoryRead,
        },
        {
          provide: getRepositoryToken(Diagnostico, 'write'),
          useValue: mockRepositoryWrite,
        },
      ],
    }).compile();

    service = module.get<DiagnosticoService>(DiagnosticoService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('crearDiagnostico', () => {
    it('debería crear diagnóstico exitosamente', async () => {
      const diagnosticoDto: agregarDettalleVentaDto = {
        diagnostico: 'Infección respiratoria felina',
        sintomas: 'Fiebre, pérdida de apetito, letargo',
      };

      mockRepositoryWrite.create = jest.fn().mockReturnValue(mockDiagnostico);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(mockDiagnostico);

      const result = await service.crearDiagnostico(1, diagnosticoDto);

      expect(result).toEqual({
        mensaje: 'Diagnóstico creado',
      });

      expect(mockRepositoryWrite.create).toHaveBeenCalledWith({
        diagnostico: 'Infección respiratoria felina',
        sintomas: 'Fiebre, pérdida de apetito, letargo',
        detalleHistorial: { id: 1 },
      });
      expect(mockRepositoryWrite.save).toHaveBeenCalledWith(mockDiagnostico);
    });

    it('debería crear diagnóstico con síntomas complejos', async () => {
      const diagnosticoComplejo: agregarDettalleVentaDto = {
        diagnostico: 'Gastroenteritis aguda',
        sintomas:
          'Vómitos frecuentes, diarrea líquida, deshidratación leve, dolor abdominal',
      };

      mockRepositoryWrite.create = jest.fn().mockReturnValue({
        ...mockDiagnostico,
        ...diagnosticoComplejo,
      });
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({
        ...mockDiagnostico,
        ...diagnosticoComplejo,
      });

      const result = await service.crearDiagnostico(2, diagnosticoComplejo);

      expect(result.mensaje).toBe('Diagnóstico creado');
      expect(mockRepositoryWrite.create).toHaveBeenCalledWith({
        diagnostico: 'Gastroenteritis aguda',
        sintomas:
          'Vómitos frecuentes, diarrea líquida, deshidratación leve, dolor abdominal',
        detalleHistorial: { id: 2 },
      });
    });

    it('debería crear diagnóstico con datos mínimos', async () => {
      const diagnosticoMinimo: agregarDettalleVentaDto = {
        diagnostico: 'Consulta preventiva',
        sintomas: 'Ninguno',
      };

      mockRepositoryWrite.create = jest.fn().mockReturnValue({
        ...mockDiagnostico,
        ...diagnosticoMinimo,
      });
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({
        ...mockDiagnostico,
        ...diagnosticoMinimo,
      });

      const result = await service.crearDiagnostico(3, diagnosticoMinimo);

      expect(result.mensaje).toBe('Diagnóstico creado');
    });
  });

  describe('editarDiagnostico', () => {
    it('debería editar diagnóstico exitosamente cuando el usuario está autorizado', async () => {
      const updateData: Partial<agregarDettalleVentaDto> = {
        diagnostico: 'Infección respiratoria felina - actualizado',
        sintomas: 'Fiebre alta, pérdida de apetito, letargo, tos seca',
      };

      const diagnosticoCompleto = {
        ...mockDiagnostico,
        detalleHistorial: {
          ...mockDetalleHistorial,
          cita: {
            ...mockCita,
            encargado: { ...mockEmployee, id: 1 },
          },
        },
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(diagnosticoCompleto);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.editarDiagnostico(
        1,
        updateData,
        mockJwtPayload,
      );

      expect(result).toEqual({
        mensaje: 'Diagnóstico actualizado',
      });

      expect(mockRepositoryWrite.findOne).toHaveBeenCalledWith({
        where: { detalleHistorial: { id: 1 } },
        relations: [
          'detalleHistorial',
          'detalleHistorial.cita',
          'detalleHistorial.cita.encargado',
        ],
      });

      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(
        { id: 1 },
        updateData,
      );
    });

    it('debería lanzar error cuando diagnóstico no se encuentra', async () => {
      const updateData: Partial<agregarDettalleVentaDto> = {
        diagnostico: 'Nuevo diagnóstico',
      };

      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);
      const updateSpy = jest.fn();
      mockRepositoryWrite.update = updateSpy;

      await expect(
        service.editarDiagnostico(999, updateData, mockJwtPayload),
      ).rejects.toThrow('Diagnóstico no encontrado');

      expect(updateSpy).not.toHaveBeenCalled();
    });

    it('debería lanzar error cuando el usuario no está autorizado', async () => {
      const updateData: Partial<agregarDettalleVentaDto> = {
        sintomas: 'Síntomas actualizados',
      };

      const diagnosticoOtroMedico = {
        ...mockDiagnostico,
        detalleHistorial: {
          ...mockDetalleHistorial,
          cita: {
            ...mockCita,
            encargado: { ...mockEmployee, id: 2 }, // Diferente médico
          },
        },
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(diagnosticoOtroMedico);
      const updateSpy = jest.fn();
      mockRepositoryWrite.update = updateSpy;

      await expect(
        service.editarDiagnostico(1, updateData, mockJwtPayload),
      ).rejects.toThrow('No autorizado para editar este diagnóstico');

      expect(updateSpy).not.toHaveBeenCalled();
    });

    it('debería permitir actualización parcial solo de síntomas', async () => {
      const updateData: Partial<agregarDettalleVentaDto> = {
        sintomas: 'Síntomas mejorados después del tratamiento',
      };

      const diagnosticoCompleto = {
        ...mockDiagnostico,
        detalleHistorial: {
          ...mockDetalleHistorial,
          cita: {
            ...mockCita,
            encargado: { ...mockEmployee, id: 1 },
          },
        },
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(diagnosticoCompleto);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.editarDiagnostico(
        1,
        updateData,
        mockJwtPayload,
      );

      expect(result.mensaje).toBe('Diagnóstico actualizado');
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(
        { id: 1 },
        updateData,
      );
    });

    it('debería permitir actualización parcial solo de diagnóstico', async () => {
      const updateData: Partial<agregarDettalleVentaDto> = {
        diagnostico: 'Diagnóstico modificado tras análisis adicionales',
      };

      const diagnosticoCompleto = {
        ...mockDiagnostico,
        detalleHistorial: {
          ...mockDetalleHistorial,
          cita: {
            ...mockCita,
            encargado: { ...mockEmployee, id: 1 },
          },
        },
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(diagnosticoCompleto);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.editarDiagnostico(
        1,
        updateData,
        mockJwtPayload,
      );

      expect(result.mensaje).toBe('Diagnóstico actualizado');
    });

    it('debería manejar autorización con formato de ID de usuario diferente', async () => {
      const updateData: Partial<agregarDettalleVentaDto> = {
        diagnostico: 'Test diagnóstico',
      };

      const diagnosticoCompleto = {
        ...mockDiagnostico,
        detalleHistorial: {
          ...mockDetalleHistorial,
          cita: {
            ...mockCita,
            encargado: { ...mockEmployee, id: 5 }, // ID diferente
          },
        },
      };

      // Usuario con ID "5" en string format
      const userPayload: JwtPayload = {
        sub: '5',
        email: 'doctor5@test.com',
        role: 'veterinario',
        jti: 'test-jti-5',
        rjti: 'test-rjti-5',
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(diagnosticoCompleto);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.editarDiagnostico(
        1,
        updateData,
        userPayload,
      );

      expect(result.mensaje).toBe('Diagnóstico actualizado');
    });

    it('debería manejar datos de actualización vacíos', async () => {
      const updateData: Partial<agregarDettalleVentaDto> = {};

      const diagnosticoCompleto = {
        ...mockDiagnostico,
        detalleHistorial: {
          ...mockDetalleHistorial,
          cita: {
            ...mockCita,
            encargado: { ...mockEmployee, id: 1 },
          },
        },
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(diagnosticoCompleto);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const result = await service.editarDiagnostico(
        1,
        updateData,
        mockJwtPayload,
      );

      expect(result.mensaje).toBe('Diagnóstico actualizado');
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(
        { id: 1 },
        updateData,
      );
    });
  });
});
