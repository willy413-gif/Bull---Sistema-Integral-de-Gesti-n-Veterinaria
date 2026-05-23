import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarDetallesCompraComponent } from './listar-detalles-compra.component';

describe('ListarDetallesCompraComponent', () => {
  let component: ListarDetallesCompraComponent;
  let fixture: ComponentFixture<ListarDetallesCompraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ListarDetallesCompraComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListarDetallesCompraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
