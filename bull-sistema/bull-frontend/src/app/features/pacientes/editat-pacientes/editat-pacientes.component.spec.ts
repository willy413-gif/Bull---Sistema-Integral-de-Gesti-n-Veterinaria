import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditatPacientesComponent } from './editat-pacientes.component';

describe('EditatPacientesComponent', () => {
  let component: EditatPacientesComponent;
  let fixture: ComponentFixture<EditatPacientesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EditatPacientesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditatPacientesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
