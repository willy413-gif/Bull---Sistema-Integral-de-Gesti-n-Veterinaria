import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProveedorService } from '../../../services/proveedor.service';
import { ListarProveedorDto } from '../dto/proveedor.repuesta.dto';
import { estadoProveedor } from '../../../commom/enums/estados.enum';
import Swal from 'sweetalert2';
import { tipoDocumento, tipoEntidad } from '../../../commom/enums/tipos.enum';

@Component({
  selector: 'app-editar-provedores',
  templateUrl: './editar-provedores.component.html',
  styleUrl: './editar-provedores.component.css'
})
export class EditarProvedoresComponent implements OnInit {

  proveedorForm!: FormGroup;
  proveedorId!: number;
  proveedorData: ListarProveedorDto | null = null;
  loading = false;

  // Opciones para los selects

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



  get tipoDocOptions() {
      return Object.entries(tipoDocumento).map(([key, value]) => ({
        key,
        value,
        label: key === 'DNI' ? 'DNI' :
               key === 'RUC' ? 'RUC' : key
      }));
  };


  get tipoProveedorOptions() {
      return Object.entries(tipoEntidad).map(([key, value]) => ({
        key,
        value,
        label: key === 'NATURAL' ? 'Natural' :
               key === 'JURIDICO' ? 'Jurídico' : key
      }));
  }

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private proveedorService: ProveedorService
  ) {}

  ngOnInit(): void {
    this.initializarFormulario();
    this.cargarDatosProveedor();
  }

  initializarFormulario(): void {
    this.proveedorForm = this.fb.group({
      tipoDoc: ['', Validators.required],
      docIdentidad: ['', Validators.required],
      nombre: ['', Validators.required],
      telefono: ['', [Validators.required, Validators.pattern('^[0-9]*$')]],
      correo: ['', [Validators.required, Validators.email]],
      direccion: ['', Validators.required],
      estado: ['', Validators.required],
      description: ['', Validators.required],
      tipoProveedor: ['', Validators.required],
      especialidad: ['', Validators.required]
    });
  }

  cargarDatosProveedor(): void {
    this.proveedorId = Number(this.route.snapshot.paramMap.get('id'));
    this.loading = true;
    
    this.proveedorService.obtenerProveedorPorId(this.proveedorId).subscribe({
      next: (proveedor: ListarProveedorDto) => {
        this.proveedorData = proveedor;
        this.cargarFormularioConDatos(proveedor);
        this.loading = false;
      },
      error: (error: any) => {
        this.loading = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.error?.message || 'No se pudo cargar la información del proveedor'
        }).then(() => {
          this.router.navigate(['/home/proveedor/listarProveedores']);
        });
      }
    });
  }



  cargarFormularioConDatos(proveedor: ListarProveedorDto): void {
    this.proveedorForm.patchValue({
      tipoDoc: proveedor.tipoDoc,
      docIdentidad: proveedor.docIdentidad,
      nombre: proveedor.nombre,
      telefono: proveedor.telefono,
      correo: proveedor.correo,
      direccion: proveedor.direccion,
      estado: proveedor.estado,
      description: proveedor.description,
      tipoProveedor: proveedor.tipoProveedor,
      especialidad: proveedor.especialidad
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
          return 'Solo se permiten números';
        }
      }
      if (control.errors['email']) {
        return 'Ingrese un correo válido';
      }
    }
    return '';
  }

  // Método para actualizar el proveedor
  actualizarProveedor(): void {
    if (this.proveedorForm.valid && this.proveedorData) {
      this.loading = true;

      const datosActualizados = {
        ...this.proveedorForm.value,
        id: this.proveedorData.id
      };

      this.proveedorService.actualizarProveedor(this.proveedorId, datosActualizados).subscribe({
        next: (response: any) => {
          this.loading = false;
          Swal.fire({
            icon: 'success',
            title: 'Éxito',
            text: 'Proveedor actualizado correctamente',
            timer: 2000,
            showConfirmButton: false
          }).then(() => {
            this.router.navigate(['/home/proveedor/listarProveedores']);
          });
        },
        error: (error: any) => {
          this.loading = false;
          console.error('Error al actualizar proveedor:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.error?.message || 'No se pudo actualizar el proveedor'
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

  cancelar(): void {
    this.router.navigate(['home/proveedor/listarProveedores']);
  }

}
