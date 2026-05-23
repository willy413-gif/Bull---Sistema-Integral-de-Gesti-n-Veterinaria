import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DetalleHistorialService } from '../../../services/detalle-historial.service';
import { TratamientoService } from '../../../services/tratamiento.service';
import { listarDetalleHistorialDto } from '../dto/paciente.respuestas.dto';
import Swal from 'sweetalert2';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DiagnosticoService } from '../../../services/diagnostico.service';
import { estadoTratamiento } from '../../../commom/enums/estados.enum';

@Component({
  selector: 'app-procesar-detalle-historial',
  templateUrl: './procesar-detalle-historial.component.html',
  styleUrl: './procesar-detalle-historial.component.css'
})
export class ProcesarDetalleHistorialComponent implements OnInit{

  public detalleId!: number;
  public pacienteId!: number;
  public detalle!:listarDetalleHistorialDto;
  public tratamientoForm!:FormGroup;
  public diagnosticoForm!:FormGroup;
  public detalleForm!:FormGroup;
  public editandoDiagnostico = false;
  public procesandoDetalle = false;

  ngOnInit(): void {
    this.cargarDetalle();
    this.inicializarFormularios();
  }


  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private diagnosticoService: DiagnosticoService,
    private detalleHistorialService: DetalleHistorialService,
    private tratamientoService: TratamientoService,
  ) { }


  cargarDetalle(): void {
    this.detalleId = Number(this.route.snapshot.paramMap.get('id'));
    this.pacienteId = Number(this.route.snapshot.paramMap.get('pacienteId'));
    this.detalleHistorialService.obtenerDetalleHistorial(this.detalleId).subscribe(detalle => {
      this.detalle = detalle;
      
      // Si existe diagnóstico, llenar el formulario para poder editarlo
      if (detalle.diagnostico) {
        this.diagnosticoForm.patchValue({
          diagnostico: detalle.diagnostico.diagnostico,
          sintomas: detalle.diagnostico.sintomas
        });
      }
      
      // Si existe receta, llenar el formulario de receta
      if (detalle.receta) {
        this.detalleForm.patchValue({
          receta: detalle.receta
        });
      }
      
      // Actualizar validaciones según el tipo de servicio
      this.actualizarValidacionReceta();
      this.actualizarValidacionDiagnostico();
    },
    error => {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message,
      })
    }
  );
  }

  inicializarFormularios(): void {
    this.tratamientoForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: ['', Validators.required],
      fechaInicio: ['', Validators.required],
      fechaFin: ['', Validators.required],
      idDetalleHistorial: [this.detalleId, Validators.required],
    });
    this.diagnosticoForm = this.fb.group({
      diagnostico: [''], // La validación será condicional según el tipo de cita
      sintomas: [''], // La validación será condicional según el tipo de cita
    });
    this.detalleForm = this.fb.group({
      receta: [''], // La validación será condicional según el tipo de cita
    });
  }

  private actualizarValidacionReceta(): void {
    if (this.detalle && this.esServicioClinico()) {
      // Para servicios clínicos, la receta es obligatoria
      this.detalleForm.get('receta')?.setValidators([Validators.required]);
    } else {
      // Para otros servicios, la receta es opcional
      this.detalleForm.get('receta')?.clearValidators();
    }
    this.detalleForm.get('receta')?.updateValueAndValidity();
  }

  private actualizarValidacionDiagnostico(): void {
    if (this.detalle && this.esServicioClinico()) {
      // Para servicios clínicos, el diagnóstico es obligatorio
      this.diagnosticoForm.get('diagnostico')?.setValidators([Validators.required]);
      this.diagnosticoForm.get('sintomas')?.setValidators([Validators.required]);
    } else {
      // Para otros servicios, el diagnóstico es opcional
      this.diagnosticoForm.get('diagnostico')?.clearValidators();
      this.diagnosticoForm.get('sintomas')?.clearValidators();
    }
    this.diagnosticoForm.get('diagnostico')?.updateValueAndValidity();
    this.diagnosticoForm.get('sintomas')?.updateValueAndValidity();
  }

  agregarTratamiento(): void {
    if (this.tratamientoForm.valid) {
      const tratamientoData = {
        ...this.tratamientoForm.value,
        idDetalleHistorial: this.detalleId
      };

      this.tratamientoService.registrarTratamiento(tratamientoData).subscribe({
        next: (response) => {
          Swal.fire({
            icon: 'success',
            title: 'Éxito',
            text: response.mensaje,
          });
          this.tratamientoForm.reset();
          this.cargarDetalle(); // Recargar para mostrar el nuevo tratamiento
        },
        error: (error) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo agregar el tratamiento',
          });
        }
      });
    } else {
      this.marcarCamposComoTocados(this.tratamientoForm);
    }
  }

  private marcarCamposComoTocados(form: FormGroup): void {
    Object.keys(form.controls).forEach(key => {
      const control = form.get(key);
      control?.markAsTouched();
    });
  }

  volverAlHistorial(): void {
    this.router.navigate(['/home/paciente/historial', this.pacienteId]);
  }

  // Getters para validación de formularios
  get nombreTratamiento() { return this.tratamientoForm.get('nombre'); }
  get descripcionTratamiento() { return this.tratamientoForm.get('descripcion'); }
  get fechaInicio() { return this.tratamientoForm.get('fechaInicio'); }
  get fechaFin() { return this.tratamientoForm.get('fechaFin'); }

  get diagnosticoTexto() { return this.diagnosticoForm.get('diagnostico'); }
  get sintomas() { return this.diagnosticoForm.get('sintomas'); }

  editarDiagnostico(): void {
    this.editandoDiagnostico = true;
  }

  cancelarEdicionDiagnostico(): void {
    this.editandoDiagnostico = false;
    // Restaurar valores originales si existe el diagnóstico
    if (this.detalle?.diagnostico) {
      this.diagnosticoForm.patchValue({
        diagnostico: this.detalle.diagnostico.diagnostico,
        sintomas: this.detalle.diagnostico.sintomas
      });
    } else {
      this.diagnosticoForm.reset();
    }
  }

  guardarDiagnostico(): void {
    if (this.diagnosticoForm.valid) {
      const detalleId = this.detalleId;
      const data = this.diagnosticoForm.value;

      // Si ya existe un diagnóstico, usamos el método de editar
      if (this.detalle?.diagnostico && this.editandoDiagnostico) {
        this.diagnosticoService.editarDiagnostico(detalleId, data).subscribe({
          next: (response: any) => {
            Swal.fire({
              icon: 'success',
              title: 'Éxito',
              text: 'Diagnóstico actualizado correctamente',
            });
            this.editandoDiagnostico = false;
            this.cargarDetalle();
          },
          error: (error: any) => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: error?.error?.message || 'Error al actualizar el diagnóstico',
            });
          }
        });
      } else {
        // Si no existe diagnóstico, usamos el método de agregar
        this.diagnosticoService.agregarDiagnostico(detalleId, data).subscribe({
          next: (response: any) => {
            Swal.fire({
              icon: 'success',
              title: 'Éxito',
              text: 'Diagnóstico agregado correctamente',
            });
            this.editandoDiagnostico = false;
            this.cargarDetalle();
          },
          error: (error: any) => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: error?.error?.message || 'Error al agregar el diagnóstico',
            });
          }
        });
      }
    } else {
      this.marcarCamposComoTocados(this.diagnosticoForm);
    }
  }

  procesarDetalleHistorial(): void {
    if (this.detalleForm.valid) {
      this.procesandoDetalle = true;
      const detalleData = this.detalleForm.value.receta;

      this.detalleHistorialService.procesarDetalleHistorial(this.detalleId, detalleData).subscribe({
        next: (response) => {
          this.procesandoDetalle = false;
          Swal.fire({
            icon: 'success',
            title: '¡Detalle Procesado Exitosamente!',
            text: response.mensaje,
            confirmButtonText: 'Volver al Historial'
          }).then(() => {
            this.volverAlHistorial();
          });
        },
        error: (error) => {
          this.procesandoDetalle = false;
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error?.error?.message || 'Error al procesar el detalle del historial',
          });
        }
      });
    } else {
      this.marcarCamposComoTocados(this.detalleForm);
    }
  }

  // Getter para validación del formulario de detalle
  get receta() { return this.detalleForm.get('receta'); }
  get observaciones() { return this.detalleForm.get('observaciones'); }
  get recomendaciones() { return this.detalleForm.get('recomendaciones'); }

  // Verificar si se puede procesar el detalle
  get puedeProcesamarDetalle(): boolean {
    if (this.esServicioClinico()) {
      // Para servicios clínicos: debe tener diagnóstico
      return !!(this.detalle?.diagnostico);
    } else {
      // Para servicios estéticos/alquiler: siempre se puede procesar
      return true;
    }
  }

  // Verificar si el detalle está completo para procesar
  get detalleCompleto(): boolean {
    if (this.esServicioClinico()) {
      // Para servicios clínicos: necesita diagnóstico y tratamientos
      return !!(this.detalle?.diagnostico && this.detalle?.tratamientos && this.detalle.tratamientos.length > 0);
    } else {
      // Para otros servicios: siempre está completo (todo es opcional)
      return true;
    }
  }

  // Verificar si es un servicio clínico
  esServicioClinico(): boolean {
    return this.detalle?.cita?.tipoCita?.tipo === 'Clínico';
  }

  // Verificar si la receta es obligatoria
  get recetaObligatoria(): boolean {
    return this.esServicioClinico();
  }

  // Verificar si el diagnóstico es obligatorio
  get diagnosticoObligatorio(): boolean {
    return this.esServicioClinico();
  }

  // Método dinámico para obtener la clase CSS del estado del tratamiento
  obtenerClaseEstadoTratamiento(estado: string): string {
    switch (estado) {
      case estadoTratamiento.EN_PROGRESO:
        return 'badge-success'; // Verde
      case estadoTratamiento.COMPLETADO:
        return 'badge-secondary'; // Gris
      case estadoTratamiento.CANCELADO:
        return 'badge-danger'; // Rojo
      default:
        return 'badge-secondary'; // Por defecto gris
    }
  }

  // Exponer el enum para usar en el template
  estadoTratamiento = estadoTratamiento;
}
