import { Component, OnInit, OnDestroy, LOCALE_ID, Inject } from '@angular/core';
import { EmpleadosService } from '../../../services/empleados.service';
import { formatDate, registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { Subscription } from 'rxjs';
import {
  DashboardRecepcionistaDto,
  CompraAsignadaDto,
  CitaProgramadaDto
} from '../dto/respuetas.dash';

@Component({
  selector: 'app-recepcionista',
  templateUrl: './recepcionista.component.html',
  styleUrl: './recepcionista.component.css'
})
export class RecepcionistaComponent implements OnInit, OnDestroy {
  // Datos del dashboard
  dashboardData: DashboardRecepcionistaDto | null = null;
  
  // Variables de estado
  loading = false;
  error: string | null = null;
  
  // Filtros de fecha
  filtroActivo: 'hoy' | '7dias' | 'mes' | 'personalizado' = '7dias';
  mostrarFiltroPersonalizado = false;
  fechaInicioStr: string = '';
  fechaFinStr: string = '';
  
  // Fechas para consulta
  fechaInicio = new Date();
  fechaFin = new Date();
  
  // Subscripciones
  private subscriptions: Subscription[] = [];

  constructor(private empleadosService: EmpleadosService) {
    // Registrar locale español
    registerLocaleData(localeEs);
    
    // Configurar fechas iniciales (7 días por defecto)
    this.aplicarFiltroFecha('7dias');
  }

  ngOnInit(): void {
    this.cargarDashboard();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  // Cargar datos del dashboard
  cargarDashboard(): void {
    this.loading = true;
    this.error = null;
    
    console.log('🔄 Cargando dashboard...');
    console.log('📅 Fecha inicio:', this.fechaInicio.toISOString().split('T')[0]);
    console.log('📅 Fecha fin:', this.fechaFin.toISOString().split('T')[0]);
    
    const sub = this.empleadosService.dashboardRecepcionista(
      this.fechaInicio,
      this.fechaFin
    ).subscribe({
      next: (response: DashboardRecepcionistaDto) => {
        console.log('✅ Dashboard cargado:', response);
        this.dashboardData = response;
        this.loading = false;
      },
      error: (error: any) => {
        console.error('❌ Error al cargar dashboard:', error);
        this.error = `Error: ${error.status || 'Desconocido'} - ${error.message || 'Error de conexión'}`;
        this.loading = false;
      }
    });
    
    this.subscriptions.push(sub);
  }

  // Métodos de filtro de fechas
  aplicarFiltroFecha(filtro: 'hoy' | '7dias' | 'mes' | 'personalizado'): void {
    this.filtroActivo = filtro;
    this.mostrarFiltroPersonalizado = false;
    
    const hoy = new Date();
    
    switch (filtro) {
      case 'hoy':
        this.fechaInicio = new Date(hoy);
        this.fechaFin = new Date(hoy);
        break;
        
      case '7dias':
        this.fechaInicio = new Date(hoy);
        this.fechaFin = new Date(hoy);
        this.fechaFin.setDate(this.fechaFin.getDate() + 7);
        break;
        
      case 'mes':
        this.fechaInicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        this.fechaFin = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0);
        break;
        
      case 'personalizado':
        this.mostrarFiltroPersonalizado = true;
        this.actualizarFechasString();
        return; // No cargar automáticamente
    }
    
    this.actualizarFechasString();
    this.cargarDashboard();
  }

  toggleFiltroPersonalizado(): void {
    this.mostrarFiltroPersonalizado = !this.mostrarFiltroPersonalizado;
    if (this.mostrarFiltroPersonalizado) {
      this.filtroActivo = 'personalizado';
      this.actualizarFechasString();
    }
  }

  onFechaChange(): void {
    if (this.fechaInicioStr && this.fechaFinStr) {
      this.fechaInicio = new Date(this.fechaInicioStr);
      this.fechaFin = new Date(this.fechaFinStr);
    }
  }

  aplicarFiltroPersonalizado(): void {
    if (this.fechaInicioStr && this.fechaFinStr) {
      this.fechaInicio = new Date(this.fechaInicioStr);
      this.fechaFin = new Date(this.fechaFinStr);
      
      if (this.fechaInicio > this.fechaFin) {
        alert('La fecha de inicio debe ser anterior a la fecha de fin');
        return;
      }
      
      this.cargarDashboard();
    }
  }

  private actualizarFechasString(): void {
    this.fechaInicioStr = this.fechaInicio.toISOString().split('T')[0];
    this.fechaFinStr = this.fechaFin.toISOString().split('T')[0];
  }

  // Calcular días restantes
  private calcularDiasRestantes(fecha: string): number {
    const hoy = new Date();
    const fechaObj = new Date(fecha);
    return Math.ceil((fechaObj.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
  }

  // Determinar color de alerta
  private determinarColor(dias: number): 'rojo' | 'amarillo' | 'verde' {
    if (dias <= 5) return 'rojo';
    if (dias <= 10) return 'amarillo';
    return 'verde';
  }

  // Getters para citas por color
  get citasRojas(): CitaProgramadaDto[] {
    if (!this.dashboardData?.citasProgramadas) return [];
    return this.dashboardData.citasProgramadas.filter(cita => {
      const dias = this.calcularDiasRestantes(cita.fechaProgramada);
      return this.determinarColor(dias) === 'rojo';
    });
  }

  get citasAmarillas(): CitaProgramadaDto[] {
    if (!this.dashboardData?.citasProgramadas) return [];
    return this.dashboardData.citasProgramadas.filter(cita => {
      const dias = this.calcularDiasRestantes(cita.fechaProgramada);
      return this.determinarColor(dias) === 'amarillo';
    });
  }

  get citasVerdes(): CitaProgramadaDto[] {
    if (!this.dashboardData?.citasProgramadas) return [];
    return this.dashboardData.citasProgramadas.filter(cita => {
      const dias = this.calcularDiasRestantes(cita.fechaProgramada);
      return this.determinarColor(dias) === 'verde';
    });
  }

  // Getters para compras por color
  get comprasRojas(): CompraAsignadaDto[] {
    if (!this.dashboardData?.comprasAsignadas) return [];
    return this.dashboardData.comprasAsignadas.filter(compra => {
      const dias = this.calcularDiasRestantes(compra.orden.fechaLimite);
      return this.determinarColor(dias) === 'rojo';
    });
  }

  get comprasAmarillas(): CompraAsignadaDto[] {
    if (!this.dashboardData?.comprasAsignadas) return [];
    return this.dashboardData.comprasAsignadas.filter(compra => {
      const dias = this.calcularDiasRestantes(compra.orden.fechaLimite);
      return this.determinarColor(dias) === 'amarillo';
    });
  }

  get comprasVerdes(): CompraAsignadaDto[] {
    if (!this.dashboardData?.comprasAsignadas) return [];
    return this.dashboardData.comprasAsignadas.filter(compra => {
      const dias = this.calcularDiasRestantes(compra.orden.fechaLimite);
      return this.determinarColor(dias) === 'verde';
    });
  }

  // Métodos auxiliares
  getDiasRestantesCita(cita: CitaProgramadaDto): number {
    return this.calcularDiasRestantes(cita.fechaProgramada);
  }

  getDiasRestantesCompra(compra: CompraAsignadaDto): number {
    return this.calcularDiasRestantes(compra.orden.fechaLimite);
  }

  formatearFecha(fecha: string | Date): string {
    const fechaObj = typeof fecha === 'string' ? new Date(fecha) : fecha;
    return formatDate(fechaObj, 'dd/MM/yyyy', 'es');
  }

  formatearHora(hora: string): string {
    return hora.substring(0, 5); // HH:MM
  }

  formatearMoneda(monto: string | number): string {
    const valor = typeof monto === 'string' ? parseFloat(monto) : monto;
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN'
    }).format(valor || 0);
  }

  recargarDatos(): void {
    console.log('🔄 Recargando datos...');
    this.cargarDashboard();
  }
}

