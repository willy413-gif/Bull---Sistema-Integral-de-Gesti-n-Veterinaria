import { Component, OnInit } from '@angular/core';
import { ProductosService } from '../../../../services/productos.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RegistrarProductoDto } from '../../dto/oferta.envio.dto';
import Swal from 'sweetalert2';
import { AlmacenService } from '../../../../services/almacen.service';
import { allAlmacen } from '../../../almacen/dto/almacen.respuestas';
import { tipoPresentacion, tipoProducto } from '../../../../commom/enums/tipos.enum';
import { estadoProducto } from '../../../../commom/enums/estados.enum';

@Component({
  selector: 'app-editar-productos',
  templateUrl: './editar-productos.component.html',
  styleUrls: ['./editar-productos.component.css']
})
export class EditarProductosComponent implements OnInit {

  public producto !: any;
  public productoId!: number;
  public productoForm!: FormGroup;
  public tipoPresentacion = tipoPresentacion;
  public tipoProducto = tipoProducto;
  public almacenes!: allAlmacen[];
  public estadoProducto = estadoProducto;
  public stockPresentaciones: any[] = [];
  public isLoading = false;
  public cargando = false;

  // Opciones para los selects siguiendo el patrón de proveedores
  get tipoProductoOptions() {
    return Object.entries(tipoProducto).map(([key, value]) => ({
      key,
      value,
      label: key === 'MEDICAMENTOS' ? 'Medicamentos' :
             key === 'INSUMOS_MEDICOS' ? 'Insumos Médicos' :
             key === 'EQUIPOS_MEDICOS' ? 'Equipos Médicos' : key
    }));
  }

  get estadoProductoOptions() {
    return Object.entries(estadoProducto).map(([key, value]) => ({
      key,
      value,
      label: key === 'ACTIVO' ? 'Activo' :
             key === 'INACTIVO' ? 'Inactivo' :
             key === 'DESCONTINUADO' ? 'Descontinuado' : key
    }));
  }

  get tipoPresentacionOptions() {
    return Object.entries(tipoPresentacion).map(([key, value]) => ({
      key,
      value,
      label: key === 'UNIDAD' ? 'Unidad' :
             key === 'CAJA' ? 'Caja' :
             key === 'BLISTER' ? 'Blister' : key
    }));
  }


  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private almacenService: AlmacenService,
    private productoService: ProductosService) { }

  ngOnInit(): void {

    this.inicializarFormulario();
    this.cargarAlmacenes();
    this.productoId = Number(this.route.snapshot.params['id']);

    // Intentar obtener datos del estado de navegación primero
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state || history.state;

    if (state && state['producto']) {
      this.producto = state['producto'] as RegistrarProductoDto;
      console.log('Producto desde estado:', this.producto);
      this.llenarFormulario(this.producto);
    } else {
      // Si no hay datos en el estado, buscar por ID
      console.log('Buscando producto por ID:', this.productoId);
      this.buscarProductoPorId();
    }
  }

  private inicializarFormulario(): void {
    this.productoForm = this.fb.group({
      codigo: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(10)]],
      nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      estado: ['', Validators.required],
      tipo: ['', Validators.required],
      almacen: ['', Validators.required],
    });
  }

  llenarFormulario(producto: any): void {
    try {
      this.productoForm.patchValue({
        codigo: producto.codigo || '',
        nombre: producto.nombre || '',
        estado: producto.estado || '',
        tipo: producto.tipo || '',
        almacen: producto.Almacen || producto.almacen || ''
      });

      // Cargar presentaciones de stock existentes
      this.stockPresentaciones = producto.stockPresentacion || [];

    } catch (error) {
      console.error('Error al llenar el formulario:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al cargar los datos del producto en el formulario'
      });
    }
  }

  private buscarProductoPorId(): void {
    this.isLoading = true;
    this.productoService.getProductoPorId(this.productoId).subscribe({
      next: (producto) => {
        console.log('Producto obtenido por ID:', producto);
        this.producto = producto;
        this.llenarFormulario(producto);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al buscar producto por ID:', error);
        this.isLoading = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo cargar el producto. Verificar que el ID sea válido.'
        }).then(() => {
          this.router.navigate(['/productos/listar']);
        });
      }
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
              text: error.error?.message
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

  // Verificar si una presentación ya está en uso
  public isPresentacionEnUso(presentacion: tipoPresentacion): boolean {
    return this.stockPresentaciones.some(stock => stock.presentacion === presentacion);
  }

  // Actualizar presentación y validar duplicados
  public onPresentacionChange(index: number, nuevaPresentacion: tipoPresentacion): void {
    const yaEnUso = this.stockPresentaciones.some((stock, i) =>
      i !== index && stock.presentacion === nuevaPresentacion
    );

    if (!yaEnUso) {
      this.stockPresentaciones[index].presentacion = nuevaPresentacion;
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'Presentación duplicada',
        text: `La presentación ${nuevaPresentacion} ya está agregada`,
        timer: 2000,
        showConfirmButton: false
      });
      this.stockPresentaciones[index].presentacion = '';
    }
  }

  public get estadosProducto() {
    return Object.values(this.estadoProducto);
  }

  public get tiposProducto() {
    return Object.values(this.tipoProducto);
  }

  public get tiposPresentacion() {
    return Object.values(this.tipoPresentacion);
  }

  // Método para verificar si un campo tiene errores (patrón de proveedores)
  hasError(field: string): boolean {
    const control = this.productoForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  // Método para obtener el mensaje de error (patrón de proveedores)
  getErrorMessage(field: string): string {
    const control = this.productoForm.get(field);
    if (control?.errors) {
      if (control.errors['required']) {
        return 'Este campo es obligatorio';
      }
      if (control.errors['email']) {
        return 'Ingrese un email válido';
      }
      if (control.errors['pattern']) {
        return 'Formato inválido';
      }
    }
    return '';
  }

  // Método para verificar si un campo tiene errores (método anterior)
  public hasErrorOld(fieldName: string): boolean {
    const field = this.productoForm.get(fieldName);
    return !!(field?.errors && field.touched);
  }

  // Método mejorado para obtener mensajes de error más específicos
  public getFieldErrorMessage(fieldName: string): string {
    const field = this.productoForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) return `${fieldName} es requerido`;
      if (field.errors['minlength']) return `${fieldName} debe tener al menos ${field.errors['minlength'].requiredLength} caracteres`;
      if (field.errors['maxlength']) return `${fieldName} debe tener máximo ${field.errors['maxlength'].requiredLength} caracteres`;
      if (field.errors['pattern']) {
        if (fieldName.toLowerCase().includes('stock')) {
          return `${fieldName} debe ser un número entero válido`;
        }
        return `${fieldName} tiene un formato inválido`;
      }
      if (field.errors['min']) {
        if (fieldName.toLowerCase().includes('precio')) {
          return 'El precio debe ser mayor o igual a 0';
        }
        if (fieldName.toLowerCase().includes('stock')) {
          return 'El stock debe ser mayor o igual a 0';
        }
        return `${fieldName} debe ser mayor a ${field.errors['min'].min}`;
      }
    }
    return '';
  }

  public isFormValid(): boolean {
    const formValid = this.productoForm.valid;
    const stockValid = this.stockPresentaciones.length > 0 &&
      this.stockPresentaciones.every(stock => stock.presentacion !== '');

    // Solo mostrar debug en desarrollo
    if (!formValid) {
      console.log('Form invalid - Errores por campo:');
      Object.keys(this.productoForm.controls).forEach(key => {
        const control = this.productoForm.get(key);
        if (control?.errors) {
          console.log(`${key}:`, control.errors);
        }
      });
    }

    return formValid && stockValid;
  }

  // Método para obtener todos los errores del formulario
  public getFormErrors(): string[] {
    const errors: string[] = [];

    if (!this.productoForm.valid) {
      Object.keys(this.productoForm.controls).forEach(key => {
        const control = this.productoForm.get(key);
        if (control?.errors && control.touched) {
          const fieldName = this.getFieldDisplayName(key);
          errors.push(this.getFieldErrorMessage(fieldName));
        }
      });
    }

    if (this.stockPresentaciones.length === 0 ||
        this.stockPresentaciones.some(stock => stock.presentacion === '')) {
      errors.push('Debe agregar al menos una presentación con todos los datos completos');
    }

    return errors;
  }

  // Método para obtener nombres más amigables de los campos
  private getFieldDisplayName(fieldKey: string): string {
    const fieldNames: { [key: string]: string } = {
      'codigo': 'Código',
      'nombre': 'Nombre',
      'precioUnitario': 'Precio Unitario',
      'stock': 'Stock',
      'stockMinimo': 'Stock Mínimo',
      'estado': 'Estado',
      'almacen': 'Almacén'
    };
    return fieldNames[fieldKey] || fieldKey;
  }

  // Método para marcar todos los campos como tocados y mostrar errores
  public markAllFieldsAsTouched(): void {
    this.productoForm.markAllAsTouched();

    // Mostrar alerta con todos los errores si hay alguno
    const errors = this.getFormErrors();
    if (errors.length > 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Por favor, corrige los siguientes errores:',
        html: errors.map(error => `• ${error}`).join('<br>'),
        confirmButtonText: 'Entendido'
      });
    }
  }

  // Método para cancelar y regresar a la lista
  public cancelar(): void {
    this.router.navigate(['/home/productos/listarProductos']);
  }

  // Método principal para editar producto
  public editarProducto(): void {
    if (!this.isFormValid()) {
      this.markAllFieldsAsTouched();
      return;
    }

    this.cargando = true;

    try {
      const productoData = this.prepareFormData();
      console.log('Datos a enviar:', productoData);

      this.productoService.actualizarProducto(this.productoId, productoData).subscribe({
        next: (response: any) => {
          console.log('Producto actualizado exitosamente:', response);

          Swal.fire({
            icon: 'success',
            title: '¡Éxito!',
            text: 'Producto actualizado correctamente',
            timer: 2000,
            showConfirmButton: false
          }).then(() => {
             this.router.navigate(['/home/productos/listarProductos']);
          });
        },
        error: (error: any) => {
          console.error('Error al actualizar producto:', error);

          let errorMessage = 'Error al actualizar el producto';
          if (error.error?.message) {
            errorMessage = error.error.message;
          } else if (error.message) {
            errorMessage = error.message;
          }

          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: errorMessage,
            confirmButtonColor: '#d33'
          });
        },
        complete: () => {
          this.cargando = false;
        }
      });

    } catch (error) {
      this.cargando = false;
      console.error('Error al preparar datos:', error);

      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error al preparar los datos del producto',
        confirmButtonColor: '#d33'
      });
    }
  }

  // Método para preparar los datos del formulario para envío
  private prepareFormData(): RegistrarProductoDto {
    const formData = this.productoForm.value;

    // Validar que hay presentaciones de stock
    if (this.stockPresentaciones.length === 0) {
      throw new Error('Debe agregar al menos una presentación de stock');
    }

    // Validar que todas las presentaciones tienen datos completos
    for (const stock of this.stockPresentaciones) {
      const precioUnitario = Number(stock.precioUnitario);
      const stockActual = Number(stock.stock);
      const stockMinimo = Number(stock.stockMinimo);

      if (!stock.presentacion ||
          isNaN(precioUnitario) || precioUnitario <= 0 ||
          isNaN(stockActual) || stockActual < 0 ||
          isNaN(stockMinimo) || stockMinimo < 0) {
        throw new Error('Todos los campos de las presentaciones son requeridos y deben ser valores numéricos válidos');
      }
    }

    // Convertir los valores numéricos de string a number
    const stockPresentacionConvertida = this.stockPresentaciones.map(stock => ({
      ...stock,
      precioUnitario: Number(stock.precioUnitario),
      stock: Number(stock.stock),
      stockMinimo: Number(stock.stockMinimo)
    }));

    return {
      codigo: formData.codigo,
      nombre: formData.nombre,
      estado: formData.estado,
      tipo: formData.tipo,
      almacen: formData.almacen,
      stockPresentacion: stockPresentacionConvertida
    };
  }

}
