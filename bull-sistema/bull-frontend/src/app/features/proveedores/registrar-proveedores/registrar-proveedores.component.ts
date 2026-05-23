import { Component, OnInit } from '@angular/core';
import { ProveedorService } from '../../../services/proveedor.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { tipoDocumento, tipoEntidad } from '../../../commom/enums/tipos.enum';
import { estadoProveedor } from '../../../commom/enums/estados.enum';
import Swal from 'sweetalert2'
import { Router } from '@angular/router';
import { ReniecService } from '../../../services/reniec.service';

@Component({
  selector: 'app-registrar-proveedores',
  templateUrl: './registrar-proveedores.component.html',
  styleUrl: './registrar-proveedores.component.css'
})
export class RegistrarProveedoresComponent implements OnInit {

  proveedorForm !: FormGroup;
  tipoDoc = tipoDocumento;
  consultandoDni = false;
  consultandoRuc = false;
  nombreAutoLlenado = false;
  direccionAutoLlenada = false;

  // Opciones para los selects
  get tipoDocOptions() {
    const tipoProveedor = this.proveedorForm?.get('tipoProveedor')?.value;

    // Filtrar opciones según el tipo de proveedor
    const todasLasOpciones = Object.entries(this.tipoDoc).map(([key, value]) => ({
      key,
      value,
      label: key === 'DNI' ? 'DNI' :
             key === 'RUC' ? 'RUC' : key
    }));

    if (tipoProveedor === tipoEntidad.JURIDICO) {
      // Solo RUC para persona jurídica
      return todasLasOpciones.filter(option => option.value === tipoDocumento.RUC);
    } else if (tipoProveedor === tipoEntidad.NATURAL) {
      // Solo DNI para persona natural
      return todasLasOpciones.filter(option => option.value === tipoDocumento.DNI);
    }

    return todasLasOpciones;
  }

  get tipoProveedorOptions() {
    return Object.entries(tipoEntidad).map(([key, value]) => ({
      key,
      value,
      label: key === 'NATURAL' ? 'Natural' :
             key === 'JURIDICO' ? 'Juridico' : key
    }));
  }


  get estadoOptions() {
    return Object.entries(estadoProveedor).map(([key, value]) => ({
      key,
      value,
      label: key === 'PRUEBA' ? 'Prueba' :
             key === 'RECOMENDADO' ? 'Recomendado' :
             key === 'NO_RECOMENDADO' ? 'No Recomendado' :
             key === 'INACTIVO' ? 'Inactivo' : key
    }));
  }



  constructor(
    private router: Router,
    private fb: FormBuilder,
    private proveedorService: ProveedorService,
    private reniecService: ReniecService) { }

  ngOnInit(): void {
    this.initializarFormulario();
  }

  initializarFormulario() {
    this.proveedorForm = this.fb.group({
      tipoDoc: [tipoDocumento.DNI, Validators.required], // Inicia con DNI por defecto
      docIdentidad: ['', [Validators.required, this.validarDocumento.bind(this)]],
      nombre: ['', Validators.required],
      telefono: ['', [Validators.required, Validators.pattern('^[0-9]{9}$')]],
      correo: ['', [Validators.required, Validators.email]],
      direccion: ['', Validators.required],
      estado: ['', Validators.required],
      description: ['', Validators.required],
      tipoProveedor: [tipoEntidad.NATURAL, Validators.required], // Inicia con Natural por defecto
      especialidad: ['', Validators.required]
    });

    // Escuchar cambios en el tipo de proveedor para ajustar el tipo de documento
    this.proveedorForm.get('tipoProveedor')?.valueChanges.subscribe(tipoProveedor => {
      if (tipoProveedor === tipoEntidad.JURIDICO) {
        // Si es jurídico, solo puede ser RUC
        this.proveedorForm.get('tipoDoc')?.setValue(tipoDocumento.RUC);
      } else if (tipoProveedor === tipoEntidad.NATURAL) {
        // Si es natural, solo puede ser DNI
        this.proveedorForm.get('tipoDoc')?.setValue(tipoDocumento.DNI);
      }
      // Limpiar el campo de documento cuando cambie el tipo
      this.proveedorForm.get('docIdentidad')?.setValue('');
      this.proveedorForm.get('docIdentidad')?.updateValueAndValidity();

      // Resetear variables de estado
      this.consultandoDni = false;
      this.consultandoRuc = false;
      this.nombreAutoLlenado = false;
      this.direccionAutoLlenada = false;
    });

    // Escuchar cambios en el tipo de documento
    this.proveedorForm.get('tipoDoc')?.valueChanges.subscribe(() => {
      this.proveedorForm.get('docIdentidad')?.updateValueAndValidity();
    });

    // Escuchar cambios en el documento de identidad para consulta automática
    this.proveedorForm.get('docIdentidad')?.valueChanges.subscribe(documento => {
      const tipoDoc = this.proveedorForm.get('tipoDoc')?.value;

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
    this.proveedorForm.get('nombre')?.valueChanges.subscribe(() => {
      // Si el usuario edita manualmente el nombre, marcar que ya no es auto-llenado
      if (!this.consultandoDni && !this.consultandoRuc) {
        this.nombreAutoLlenado = false;
      }
    });

    // Escuchar cambios en el campo dirección para detectar edición manual
    this.proveedorForm.get('direccion')?.valueChanges.subscribe(() => {
      // Si el usuario edita manualmente la dirección, marcar que ya no es auto-llenada
      if (!this.consultandoRuc) {
        this.direccionAutoLlenada = false;
      }
    });
  }

  // Método para verificar si un campo tiene errores
  hasError(field: string): boolean {
    const control = this.proveedorForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  // Método para obtener el mensaje de error
  getErrorMessage(field: string): string {
    const control = this.proveedorForm.get(field);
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

  // Validador personalizado para documentos
  validarDocumento(control: any) {
    const tipoDoc = this.proveedorForm?.get('tipoDoc')?.value;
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

  // Método para obtener placeholder dinámico
  getPlaceholderDocumento(): string {
    const tipoDoc = this.proveedorForm?.get('tipoDoc')?.value;
    if (tipoDoc === tipoDocumento.DNI) {
      return 'Ej: 12345678 (se consulta automáticamente)';
    } else if (tipoDoc === tipoDocumento.RUC) {
      return 'Ej: 20123456789 (se consulta automáticamente)';
    }
    return 'Ingrese el documento';
  }

  // Método para obtener placeholder de nombre
  getPlaceholderNombre(): string {
    if (this.nombreAutoLlenado) {
      return 'Nombre obtenido automáticamente';
    }
    const tipoDoc = this.proveedorForm?.get('tipoDoc')?.value;
    if (tipoDoc === tipoDocumento.DNI) {
      return 'Se completará automáticamente con DNI válido';
    } else if (tipoDoc === tipoDocumento.RUC) {
      return 'Se completará automáticamente con RUC válido';
    }
    return 'Ingrese el nombre o razón social';
  }

  // Método para obtener placeholder de dirección
  getPlaceholderDireccion(): string {
    if (this.direccionAutoLlenada) {
      return 'Dirección obtenida automáticamente';
    }
    const tipoDoc = this.proveedorForm?.get('tipoDoc')?.value;
    if (tipoDoc === tipoDocumento.DNI) {
      return 'Se completará automáticamente con DNI válido';
    } else if (tipoDoc === tipoDocumento.RUC) {
      return 'Se completará automáticamente con RUC válido';
    }
    return 'Ingrese la dirección completa';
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
          this.proveedorForm.get('nombre')?.setValue(nombreCompleto);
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
          this.proveedorForm.get('nombre')?.setValue(response.data.nombre);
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
          this.proveedorForm.get('direccion')?.setValue(direccionCompleta);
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

  // Método para registrar el proveedor
  registrarProveedor() {
    if (this.proveedorForm.valid) {
      this.proveedorService.registrarProveedor(this.proveedorForm.value).subscribe({
        next: (response) => {
          Swal.fire({
            icon: 'success',
            title: 'Proveedor registrado',
            text: response.mensaje,
          });
          this.router.navigate(['home/proveedor/listarProveedores']);
        },
        error: (error) => {
          Swal.fire({
            icon: 'error',
            title: 'Error al registrar proveedor',
            text: error.error.message,
          });
        }
      });
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      Object.keys(this.proveedorForm.controls).forEach(key => {
        this.proveedorForm.get(key)?.markAsTouched();
      });
    }
  }

}
