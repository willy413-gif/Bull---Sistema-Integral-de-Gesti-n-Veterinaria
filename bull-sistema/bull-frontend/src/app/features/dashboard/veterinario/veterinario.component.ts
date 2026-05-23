import { Component, OnInit, OnDestroy } from '@angular/core';
import { EmpleadosService } from '../../../services/empleados.service';
import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { Subscription } from 'rxjs';
import {
  DashboardVeterinarioDto,
  CitaAtendidaVeterinarioDto,
  TratamientoActivoDto
} from '../dto/respuetas.dash';

@Component({
  selector: 'app-veterinario',
  templateUrl: './veterinario.component.html',
  styleUrls: ['./veterinario.component.css']
})
export class VeterinarioComponent implements OnInit, OnDestroy {
  // Datos del dashboard
  dashboardData: DashboardVeterinarioDto | null = null;
  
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
    
    console.log('🩺 Cargando dashboard veterinario...');
    console.log('📅 Fecha inicio:', this.fechaInicio.toISOString().split('T')[0]);
    console.log('📅 Fecha fin:', this.fechaFin.toISOString().split('T')[0]);
    
    const sub = this.empleadosService.dashboardVeterinario(
      this.fechaInicio,
      this.fechaFin
    ).subscribe({
      next: (response: DashboardVeterinarioDto) => {
        console.log('✅ Dashboard veterinario cargado:', response);
        this.dashboardData = response;
        this.loading = false;
      },
      error: (error: any) => {
        console.error('❌ Error al cargar dashboard veterinario:', error);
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
    } else {
      this.aplicarFiltroFecha('7dias');
    }
  }

  aplicarFiltroPersonalizado(): void {
    if (this.fechaInicioStr && this.fechaFinStr) {
      this.fechaInicio = new Date(this.fechaInicioStr);
      this.fechaFin = new Date(this.fechaFinStr);
      
      // Validar fechas
      if (this.fechaInicio > this.fechaFin) {
        this.error = 'La fecha de inicio no puede ser mayor que la fecha de fin';
        return;
      }
      
      this.cargarDashboard();
    }
  }

  private actualizarFechasString(): void {
    this.fechaInicioStr = this.fechaInicio.toISOString().split('T')[0];
    this.fechaFinStr = this.fechaFin.toISOString().split('T')[0];
  }

  // Métodos auxiliares para el template
  formatearFecha(fecha: string | Date): string {
    const fechaObj = typeof fecha === 'string' ? new Date(fecha) : fecha;
    return fechaObj.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit', 
      year: 'numeric'
    });
  }

  formatearHora(hora: string): string {
    return hora.substring(0, 5); // Formato HH:MM
  }

  getEstadoBadgeClass(estado: string): string {
    switch (estado.toLowerCase()) {
      case 'atendida':
        return 'bg-success';
      case 'programada':
        return 'bg-primary';
      case 'cancelada':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  }

  getTratamientoEstadoClass(estado: string): string {
    switch (estado.toLowerCase()) {
      case 'en_progreso':
        return 'text-primary';
      case 'completado':
        return 'text-success';
      case 'cancelado':
        return 'text-danger';
      default:
        return 'text-secondary';
    }
  }
}
