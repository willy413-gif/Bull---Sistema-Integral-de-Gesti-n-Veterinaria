import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ClienteService } from '../../../services/cliente.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { estadoCliente } from '../../../commom/enums/estados.enum';
import { tipoDocumento, tipoEntidad } from '../../../commom/enums/tipos.enum';
import Swal from 'sweetalert2';
import { ReniecService } from '../../../services/reniec.service';

@Component({
  selector: 'app-registrar-cliente',
  templateUrl: './registrar-cliente.component.html',
  styleUrls: ['./registrar-cliente.component.css']
})
export class RegistrarClienteComponent implements OnInit {

  clienteForm!: FormGroup;
  tipoDoc = tipoDocumento;
  consultandoDni = false;
  consultandoRuc = false;
  nombreAutoLlenado = false;
  direccionAutoLlenada = false;

  get tipoDocOptions() {
    const tipoCliente = this.clienteForm?.get('tipoCliente')?.value;

    // Filtrar opciones según el tipo de cliente
    const todasLasOpciones = Object.entries(this.tipoDoc).map(([key, value]) => ({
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
    private fb: FormBuilder,
    private router: Router,
    private clienteService: ClienteService,
    private reniecService: ReniecService,
  ) { }

  ngOnInit(): void {
    this.inicializarFormulario();
  }

  inicializarFormulario() {
    this.clienteForm = this.fb.group({
      tipoDoc: [tipoDocumento.DNI, Validators.required], // Inicia con DNI por defecto
      docIdentidad: ['', [Validators.required, this.validarDocumento.bind(this)]],
      nombre: ['', Validators.required],
      telefono: ['', [Validators.required, Validators.pattern('^[0-9]{9}$')]],
      correo: ['', [Validators.required, Validators.email]],
      direccion: ['', Validators.required],
      estado: ['', Validators.required],
      tipoCliente: [tipoEntidad.NATURAL, Validators.required] // Inicia con Natural por defecto
    });

    // Escuchar cambios en el tipo de cliente para ajustar el tipo de documento
    this.clienteForm.get('tipoCliente')?.valueChanges.subscribe(tipoCliente => {
      if (tipoCliente === tipoEntidad.JURIDICO) {
        // Si es jurídico, solo puede ser RUC
        this.clienteForm.get('tipoDoc')?.setValue(tipoDocumento.RUC);
      } else if (tipoCliente === tipoEntidad.NATURAL) {
        // Si es natural, solo puede ser DNI
        this.clienteForm.get('tipoDoc')?.setValue(tipoDocumento.DNI);
      }
      // Limpiar el campo de documento cuando cambie el tipo
      this.clienteForm.get('docIdentidad')?.setValue('');
      this.clienteForm.get('docIdentidad')?.updateValueAndValidity();
      
      // Resetear variables de estado
      this.consultandoDni = false;
      this.consultandoRuc = false;
      this.nombreAutoLlenado = false;
      this.direccionAutoLlenada = false;
    });

    // Escuchar cambios en el tipo de documento
    this.clienteForm.get('tipoDoc')?.valueChanges.subscribe(() => {
      this.clienteForm.get('docIdentidad')?.updateValueAndValidity();
    });

    // Escuchar cambios en el documento de identidad para consulta automática
    this.clienteForm.get('docIdentidad')?.valueChanges.subscribe(documento => {
      const tipoDoc = this.clienteForm.get('tipoDoc')?.value;
      
      if (documento && tipoDoc === tipoDocumento.DNI) {
        // Si es DNI y tiene exactamente 8 dígitos, consultar automáticamente
        if (/^\d{8}$/.test(documento) && !this.consultandoDni) {
          this.consultarDniAutomatico(documento);
        }
      } else if (documento && tipoDoc === tipoDocumento.RUC) {
        // Si es RUC y tiene exactamente 11 dígitos, consultar automáticamente
        if (/^\d{11}$/.test(documento) && !this.consultandoRuc) {
          this.consultarRucAutomatico(documento);
        }
      } else {
        // Si se cambia el documento, resetear el estado
        this.nombreAutoLlenado = false;
        this.direccionAutoLlenada = false;
      }
    });

    // Escuchar cambios en el campo nombre para detectar edición manual
    this.clienteForm.get('nombre')?.valueChanges.subscribe(() => {
      // Si el usuario edita manualmente el nombre, marcar que ya no es auto-llenado
      if (!this.consultandoDni && !this.consultandoRuc) {
        this.nombreAutoLlenado = false;
      }
    });

    // Escuchar cambios en el campo dirección para detectar edición manual
    this.clienteForm.get('direccion')?.valueChanges.subscribe(() => {
      // Si el usuario edita manualmente la dirección, marcar que ya no es auto-llenada
      if (!this.consultandoRuc) {
        this.direccionAutoLlenada = false;
      }
    });
  }

  // Validador personalizado para documentos
  validarDocumento(control: any) {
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
      return 'Ej: 12345678 (se consulta automáticamente)';
    } else if (tipoDoc === tipoDocumento.RUC) {
      return 'Ej: 20123456789 (se consulta automáticamente)';
    }
    return 'Ingrese el documento';
  }

  // Método para consultar DNI automáticamente y llenar el nombre
  consultarDniAutomatico(dni: string) {
    this.consultandoDni = true;
    
    this.reniecService.consultarDni(dni).subscribe({
      next: (response) => {
        this.consultandoDni = false;
        
        if (response.success && response.data) {
          // Construir el nombre completo: nombres + apellido_paterno + apellido_materno
          const nombreCompleto = `${response.data.nombres} ${response.data.apellido_paterno} ${response.data.apellido_materno}`.trim();
          
          // Llenar automáticamente el campo nombre
          this.clienteForm.get('nombre')?.setValue(nombreCompleto);
          this.nombreAutoLlenado = true;
          
          // Mostrar mensaje de éxito
          Swal.fire({
            icon: 'success',
            title: 'DNI consultado',
            text: `Datos encontrados para: ${nombreCompleto}`,
            timer: 2000,
            showConfirmButton: false,
            toast: true,
            position: 'top-end'
          });
        } else {
          // Si no se encontraron datos, mostrar mensaje informativo
          Swal.fire({
            icon: 'warning',
            title: 'DNI no encontrado',
            text: response.message || 'No se encontraron datos para este DNI',
            timer: 3000,
            showConfirmButton: false,
            toast: true,
            position: 'top-end'
          });
        }
      },
      error: (error) => {
        this.consultandoDni = false;
        console.error('Error al consultar DNI:', error);
        // No mostrar error al usuario para no interrumpir el flujo
        // Solo registrar en consola para debugging
      }
    });
  }

  // Método para consultar RUC automáticamente y llenar nombre y dirección
  consultarRucAutomatico(ruc: string) {
    this.consultandoRuc = true;
    
    this.reniecService.consultarRuc(ruc).subscribe({
      next: (response) => {
        this.consultandoRuc = false;
        
        if (response.success && response.data) {
          // Llenar automáticamente el campo nombre
          this.clienteForm.get('nombre')?.setValue(response.data.nombre);
          this.nombreAutoLlenado = true;
          
          // Construir la dirección completa: dirección + distrito + provincia
          let direccionCompleta = response.data.direccion;
          if (response.data.distrito) {
            direccionCompleta += `, ${response.data.distrito}`;
          }
          if (response.data.provincia) {
            direccionCompleta += `, ${response.data.provincia}`;
          }
          
          // Llenar automáticamente el campo dirección
          this.clienteForm.get('direccion')?.setValue(direccionCompleta);
          this.direccionAutoLlenada = true;
          
          // Mostrar mensaje de éxito
          Swal.fire({
            icon: 'success',
            title: 'RUC consultado',
            text: `Datos encontrados para: ${response.data.nombre}`,
            timer: 2000,
            showConfirmButton: false,
            toast: true,
            position: 'top-end'
          });
        } else {
          // Si no se encontraron datos, mostrar mensaje informativo
          Swal.fire({
            icon: 'warning',
            title: 'RUC no encontrado',
            text: response.message || 'No se encontraron datos para este RUC',
            timer: 3000,
            showConfirmButton: false,
            toast: true,
            position: 'top-end'
          });
        }
      },
      error: (error) => {
        this.consultandoRuc = false;
        console.error('Error al consultar RUC:', error);
        // No mostrar error al usuario para no interrumpir el flujo
        // Solo registrar en consola para debugging
      }
    });
  }

  // Método para registrar el cliente
  registrarCliente() {
    if (this.clienteForm.valid) {
      this.clienteService.registrarCliente(this.clienteForm.value).subscribe({
        next: (response) => {
          Swal.fire({
            icon: 'success',
            title: 'Cliente registrado',
            text: 'El cliente se ha registrado con éxito.',
          });
          this.router.navigate(['/home/cliente/listar']);
        },
        error: (error) => {
          Swal.fire({
            icon: 'error',
            title: 'Error al registrar cliente',
            text: error.error.message || 'Error desconocido',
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
}
