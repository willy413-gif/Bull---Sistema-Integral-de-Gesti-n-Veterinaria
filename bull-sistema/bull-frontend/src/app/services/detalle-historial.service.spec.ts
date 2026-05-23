import { TestBed } from '@angular/core/testing';

import { DetalleHistorialService } from './detalle-historial.service';

describe('DetalleHistorialService', () => {
  let service: DetalleHistorialService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DetalleHistorialService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
