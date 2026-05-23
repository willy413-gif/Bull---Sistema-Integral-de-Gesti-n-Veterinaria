/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/unbound-method */
import { Test, TestingModule } from '@nestjs/testing';
import { PacienteService } from './paciente.service';
import { Paciente } from './entity/paciente.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MockRepository } from '@/test-helpers/mock-repository';
import { HttpCustomException } from '@/common/exceptions/http-custom.exception';
import { crearPacienteDto } from './dto/peticiones.pacientes.dto';
import { Sexo } from '@/common/enums/personas.enum';
import { estadoPaciente } from '@/common/enums/estados.enum';
import { Raza } from './tipo-raza/entity/raza.entity';
import { Cliente } from '../cliente/entity/cliente.entity';
import { Historial } from '../historial/entity/historial.entity';
import { TipoAnimal } from './tipo-paciente/entity/tipoAnimal.entity';
import { SexoPaciente } from '@/common/enums/tipos.enum';

describe('PacienteService', () => {
  let service: PacienteService;
  let mockRepositoryRead: MockRepository<Paciente>;
  let mockRepositoryWrite: MockRepository<Paciente>;

  const mockTipoAnimal: Partial<TipoAnimal> = {
    id: 1,
    nombre: 'Canino',
  };

  const mockRaza: Partial<Raza> = {
    id: 1,
    nombre: 'Pastor Alemán',
    descripcion: 'Raza de perro grande',
    tipoAnimal: mockTipoAnimal as TipoAnimal,
  };

  const mockCliente: Partial<Cliente> = {
    id: 1,
    nombre: 'Juan Pérez',
  };

  const mockHistorial: Partial<Historial> = {
    id: 1,
    codigo: 'H001',
    fechaCreacion: new Date('2023-01-01'),
  };

  const mockPaciente: Partial<Paciente> = {
    id: 1,
    codigo: 'M0001',
    nombre: 'Firulais',
    fechaNacimiento: new Date('2020-05-15'),
    fechaRegistro: new Date('2023-01-01'),
    sexo: SexoPaciente.MACHO, // Usando MACHO como placeholder
    estado: estadoPaciente.ACTIVO,
    raza: mockRaza as Raza,
    cliente: mockCliente as Cliente,
    historial: mockHistorial as Historial,
  };

  beforeEach(async () => {
    mockRepositoryRead = new MockRepository<Paciente>();
    mockRepositoryWrite = new MockRepository<Paciente>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PacienteService,
        {
          provide: getRepositoryToken(Paciente, 'read'),
          useValue: mockRepositoryRead,
        },
        {
          provide: getRepositoryToken(Paciente, 'write'),
          useValue: mockRepositoryWrite,
        },
      ],
    }).compile();

    service = module.get<PacienteService>(PacienteService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('debería retornar todos los pacientes con información completa', async () => {
      const pacientes = [
        mockPaciente,
        {
          ...mockPaciente,
          id: 2,
          codigo: 'M0002',
          nombre: 'Michi',
          sexo: Sexo.FEMENINO,
        },
      ];

      mockRepositoryRead.find = jest.fn().mockResolvedValue(pacientes);

      const result = await service.findAll();

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 1,
        codigo: 'M0001',
        nombre: 'Firulais',
        fechaNacimiento: new Date('2020-05-15'),
        fechaRegistro: new Date('2023-01-01'),
        estado: estadoPaciente.ACTIVO,
        sexo: Sexo.OTRO,
        animal: mockRaza,
        dueno: {
          id: 1,
          nombre: 'Juan Pérez',
        },
        historial: mockHistorial,
      });

      expect(mockRepositoryRead.find).toHaveBeenCalledWith({
        relations: ['raza', 'raza.tipoAnimal', 'cliente', 'historial'],
      });
    });

    it('debería manejar pacientes sin cliente o historial', async () => {
      const pacienteSinRelaciones = {
        ...mockPaciente,
        cliente: null,
        historial: null,
      };

      mockRepositoryRead.find = jest
        .fn()
        .mockResolvedValue([pacienteSinRelaciones]);

      const result = await service.findAll();

      expect(result[0].dueno).toEqual({
        id: undefined,
        nombre: undefined,
      });
      expect(result[0].historial).toBeNull();
    });

    it('debería retornar array vacío cuando no existen pacientes', async () => {
      mockRepositoryRead.find = jest.fn().mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });

    it('debería manejar múltiples pacientes con diferentes estados', async () => {
      const pacientes = [
        { ...mockPaciente, estado: estadoPaciente.ACTIVO },
        {
          ...mockPaciente,
          id: 2,
          estado: estadoPaciente.BAJA,
          nombre: 'Inactive Pet',
        },
      ];

      mockRepositoryRead.find = jest.fn().mockResolvedValue(pacientes);

      const result = await service.findAll();

      expect(result[0].estado).toBe(estadoPaciente.ACTIVO);
      expect(result[1].estado).toBe(estadoPaciente.BAJA);
    });
  });

  describe('findOne', () => {
    it('debería retornar paciente cuando existe', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockPaciente);

      const result = await service.findOne(1);

      expect(result).toEqual({
        id: 1,
        codigo: 'M0001',
        nombre: 'Firulais',
        fechaNacimiento: new Date('2020-05-15'),
        fechaRegistro: new Date('2023-01-01'),
        estado: estadoPaciente.ACTIVO,
        sexo: Sexo.OTRO,
        animal: mockRaza,
        dueno: {
          id: 1,
          nombre: 'Juan Pérez',
        },
        historial: mockHistorial,
      });

      expect(mockRepositoryRead.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['raza', 'raza.tipoAnimal', 'cliente', 'historial'],
      });
    });

    it('debería lanzar error cuando el paciente no se encuentra en findOne', async () => {
      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(HttpCustomException);
      await expect(service.findOne(999)).rejects.toThrow(
        'Paciente no encontrado',
      );
    });

    it('debería manejar paciente sin relaciones opcionales', async () => {
      const pacienteSinHistorial = {
        ...mockPaciente,
        historial: null,
      };

      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValue(pacienteSinHistorial);

      const result = await service.findOne(1);

      expect(result.historial).toBeNull();
    });
  });

  describe('crearPaciente', () => {
    it('debería crear paciente exitosamente', async () => {
      const crearDto: crearPacienteDto = {
        nombre: 'Nuevo Paciente',
        fechaNacimiento: '2023-01-15',
        sexo: SexoPaciente.MACHO, // MACHO placeholder
        razaId: 1,
        clienteId: 1,
      };

      const nuevoPaciente = {
        id: 3,
        codigo: 'M0003',
        ...crearDto,
        fechaRegistro: new Date(),
        estado: estadoPaciente.ACTIVO,
      };

      // Mock para generarCodigoPaciente
      mockRepositoryRead.find = jest.fn().mockResolvedValue([{ id: 2 }]);
      mockRepositoryWrite.create = jest.fn().mockReturnValue(nuevoPaciente);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(nuevoPaciente);

      const result = await service.crearPaciente(crearDto);

      expect(result).toEqual({
        mensaje: 'Paciente registrado exitosamente',
      });

      expect(mockRepositoryWrite.create).toHaveBeenCalledWith({
        codigo: 'M0003',
        nombre: 'Nuevo Paciente',
        fechaNacimiento: new Date('2023-01-15'),
        fechaRegistro: expect.any(Date),
        sexo: Sexo.OTRO,
        estado: estadoPaciente.ACTIVO,
        raza: { id: 1 },
        cliente: { id: 1 },
      });

      expect(mockRepositoryWrite.save).toHaveBeenCalledWith(nuevoPaciente);
    });

    it('debería manejar diferentes valores de sexo', async () => {
      const crearDtoHembra: crearPacienteDto = {
        nombre: 'Paciente Hembra',
        fechaNacimiento: '2023-03-01',
        sexo: SexoPaciente.HEMBRA,
        razaId: 1,
        clienteId: 1,
      };

      mockRepositoryRead.find = jest.fn().mockResolvedValue([{ id: 5 }]);
      mockRepositoryWrite.create = jest.fn().mockReturnValue({});
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({});

      await service.crearPaciente(crearDtoHembra);

      expect(mockRepositoryWrite.create).toHaveBeenCalledWith(
        expect.objectContaining({
          sexo: SexoPaciente.HEMBRA,
        }),
      );
    });
  });

  describe('updatePaciente', () => {
    it('debería actualizar paciente exitosamente', async () => {
      const updateDto: Partial<crearPacienteDto> = {
        nombre: 'Nombre Actualizado',
        razaId: 2,
      };

      const pacienteActualizado = {
        ...mockPaciente,
        nombre: 'Nombre Actualizado',
        raza: { id: 2 },
      };

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockPaciente);
      mockRepositoryWrite.merge = jest
        .fn()
        .mockReturnValue(pacienteActualizado);
      mockRepositoryWrite.save = jest
        .fn()
        .mockResolvedValue(pacienteActualizado);

      const result = await service.updatePaciente(1, updateDto);

      expect(result).toEqual(pacienteActualizado);
      // Verificar que se guardó el paciente actualizado
      expect(mockRepositoryWrite.save).toHaveBeenCalled();
    });

    it('debería lanzar error cuando el paciente no se encuentra en update', async () => {
      const updateDto = { nombre: 'Test' };

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.updatePaciente(999, updateDto)).rejects.toThrow(
        HttpCustomException,
      );
      await expect(service.updatePaciente(999, updateDto)).rejects.toThrow(
        'Paciente no encontrado',
      );
    });

    it('debería actualizar código cuando se proporciona y está disponible', async () => {
      const updateDto = { codigo: 'NEW01' };

      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValueOnce(mockPaciente) // Para verificar existencia
        .mockResolvedValueOnce(null); // Para verificar que el código no existe

      mockRepositoryWrite.merge = jest.fn().mockReturnValue({
        ...mockPaciente,
        codigo: 'NEW01',
      });
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({});

      await service.updatePaciente(1, updateDto);

      expect(mockRepositoryRead.findOne).toHaveBeenNthCalledWith(2, {
        where: { codigo: 'NEW01' },
      });
    });

    it('debería lanzar error cuando el código ya existe', async () => {
      const updateDto = { codigo: 'EXIST' };
      const existingPaciente = { id: 2, codigo: 'EXIST' };

      // Configurar correctamente los mocks secuenciales
      mockRepositoryRead.findOne = jest
        .fn()
        .mockResolvedValueOnce(mockPaciente) // Primera llamada: buscar el paciente a actualizar
        .mockResolvedValueOnce(existingPaciente); // Segunda llamada: verificar si el nuevo código ya existe

      await expect(service.updatePaciente(1, updateDto)).rejects.toThrow(
        'Ya existe un paciente con este código',
      );
    });

    it('debería actualizar tanto clienteId como razaId cuando se proporcionan', async () => {
      const updateDto = { clienteId: 5, razaId: 3 };

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockPaciente);
      mockRepositoryWrite.merge = jest.fn().mockReturnValue({});
      mockRepositoryWrite.save = jest.fn().mockResolvedValue({});

      await service.updatePaciente(1, updateDto);

      // Verificar que se usó merge correctamente
      expect(mockRepositoryWrite.merge).toHaveBeenCalledWith(mockPaciente, {
        clienteId: 5,
        razaId: 3,
        cliente: { id: 5 },
        raza: { id: 3 },
      });
      expect(mockRepositoryWrite.save).toHaveBeenCalled();
    });

    it('no debería actualizar código cuando es igual al existente', async () => {
      const updateDto = { codigo: 'M0001' }; // Same as existing

      mockRepositoryRead.findOne = jest.fn().mockResolvedValue(mockPaciente);
      mockRepositoryWrite.merge = jest.fn().mockReturnValue(mockPaciente);
      mockRepositoryWrite.save = jest.fn().mockResolvedValue(mockPaciente);

      await service.updatePaciente(1, updateDto);

      // Should not check for codigo existence since it's the same
      expect(mockRepositoryRead.findOne).toHaveBeenCalledTimes(1);
    });
  });

  describe('generarCodigoPaciente', () => {
    it('debería generar siguiente código basado en el último ID de paciente', async () => {
      const ultimoPaciente = [{ id: 5 }];
      mockRepositoryRead.find = jest.fn().mockResolvedValue(ultimoPaciente);

      const resultado = await service.generarCodigoPaciente();

      expect(resultado).toBe('M0006');
      expect(mockRepositoryRead.find).toHaveBeenCalledWith({
        order: { id: 'DESC' },
        take: 1,
      });
    });

    it('debería generar M0001 cuando no existen pacientes', async () => {
      mockRepositoryRead.find = jest.fn().mockResolvedValue([]);

      const resultado = await service.generarCodigoPaciente();

      expect(resultado).toBe('M0001');
    });

    it('debería manejar números de ID grandes correctamente', async () => {
      const ultimoPaciente = [{ id: 999 }];
      mockRepositoryRead.find = jest.fn().mockResolvedValue(ultimoPaciente);

      const resultado = await service.generarCodigoPaciente();

      expect(resultado).toBe('M1000');
    });

    it('debería rellenar con ceros correctamente para números pequeños', async () => {
      const ultimoPaciente = [{ id: 1 }];
      mockRepositoryRead.find = jest.fn().mockResolvedValue(ultimoPaciente);

      const resultado = await service.generarCodigoPaciente();

      expect(resultado).toBe('M0002');
    });

    it('debería manejar ID 9999 y más allá', async () => {
      const ultimoPaciente = [{ id: 9999 }];
      mockRepositoryRead.find = jest.fn().mockResolvedValue(ultimoPaciente);

      const resultado = await service.generarCodigoPaciente();

      expect(resultado).toBe('M10000');
    });
  });
});
