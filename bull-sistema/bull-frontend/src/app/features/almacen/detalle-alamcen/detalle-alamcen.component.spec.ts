import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetalleAlmacenComponent } from './detalle-alamcen.component';

describe('DetalleAlamcenComponent', () => {
  let component: DetalleAlmacenComponent;
  let fixture: ComponentFixture<DetalleAlmacenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DetalleAlmacenComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetalleAlmacenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
