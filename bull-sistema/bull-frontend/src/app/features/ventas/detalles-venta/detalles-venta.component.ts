import { Component, OnInit } from '@angular/core';
import { DetalleVentaService } from '../../../services/detalle-venta.service';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { DetalleVentaListDto, VentaListDto } from '../dto/venta.respuestas.dto';
import { tipoComprobante, tipoVenta } from '../../../commom/enums/tipos.enum';
import { estadoComprobante, estadoVenta } from '../../../commom/enums/estados.enum';

@Component({
  selector: 'app-detalles-venta',
  templateUrl: './detalles-venta.component.html',
  styleUrl: './detalles-venta.component.css'
})
export class DetallesVentaComponent implements OnInit {

  ventaid!: number;
  venta!: VentaListDto;
  detalles: DetalleVentaListDto[] = [];
  isLoading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private detalleVentaService: DetalleVentaService) { }

  ngOnInit(): void {

    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state || history.state;
    if (state && state['venta']) {
      this.venta = state['venta'] as VentaListDto;
    } else {
      // Si no hay datos en el estado, mostrar error y redirigir
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los datos de la venta. Por favor, selecciona la venta desde la lista.'
      }).then(() => {
        this.router.navigate(['/home/ventas/listarVentas']);
      });
    }

    this.cargarDetalles();
  }

  private cargarDetalles(): void {
    this.ventaid = Number(this.route.snapshot.paramMap.get('id'));
    this.isLoading = true;

    this.detalleVentaService.listarDetallesPorVenta(this.ventaid).subscribe({
      next: (detalles) => {
        this.detalles = detalles;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        Swal.fire({
          icon: 'error',
          title: 'Error al cargar los detalles de la venta',
          text: error.message || 'Ocurrió un error inesperado.'
        });
      }
    });
  }

  // Método para cancelar un detalle mejorado
  cancelarDetalle(detalle: DetalleVentaListDto): void {
    // Verificar si el detalle puede ser cancelado
    if (detalle.estado === estadoVenta.CANCELADA) {
      Swal.fire({
        icon: 'warning',
        title: 'Detalle ya cancelado',
        text: 'Este detalle ya se encuentra cancelado.'
      });
      return;
    }

    Swal.fire({
      title: '¿Cancelar Detalle?',
      html: `
        <div style="text-align: left; margin: 1rem 0;">
          <p><strong>Producto/Servicio:</strong> ${detalle.nombreItem}</p>
          <p><strong>Cantidad:</strong> ${detalle.cantidad}</p>
          <p><strong>Subtotal:</strong> S/ ${detalle.subtotal_linea}</p>
        </div>
        <p style="color: #dc3545; font-weight: 600;">Esta acción no se puede deshacer.</p>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No, mantener',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        this.ejecutarCancelacion(detalle);
      }
    });
  }

  volver(): void {
    this.router.navigate(['/home/ventas/listar']);
  }

  // Subtotal ya incluye descuentos aplicados (sin IGV) - Solo detalles atendidos
  obtenerTotalDetalles(): number {
    if (!this.detalles || this.detalles.length === 0) {
      return 0;
    }
    return this.detalles
      .filter(detalle => detalle.estado === estadoVenta.ATENDIDA)
      .reduce((total, detalle) => {
        const subtotal = Number(detalle.subtotal_linea) || 0;
        return total + subtotal;
      }, 0);
  }

  // IGV calculado sobre cada línea - Solo detalles atendidos
  obtenerTotalIGV(): number {
    if (!this.detalles || this.detalles.length === 0) {
      return 0;
    }
    return this.detalles
      .filter(detalle => detalle.estado === estadoVenta.ATENDIDA)
      .reduce((total, detalle) => {
        const igv = Number(detalle.igv_linea) || 0;
        return total + igv;
      }, 0);
  }

  // Total de descuentos aplicados - Solo detalles atendidos
  obtenerTotalDescuentos(): number {
    if (!this.detalles || this.detalles.length === 0) {
      return 0;
    }
    return this.detalles
      .filter(detalle => detalle.estado === estadoVenta.ATENDIDA)
      .reduce((total, detalle) => {
        const descuento = Number(detalle.descuento_monto) || 0;
        return total + descuento;
      }, 0);
  }

  // Total final = Subtotal + IGV (descuentos ya aplicados en subtotal)
  obtenerTotalFinal(): number {
    return this.obtenerTotalDetalles() + this.obtenerTotalIGV();
  }

  // Subtotal bruto (sin descuentos) para mostrar el valor original - Solo detalles atendidos
  obtenerSubtotalBruto(): number {
    if (!this.detalles || this.detalles.length === 0) return 0;
    return this.detalles
      .filter(detalle => detalle.estado === estadoVenta.ATENDIDA)
      .reduce((total, detalle) => {
        const precio = Number(detalle.precio_unidad) || 0;
        const cantidad = Number(detalle.cantidad) || 0;
        return total + (precio * cantidad);
      }, 0);
  }

  obtenerTotalProductos(): number {
    if (!this.detalles || this.detalles.length === 0) return 0;
    return this.detalles.filter(detalle =>
      detalle.item_tipo === tipoVenta.PRODUCTO &&
      detalle.estado === estadoVenta.ATENDIDA
    ).length;
  }

  obtenerTotalServicios(): number {
    if (!this.detalles || this.detalles.length === 0) return 0;
    return this.detalles.filter(detalle =>
      detalle.item_tipo === tipoVenta.SERVICIO &&
      detalle.estado === estadoVenta.ATENDIDA
    ).length;
  }

  obtenerPromedioPorItem(): number {
    if (!this.detalles || this.detalles.length === 0) return 0;
    const detallesAtendidos = this.detalles.filter(detalle => detalle.estado === estadoVenta.ATENDIDA);
    if (detallesAtendidos.length === 0) return 0;

    const total = this.obtenerTotalFinal();
    return total / detallesAtendidos.length;
  }

  private ejecutarCancelacion(detalle: DetalleVentaListDto): void {
    Swal.fire({
      title: 'Cancelando detalle...',
      html: 'Por favor espere mientras se procesa la cancelación.',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    this.detalleVentaService.cancelarDetalleVenta(detalle.id).subscribe({
      next: (response: any) => {
        Swal.fire({
          icon: 'success',
          title: '¡Detalle Cancelado!',
          text: response.mensaje || 'El detalle se canceló exitosamente.',
          timer: 2000,
          showConfirmButton: false
        });

        // Recargar los detalles para mostrar el cambio
        this.cargarDetalles();
      },
      error: (error: any) => {
        Swal.fire({
          icon: 'error',
          title: 'Error al cancelar',
          text: error.message || 'Ocurrió un error inesperado al cancelar el detalle.'
        });
      }
    });
  }

  // Método para verificar si un detalle se puede cancelar
  puedeSerCancelado(detalle: DetalleVentaListDto): boolean {
    return detalle.estado !== estadoVenta.CANCELADA;
  }

  // Enums para el template
  tipoComprobante = tipoComprobante;
  tipoVenta = tipoVenta;
  estadoComprobante = estadoComprobante;
  estadoVenta = estadoVenta;

}
