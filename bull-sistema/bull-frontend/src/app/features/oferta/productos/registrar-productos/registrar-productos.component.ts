import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProductosService } from '../../../../services/productos.service';
import { AlmacenService } from '../../../../services/almacen.service';
import { estadoProducto } from '../../../../commom/enums/estados.enum';
import { tipoPresentacion, tipoProducto } from '../../../../commom/enums/tipos.enum';
import { allAlmacen } from '../../../almacen/dto/almacen.respuestas';
import { RegistrarProductoDto } from '../../dto/oferta.envio.dto';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';

@Component({
  selector: 'app-registrar-productos',
  templateUrl: './registrar-productos.component.html',
  styleUrls: ['./registrar-productos.component.css']
})
export class RegistrarProductosComponent implements OnInit {
  public productoForm!: FormGroup;
  public estadoProducto = estadoProducto;
  public tipoProducto = tipoProducto;
  public tipoPresentacion = tipoPresentacion;
  public almacenes: allAlmacen[] = [];
  public stockPresentaciones: any[] = [];
  public isLoading = false;

  constructor(
    private fb: FormBuilder,
    private productosService: ProductosService,
    private almacenService: AlmacenService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.inicializarFormulario();
    this.cargarAlmacenes();
  }

  private inicializarFormulario(): void {
    this.productoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      estado: ['', Validators.required],
      tipo: ['', Validators.required],
      almacen: ['', Validators.required],
    });
  }

  private cargarAlmacenes(): void {
    this.almacenService.getALL().subscribe({
      next: (almacenes) => {
        this.almacenes = almacenes;
      },
      error: (error) => {
        console.error('Error al cargar almacenes:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudieron cargar los almacenes'
        });
      }
    });
  }

  // Agregar presentación de stock
  public agregarPresentacion(): void {
    if (this.stockPresentaciones.length < 3) {
      this.stockPresentaciones.push({
        presentacion: '',
        precioUnitario: 0,
        stock: 0,
        stockMinimo: 0
      });
    }
  }

  // Eliminar presentación de stock
  public eliminarPresentacion(index: number): void {
    this.stockPresentaciones.splice(index, 1);
  }

  // Verificar si se puede agregar más presentaciones
  public puedeAgregarPresentacion(): boolean {
    return this.stockPresentaciones.length < 3;
  }

  // Obtener presentaciones disponibles para seleccionar
  public getPresentacionesDisponibles(): tipoPresentacion[] {
    const presentacionesUsadas = this.stockPresentaciones.map(stock => stock.presentacion);
    return this.tiposPresentacion.filter(presentacion => 
      !presentacionesUsadas.includes(presentacion)
    );
  }

  // Verificar si una presentación ya está en uso
  public isPresentacionEnUso(presentacion: tipoPresentacion): boolean {
    return this.stockPresentaciones.some(stock => stock.presentacion === presentacion);
  }

  // Actualizar presentación y validar duplicados
  public onPresentacionChange(index: number, nuevaPresentacion: tipoPresentacion): void {
    // Verificar si la presentación ya está en uso en otro índice
    const yaEnUso = this.stockPresentaciones.some((stock, i) => 
      i !== index && stock.presentacion === nuevaPresentacion
    );

    if (!yaEnUso) {
      this.stockPresentaciones[index].presentacion = nuevaPresentacion;
    } else {
      // Revertir el cambio si ya está en uso
      Swal.fire({
        icon: 'warning',
        title: 'Presentación duplicada',
        text: `La presentación ${nuevaPresentacion} ya está agregada`,
        timer: 2000,
        showConfirmButton: false
      });
      // Limpiar la selección
      this.stockPresentaciones[index].presentacion = '';
    }
  }

  // Getters para opciones
  public get estadosProducto() {
    return Object.values(this.estadoProducto);
  }

  public get tiposProducto() {
    return Object.values(this.tipoProducto);
  }

  public get tiposPresentacion() {
    return Object.values(this.tipoPresentacion);
  }

  // Método para validar campos de presentación
  public hasError(field: string): boolean {
    const control = this.productoForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }


  public registrarProducto(): void {
    if (this.productoForm.valid && this.stockPresentaciones.length > 0) {
      this.isLoading = true;

      const productoData: RegistrarProductoDto = {
        nombre: this.productoForm.get('nombre')?.value.trim(),
        estado: this.productoForm.get('estado')?.value,
        tipo: this.productoForm.get('tipo')?.value,
        almacen: this.productoForm.get('almacen')?.value,
        stockPresentacion: this.stockPresentaciones
      };

      this.productosService.registrarProducto(productoData).subscribe({
        next: (response) => {
          this.isLoading = false;
          Swal.fire({
            icon: 'success',
            title: '¡Éxito!',
            text: response.mensaje || 'Producto registrado correctamente',
            showConfirmButton: false,
            timer: 2000
          });
          this.router.navigate(['home/productos/listarProductos']);
        },
        error: (error) => {
          this.isLoading = false;
          Swal.fire({
            icon: 'error',
            title: 'Error de Validación',
            text: error.error?.message,
          });
        }
      });
    } else {
      this.mostrarErroresValidacion();
    }
  }



  public volver(): void {
    this.router.navigate(['home/productos/listarProductos']);
  }

  private mostrarErroresValidacion(): void {
    if (!this.productoForm.valid) {
      Object.keys(this.productoForm.controls).forEach(key => {
        const control = this.productoForm.get(key);
        if (control && control.invalid) {
          control.markAsTouched();
        }
      });
      
      Swal.fire({
        icon: 'warning',
        title: 'Formulario incompleto',
        text: 'Por favor, complete todos los campos requeridos'
      });
    }

    if (this.stockPresentaciones.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Atención',
        text: 'Debe agregar al menos una presentación de stock para el producto'
      });
    }
  }

  public getErrorMessage(fieldName: string): string {
    const control = this.productoForm.get(fieldName);
    if (control && control.errors && control.touched) {
      if (control.errors['required']) {
        return `${fieldName} es requerido`;
      }
      if (control.errors['minlength']) {
        const requiredLength = control.errors['minlength'].requiredLength;
        return `${fieldName} debe tener al menos ${requiredLength} caracteres`;
      }
      if (control.errors['maxlength']) {
        const maxLength = control.errors['maxlength'].requiredLength;
        return `${fieldName} debe tener máximo ${maxLength} caracteres`;
      }
      if (control.errors['min']) {
        const minValue = control.errors['min'].min;
        if (fieldName.toLowerCase().includes('precio')) {
          return 'El precio debe ser mayor o igual a 0';
        }
        if (fieldName.toLowerCase().includes('stock')) {
          return 'El stock debe ser mayor o igual a 0';
        }
        return `${fieldName} debe ser mayor o igual a ${minValue}`;
      }
    }
    return '';
  }
}
