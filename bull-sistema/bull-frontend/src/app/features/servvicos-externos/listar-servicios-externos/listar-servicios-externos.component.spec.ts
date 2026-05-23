import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarServiciosExternosComponent } from './listar-servicios-externos.component';

describe('ListarServiciosExternosComponent', () => {
  let component: ListarServiciosExternosComponent;
  let fixture: ComponentFixture<ListarServiciosExternosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ListarServiciosExternosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListarServiciosExternosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
