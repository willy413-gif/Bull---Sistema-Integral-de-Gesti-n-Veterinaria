import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditarProvedoresComponent } from './editar-provedores.component';

describe('EditarProvedoresComponent', () => {
  let component: EditarProvedoresComponent;
  let fixture: ComponentFixture<EditarProvedoresComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EditarProvedoresComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditarProvedoresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
