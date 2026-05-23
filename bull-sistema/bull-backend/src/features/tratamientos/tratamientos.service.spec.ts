import { Test, TestingModule } from '@nestjs/testing';
import { TratamientosService } from './tratamientos.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Tratamiento } from './entity/tratamiento.entity';
import { MockRepository } from '@/test-helpers/mock-repository';

describe('TratamientosService', () => {
  let service: TratamientosService;
  let tratamientoReadRepo: MockRepository<Tratamiento>;
  let tratamientoWriteRepo: MockRepository<Tratamiento>;

  beforeEach(async () => {
    tratamientoReadRepo = new MockRepository<Tratamiento>();
    tratamientoWriteRepo = new MockRepository<Tratamiento>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TratamientosService,
        {
          provide: getRepositoryToken(Tratamiento, 'read'),
          useValue: tratamientoReadRepo,
        },
        {
          provide: getRepositoryToken(Tratamiento, 'write'),
          useValue: tratamientoWriteRepo,
        },
      ],
    }).compile();

    service = module.get<TratamientosService>(TratamientosService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });
});
