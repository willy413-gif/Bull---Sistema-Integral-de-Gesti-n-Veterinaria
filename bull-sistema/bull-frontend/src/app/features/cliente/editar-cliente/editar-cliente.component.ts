import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { tipoDocumento, tipoEntidad } from '../../../commom/enums/tipos.enum';
import { RegistrarClienteDto } from '../dto/cliente.envios.dto';
import { ActivatedRoute, Router } from '@angular/router';
import { ClienteService } from '../../../services/cliente.service';
import Swal from 'sweetalert2';
import { estadoCliente } from '../../../commom/enums/estados.enum';

@Component({
  selector: 'app-editar-cliente',
  templateUrl: './editar-cliente.component.html',
  styleUrl: './editar-cliente.component.css'
})
export class EditarClienteComponent implements OnInit {

  public clienteForm!: FormGroup;
  public clienteId!: number;
  public clienteDatos!: RegistrarClienteDto;
  public loading: boolean = false;
  tipoDoc = tipoDocumento;

  get tipoDocOptions() {
    const tipoCliente = this.clienteForm?.get('tipoCliente')?.value;
    
    // Filtrar opciones según el tipo de cliente
    const todasLasOpciones = Object.entries(tipoDocumento).map(([key, value]) => ({
      key,
      value,
      label: key === 'DNI' ? 'DNI' :
             key === 'RUC' ? 'RUC' : key
    }));

    if (tipoCliente === tipoEntidad.JURIDICO) {
      // Solo RUC para persona jurídica
      return todasLasOpciones.filter(option => option.value === tipoDocumento.RUC);
    } else if (tipoCliente === tipoEntidad.NATURAL) {
      // Solo DNI para persona natural
      return todasLasOpciones.filter(option => option.value === tipoDocumento.DNI);
    }

    return todasLasOpciones;
  }

  get estadoOptions() {
      return Object.entries(estadoCliente).map(([key, value]) => ({
        key,
        value,
        label: key === 'ACTIVO' ? 'Activo' :
               key === 'INACTIVO' ? 'Inactivo' : key
      }));
  }

  get tipoClienteOptions() {
      return Object.entries(tipoEntidad).map(([key, value]) => ({
        key,
        value,
        label: key === 'NATURAL' ? 'Natural' :
               key === 'JURIDICO' ? 'Juridico' : key
      }));
  }

  constructor(
    private clienteService: ClienteService,
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder) {
  }
  ngOnInit(): void {
    this.inicializarFormulario();
    this.cargarDatosCliente();
  }

  inicializarFormulario() {
    this.clienteForm = this.fb.group({
      tipoDoc: [{ value: tipoDocumento.DNI, disabled: true }, Validators.required], // Deshabilitado para edición
      docIdentidad: ['', [Validators.required, this.validarDocumento.bind(this)]],
      nombre: ['', Validators.required],
      telefono: ['', [Validators.required, Validators.pattern('^[0-9]{9}$')]],
      correo: ['', [Validators.required, Validators.email]],
      direccion: ['', Validators.required],
      estado: ['', Validators.required],
      tipoCliente: [{ value: tipoEntidad.NATURAL, disabled: true }, Validators.required] // Deshabilitado para edición
    });

    // Escuchar cambios en el tipo de documento (aunque esté deshabilitado, para validación)
    this.clienteForm.get('tipoDoc')?.valueChanges.subscribe(() => {
      this.clienteForm.get('docIdentidad')?.updateValueAndValidity();
    });
  }  validarDocumento(control: any) {
    const tipoDoc = this.clienteForm?.get('tipoDoc')?.value;
    const documento = control.value;

    if (!documento) return null;

    if (tipoDoc === tipoDocumento.DNI) {
      // DNI: exactamente 8 dígitos
      if (!/^\d{8}$/.test(documento)) {
        return { dniInvalido: true };
      }
    } else if (tipoDoc === tipoDocumento.RUC) {
      // RUC: exactamente 11 dígitos
      if (!/^\d{11}$/.test(documento)) {
        return { rucInvalido: true };
      }
    }

    return null;
  }

  cargarDatosCliente(): void {
      this.clienteId = Number(this.route.snapshot.paramMap.get('id'));

      // Verificar si tenemos datos del state navigation
      const navigation = this.router.getCurrentNavigation();
      const state = navigation?.extras?.state || history.state;

      if (state && state['cliente']) {
        this.clienteDatos= state['cliente'];
        if (this.clienteDatos) {
          this.cargarFormularioConDatos(this.clienteDatos);
        }
      } else {
        this.cargarClientePorId();
      }
    }

  cargarClientePorId(): void {
      this.loading = true;
      this.clienteService.obtenerClientePorId(this.clienteId).subscribe({
        next: (cliente: RegistrarClienteDto) => {
          this.clienteDatos = cliente;
          this.cargarFormularioConDatos(cliente);
          this.loading = false;
        },
        error: (error: any) => {
          console.error('Error al cargar cliente:', error);
          this.loading = false;
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo cargar la información del cliente'
          }).then(() => {
            this.router.navigate(['/home/clientes/listarClientes']);
          });
        }
      });
  }

  cargarFormularioConDatos(cliente: RegistrarClienteDto): void {
    // Habilitar temporalmente los campos para cargar los datos
    this.clienteForm.get('tipoCliente')?.enable();
    this.clienteForm.get('tipoDoc')?.enable();
    
    this.clienteForm.patchValue({
      tipoDoc: cliente.tipoDoc,
      docIdentidad: cliente.docIdentidad,
      nombre: cliente.nombre,
      telefono: cliente.telefono,
      correo: cliente.correo,
      direccion: cliente.direccion,
      estado: cliente.estado,
      tipoCliente: cliente.tipoCliente
    });

    // Deshabilitar nuevamente los campos después de cargar los datos
    this.clienteForm.get('tipoCliente')?.disable();
    this.clienteForm.get('tipoDoc')?.disable();
  }

  // Método para verificar si un campo tiene errores
  hasError(field: string): boolean {
    const control = this.clienteForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  // Método para obtener el mensaje de error
  getErrorMessage(field: string): string {
    const control = this.clienteForm.get(field);
    if (control?.errors) {
      if (control.errors['required']) {
        return 'Este campo es obligatorio';
      }
      if (control.errors['pattern']) {
        if (field === 'telefono') {
          return 'El teléfono debe tener exactamente 9 dígitos';
        }
      }
      if (control.errors['email']) {
        return 'Ingrese un correo válido';
      }
      if (control.errors['dniInvalido']) {
        return 'El DNI debe tener exactamente 8 dígitos';
      }
      if (control.errors['rucInvalido']) {
        return 'El RUC debe tener exactamente 11 dígitos';
      }
    }
    return '';
  }

  // Método para obtener placeholder dinámico
  getPlaceholderDocumento(): string {
    const tipoDoc = this.clienteForm?.get('tipoDoc')?.value;
    if (tipoDoc === tipoDocumento.DNI) {
      return 'Ej: 12345678';
    } else if (tipoDoc === tipoDocumento.RUC) {
      return 'Ej: 20123456789';
    }
    return 'Ingrese el documento';
  }

  // Método para actualizar el cliente
  actualizarCliente(): void {
    if (this.clienteForm.valid && this.clienteDatos) {
      this.loading = true;

      // Incluir los valores de campos deshabilitados
      const datosActualizados = {
        ...this.clienteForm.getRawValue() // getRawValue incluye campos deshabilitados
      };

      this.clienteService.actualizarCliente(this.clienteId, datosActualizados).subscribe({
        next: (response: any) => {
          this.loading = false;
          Swal.fire({
            icon: 'success',
            title: 'Éxito',
            text: 'Cliente actualizado correctamente',
            timer: 2000,
            showConfirmButton: false
          }).then(() => {
            this.router.navigate(['/home/cliente/listar']);
          });
        },
        error: (error: any) => {
          this.loading = false;
          console.error('Error al actualizar cliente:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.error?.message || 'No se pudo actualizar el cliente'
          });
        }
      });
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      Object.keys(this.clienteForm.controls).forEach(key => {
        this.clienteForm.get(key)?.markAsTouched();
      });
    }
  }

  cancelar(): void {
    this.router.navigate(['/home/cliente/listar']);
  }

}
