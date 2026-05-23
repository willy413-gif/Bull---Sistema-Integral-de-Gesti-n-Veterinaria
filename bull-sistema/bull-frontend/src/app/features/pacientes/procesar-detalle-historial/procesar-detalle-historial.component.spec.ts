import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcesarDetalleHistorialComponent } from './procesar-detalle-historial.component';

describe('ProcesarDetalleHistorialComponent', () => {
  let component: ProcesarDetalleHistorialComponent;
  let fixture: ComponentFixture<ProcesarDetalleHistorialComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProcesarDetalleHistorialComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProcesarDetalleHistorialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
