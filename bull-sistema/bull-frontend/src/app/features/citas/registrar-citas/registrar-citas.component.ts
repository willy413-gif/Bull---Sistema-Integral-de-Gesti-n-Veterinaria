import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CitasService } from '../../../services/citas.service';
import { ServiciosService } from '../../../services/servicios.service';
import { PacientesService } from '../../../services/pacientes.service';
import { ListarServicoDto } from '../../oferta/dto/oferta.repuesta.dto';
import { listarPacientes } from '../../pacientes/dto/paciente.respuestas.dto';
import { registrarCitaDto } from '../dto/citas.envio.dto';
import { TipoServicio } from '../../../commom/enums/tipos.enum';
import { estadoCita, estadoServicio } from '../../../commom/enums/estados.enum';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-registrar-citas',
  templateUrl: './registrar-citas.component.html',
  styleUrl: './registrar-citas.component.css'
})
export class RegistrarCitasComponent implements OnInit {

  public citaForm!: FormGroup;
  private pacienteId!: number;
  public pacienteDatos!: listarPacientes;
  public serviciosMedicos: ListarServicoDto[] = [];
  public cargando = false;
  public guardando = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private citasService: CitasService,
    private serviciosService: ServiciosService,
    private pacientesService: PacientesService,
    private fb: FormBuilder
  ) {
    this.inicializarFormulario();
  }

  ngOnInit(): void {
    this.cargarServicios();
    this.verificarNavegacion();
  }

  private inicializarFormulario(): void {
    this.citaForm = this.fb.group({
      fechaProgramada: ['', [Validators.required]],
      horaProgramada: ['', [Validators.required]],
      tipoCita: ['', [Validators.required]],
      observaciones: ['']
    });
  }

  private verificarNavegacion(): void {
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state || history.state;

    if (state && state['paciente']) {
      this.pacienteDatos = state['paciente'];
      console.log('Datos del paciente recibidos:', this.pacienteDatos);
    } else {
      // Si no hay datos del paciente, redirigir a la lista de pacientes
      Swal.fire({
        icon: 'warning',
        title: 'Acceso inválido',
        text: 'Debe seleccionar un paciente primero',
        confirmButtonColor: '#dc3545'
      }).then(() => {
        this.router.navigate(['/home/paciente/listar']);
      });
    }
  }

  private cargarServicios(): void {
    this.cargando = true;
    this.serviciosService.listarServicios().subscribe({
      next: (servicios) => {
        // Filtrar solo servicios médicos activos
        this.serviciosMedicos = servicios.filter(servicio => {
          const estaActivo = servicio.estado?.toLowerCase() === 'activo';
          return estaActivo;
        });

        console.log('Servicios médicos cargados:', this.serviciosMedicos.length);
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar servicios:', error);
        this.cargando = false;
        this.serviciosMedicos = [];
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudieron cargar los servicios médicos'
        });
      }
    });
  }

  public registrarCita(): void {
    if (this.citaForm.invalid || !this.pacienteDatos) {
      this.marcarCamposComoTocados();
      return;
    }

    this.guardando = true;
    const formValues = this.citaForm.value;

    const citaData: registrarCitaDto = {
      fechaProgramada: new Date(formValues.fechaProgramada),
      horaProgramada: formValues.horaProgramada,
      estado: estadoCita.PROGRAMADA,
      pacienteId: this.pacienteDatos.id,
      tipoCita: parseInt(formValues.tipoCita),
      encargado: null // Por ahora null, se puede asignar después
    };

    this.citasService.registrarCita(citaData).subscribe({
      next: (response) => {
        Swal.fire({
          icon: 'success',
          title: 'Cita registrada',
          text: response.mensaje || 'La cita ha sido registrada exitosamente',
          showConfirmButton: true,
          confirmButtonColor: '#28a745'
        }).then(() => {
          this.router.navigate(['/home/citas/listar']);
        });
      },
      error: (error) => {
        console.error('Error al registrar cita:', error);
        this.guardando = false;
        Swal.fire({
          icon: 'error',
          title: 'Error al registrar',
          text: error?.error?.message || 'No se pudo registrar la cita. Intente nuevamente.',
          confirmButtonColor: '#dc3545'
        });
      }
    });
  }

  private marcarCamposComoTocados(): void {
    Object.keys(this.citaForm.controls).forEach(key => {
      this.citaForm.get(key)?.markAsTouched();
    });
  }

  public cancelar(): void {
    Swal.fire({
      title: '¿Cancelar registro?',
      text: 'Se perderán todos los datos ingresados',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'Continuar editando'
    }).then((result) => {
      if (result.isConfirmed) {
        this.router.navigate(['/home/paciente/listar']);
      }
    });
  }

  // Getters para validación en el template
  get fechaProgramada() { return this.citaForm.get('fechaProgramada'); }
  get horaProgramada() { return this.citaForm.get('horaProgramada'); }
  get tipoCita() { return this.citaForm.get('tipoCita'); }

  // Método para obtener la fecha mínima (hoy)
  get fechaMinima(): string {
    const hoy = new Date();
    return hoy.toISOString().split('T')[0];
  }

  // Método para formatear el precio del servicio
  formatearPrecio(precio: number): string {
    return `S/. ${precio.toFixed(2)}`;
  }

  // TrackBy function para mejorar el rendimiento del *ngFor
  trackByServicioId(index: number, servicio: ListarServicoDto): number {
    return servicio.id;
  }

}
