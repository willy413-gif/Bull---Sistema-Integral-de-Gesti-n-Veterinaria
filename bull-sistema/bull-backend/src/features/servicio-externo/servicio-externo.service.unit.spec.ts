/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ServicioExternoService } from './servicio-externo.service';
import { ServicioExterno } from './entity/serviciocExterno.entity';
import { MockRepository } from '@/test-helpers/mock-repository';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import { RegistrarServicioExternoDto } from './dto/request.producto.dto';

describe('ServicioExternoService', () => {
  let service: ServicioExternoService;
  let mockRepositoryRead: MockRepository<ServicioExterno>;
  let mockRepositoryWrite: MockRepository<ServicioExterno>;

  const mockServicioExterno = {
    id: 1,
    nombre: 'Laboratorio Veterinario',
    descripcion:
      'Análisis clínicos y radiografías para diagnóstico veterinario',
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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ServicioExternoService,
        {
          provide: getRepositoryToken(ServicioExterno, 'read'),
          useValue: mockRepositoryRead,
        },
        {
          provide: getRepositoryToken(ServicioExterno, 'write'),
          useValue: mockRepositoryWrite,
        },
      ],
    }).compile();

    service = module.get<ServicioExternoService>(ServicioExternoService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('debería retornar todos los servicios externos', async () => {
      const serviciosExternos = [
        mockServicioExterno,
        {
          id: 2,
          nombre: 'Centro de Imagenología',
          descripcion: 'Tomografías y resonancias magnéticas especializadas',
        },
        {
          id: 3,
          nombre: 'Laboratorio Patología',
          descripcion: 'Análisis histopatológicos y biopsias veterinarias',
        },
      ];

      mockRepositoryRead.find = jest.fn().mockResolvedValue(serviciosExternos);

      const resultado = await service.findAll();

      expect(resultado).toEqual(serviciosExternos);
      expect(resultado).toHaveLength(3);
      expect(mockRepositoryRead.find).toHaveBeenCalled();
    });

    it('debería retornar array vacío cuando no hay servicios externos', async () => {
      mockRepositoryRead.find = jest.fn().mockResolvedValue([]);

      const resultado = await service.findAll();

      expect(resultado).toEqual([]);
      expect(mockRepositoryRead.find).toHaveBeenCalled();
    });

    it('debería manejar servicios externos con descripciones largas', async () => {
      const serviciosConDescripcionLarga = [
        {
          ...mockServicioExterno,
          descripcion:
            'Centro especializado en diagnóstico veterinario avanzado que incluye análisis de sangre completos, estudios microbiológicos, análisis parasitológicos, pruebas hormonales y estudios genéticos para animales de compañía y exóticos',
        },
      ];

      mockRepositoryRead.find = jest
        .fn()
        .mockResolvedValue(serviciosConDescripcionLarga);

      const resultado = await service.findAll();

      expect(resultado).toHaveLength(1);
      expect(resultado[0].descripcion.length).toBeGreaterThan(100);
    });

    it('debería manejar servicios externos con nombres únicos', async () => {
      const serviciosVariados = [
        { id: 1, nombre: 'Lab A', descripcion: 'Descripción A' },
        { id: 2, nombre: 'Lab B', descripcion: 'Descripción B' },
        { id: 3, nombre: 'Lab C', descripcion: 'Descripción C' },
      ];

      mockRepositoryRead.find = jest.fn().mockResolvedValue(serviciosVariados);

      const resultado = await service.findAll();

      const nombres = resultado.map((servicio) => servicio.nombre);
      const nombresUnicos = [...new Set(nombres)];

      expect(nombres).toEqual(nombresUnicos);
      expect(resultado).toHaveLength(3);
    });
  });

  describe('findById', () => {
    it('debería retornar servicio externo cuando existe', async () => {
      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(mockServicioExterno);

      const resultado = await service.findById(1);

      expect(resultado).toEqual(mockServicioExterno);
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('debería lanzar HttpCustomException cuando servicio no existe', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.findById(999)).rejects.toThrow(HttpCustomException);
      await expect(service.findById(999)).rejects.toThrow(
        'Servicio Externo no encontrado',
      );
      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
      });
    });

    it('debería lanzar HttpCustomException cuando servicio es undefined', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(undefined);

      await expect(service.findById(999)).rejects.toThrow(HttpCustomException);
      await expect(service.findById(999)).rejects.toThrow(
        'Servicio Externo no encontrado',
      );
    });

    it('debería manejar IDs válidos grandes', async () => {
      const servicioConIdGrande = { ...mockServicioExterno, id: 99999 };

      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(servicioConIdGrande);

      const resultado = await service.findById(99999);

      expect(resultado).toEqual(servicioConIdGrande);
      expect(resultado.id).toBe(99999);
    });

    it('debería retornar servicio con descripción completa', async () => {
      const servicioCompleto = {
        ...mockServicioExterno,
        descripcion:
          'Descripción muy detallada del servicio externo disponible',
      };

      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(servicioCompleto);

      const resultado = await service.findById(1);

      expect(resultado.descripcion).toBe(servicioCompleto.descripcion);
      expect(resultado.descripcion.length).toBeGreaterThan(20);
    });
  });

  describe('create', () => {
    const createDto: RegistrarServicioExternoDto = {
      nombre: 'Nuevo Laboratorio',
      descripcion:
        'Laboratorio especializado en análisis veterinarios avanzados',
    };

    it('debería crear servicio externo exitosamente', async () => {
      const servicioCreado = { id: 1, ...createDto };

      mockRepositoryWrite.create = jest.fn().mockReturnValue(servicioCreado);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(servicioCreado);

      const resultado = await service.create(createDto);

      expect(resultado).toEqual(servicioCreado);
      expect(mockRepositoryWrite.create).toHaveBeenCalledWith(createDto);
      expect(mockRepositoryWrite.save).toHaveBeenCalledWith(servicioCreado);
    });

    it('debería manejar nombres con longitud mínima válida', async () => {
      const createDtoNombreMinimo = {
        nombre: 'Lab', // 3 caracteres (mínimo según validación)
        descripcion: 'Descripción válida del laboratorio',
      };

      const servicioCreado = { id: 1, ...createDtoNombreMinimo };

      mockRepositoryWrite.create = jest.fn().mockReturnValue(servicioCreado);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(servicioCreado);

      const resultado = await service.create(createDtoNombreMinimo);

      expect(resultado).toEqual(servicioCreado);
      expect(resultado.nombre).toBe('Lab');
      expect(resultado.nombre.length).toBe(3);
    });

    it('debería manejar nombres con longitud máxima válida', async () => {
      const nombreMaximo = 'A'.repeat(100); // 100 caracteres (máximo según validación)
      const createDtoNombreMaximo = {
        nombre: nombreMaximo,
        descripcion: 'Descripción del laboratorio con nombre largo',
      };

      const servicioCreado = { id: 1, ...createDtoNombreMaximo };

      mockRepositoryWrite.create = jest.fn().mockReturnValue(servicioCreado);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(servicioCreado);

      const resultado = await service.create(createDtoNombreMaximo);

      expect(resultado).toEqual(servicioCreado);
      expect(resultado.nombre.length).toBe(100);
    });

    it('debería manejar descripciones con longitud mínima válida', async () => {
      const createDtoDescripcionMinima = {
        nombre: 'Laboratorio Test',
        descripcion: 'Lab', // 3 caracteres (mínimo según validación)
      };

      const servicioCreado = { id: 1, ...createDtoDescripcionMinima };

      mockRepositoryWrite.create = jest.fn().mockReturnValue(servicioCreado);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(servicioCreado);

      const resultado = await service.create(createDtoDescripcionMinima);

      expect(resultado).toEqual(servicioCreado);
      expect(resultado.descripcion).toBe('Lab');
      expect(resultado.descripcion.length).toBe(3);
    });

    it('debería manejar descripciones con longitud máxima válida', async () => {
      const descripcionMaxima = 'D'.repeat(255); // 255 caracteres (máximo según validación)
      const createDtoDescripcionMaxima = {
        nombre: 'Laboratorio Test',
        descripcion: descripcionMaxima,
      };

      const servicioCreado = { id: 1, ...createDtoDescripcionMaxima };

      mockRepositoryWrite.create = jest.fn().mockReturnValue(servicioCreado);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(servicioCreado);

      const resultado = await service.create(createDtoDescripcionMaxima);

      expect(resultado).toEqual(servicioCreado);
      expect(resultado.descripcion.length).toBe(255);
    });

    it('debería preservar datos exactos durante la creación', async () => {
      const datosEspecificos = {
        nombre: 'Laboratorio Especializado en Patología',
        descripcion:
          'Centro de diagnóstico veterinario que ofrece servicios de histopatología, citología y análisis moleculares',
      };

      const servicioCreado = { id: 1, ...datosEspecificos };

      mockRepositoryWrite.create = jest.fn().mockReturnValue(servicioCreado);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(servicioCreado);

      const resultado = await service.create(datosEspecificos);

      expect(resultado.nombre).toBe(datosEspecificos.nombre);
      expect(resultado.descripcion).toBe(datosEspecificos.descripcion);
    });

    it('debería manejar caracteres especiales en nombre y descripción', async () => {
      const createDtoConCaracteresEspeciales = {
        nombre: 'Lab. Veterinario S.A. & Cía.',
        descripcion:
          'Análisis clínicos 24/7 - Resultados en línea (100% confiable)',
      };

      const servicioCreado = { id: 1, ...createDtoConCaracteresEspeciales };

      mockRepositoryWrite.create = jest.fn().mockReturnValue(servicioCreado);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(servicioCreado);

      const resultado = await service.create(createDtoConCaracteresEspeciales);

      expect(resultado).toEqual(servicioCreado);
      expect(resultado.nombre).toContain('&');
      expect(resultado.descripcion).toContain('24/7');
    });
  });

  describe('update', () => {
    const updateDto: Partial<RegistrarServicioExternoDto> = {
      nombre: 'Laboratorio Actualizado',
      descripcion: 'Nueva descripción del laboratorio',
    };

    it('debería actualizar servicio externo exitosamente', async () => {
      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(mockServicioExterno);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const resultado = await service.update(1, updateDto);

      expect(resultado).toEqual({
        message: 'Servicio Externo actualizado correctamente',
      });
      expect(mockRepositoryWrite.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, updateDto);
    });

    it('debería lanzar HttpCustomException cuando servicio no existe', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.update(999, updateDto)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.update(999, updateDto)).rejects.toThrow(
        'Servicio Externo no encontrado',
      );
      expect(mockRepositoryWrite.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
      });
      expect(mockRepositoryWrite.update).not.toHaveBeenCalled();
    });

    it('debería lanzar HttpCustomException cuando servicio es undefined', async () => {
      mockRepositoryWrite.findOne = jest.fn().mockResolvedValue(undefined);

      await expect(service.update(999, updateDto)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.update(999, updateDto)).rejects.toThrow(
        'Servicio Externo no encontrado',
      );
    });

    it('debería lanzar HttpCustomException cuando no se pudo actualizar', async () => {
      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(mockServicioExterno);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 0 });

      await expect(service.update(1, updateDto)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.update(1, updateDto)).rejects.toThrow(
        'No se pudo actualizar el servicio',
      );
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, updateDto);
    });

    it('debería actualizar solo el nombre cuando se proporciona', async () => {
      const updateSoloNombre = { nombre: 'Nuevo Nombre Laboratorio' };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(mockServicioExterno);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const resultado = await service.update(1, updateSoloNombre);

      expect(resultado).toEqual({
        message: 'Servicio Externo actualizado correctamente',
      });
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(
        1,
        updateSoloNombre,
      );
    });

    it('debería actualizar solo la descripción cuando se proporciona', async () => {
      const updateSoloDescripcion = {
        descripcion: 'Nueva descripción actualizada del servicio',
      };

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(mockServicioExterno);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const resultado = await service.update(1, updateSoloDescripcion);

      expect(resultado).toEqual({
        message: 'Servicio Externo actualizado correctamente',
      });
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(
        1,
        updateSoloDescripcion,
      );
    });

    it('debería manejar actualizaciones con datos vacíos parciales', async () => {
      const updateVacio = {};

      mockRepositoryWrite.findOne = jest
        .fn()
        .mockResolvedValue(mockServicioExterno);
      mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected: 1 });

      const resultado = await service.update(1, updateVacio);

      expect(resultado).toEqual({
        message: 'Servicio Externo actualizado correctamente',
      });
      expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, updateVacio);
    });

    it('debería manejar actualizaciones múltiples del mismo registro', async () => {
      const updates = [
        { nombre: 'Primer cambio' },
        { descripcion: 'Segunda actualización' },
        { nombre: 'Cambio final', descripcion: 'Descripción final' },
      ];

      for (const update of updates) {
        mockRepositoryWrite.findOne = jest
          .fn()
          .mockResolvedValue(mockServicioExterno);
        mockRepositoryWrite.update = jest
          .fn()
          .mockResolvedValue({ affected: 1 });

        const resultado = await service.update(1, update);

        expect(resultado).toEqual({
          message: 'Servicio Externo actualizado correctamente',
        });
        expect(mockRepositoryWrite.update).toHaveBeenCalledWith(1, update);
      }
    });

    it('debería validar que affected sea mayor que 0 para considerar éxito', async () => {
      const affectedValues = [1, 2, 5]; // Todos válidos

      for (const affected of affectedValues) {
        mockRepositoryWrite.findOne = jest
          .fn()
          .mockResolvedValue(mockServicioExterno);
        mockRepositoryWrite.update = jest.fn().mockResolvedValue({ affected });

        const resultado = await service.update(1, updateDto);

        expect(resultado).toEqual({
          message: 'Servicio Externo actualizado correctamente',
        });
      }
    });
  });
});
