import { Component, OnInit, OnDestroy } from '@angular/core';
import { formatDate, registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { Subscription } from 'rxjs';
import { DashboardAdminDto, ProductoStockDto } from '../dto/respuetas.dash';
import { EmpleadosService } from '../../../services/empleados.service';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit, OnDestroy {
  // Datos del dashboard
  dashboardData: DashboardAdminDto | null = null;
  
  // Variables de estado
  loading = false;
  error: string | null = null;
  
  // Filtros de fecha
  filtroActivo: 'hoy' | '7dias' | 'mes' | 'personalizado' = 'mes';
  mostrarFiltroPersonalizado = false;
  fechaInicioStr: string = '';
  fechaFinStr: string = '';
  
  // Fechas para consulta
  fechaInicio = new Date();
  fechaFin = new Date();
  
  // Subscripciones
  private subscriptions: Subscription[] = [];

  // Variables para gráficos y tendencias
  productosStockCriticos: ProductoStockDto[] = [];
  
  constructor(private empleadosService: EmpleadosService) {
    registerLocaleData(localeEs);
    this.aplicarFiltroFecha('mes');
  }

  ngOnInit(): void {
    this.cargarDashboard();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  // === MÉTODOS DE FILTROS ===
  aplicarFiltroFecha(filtro: 'hoy' | '7dias' | 'mes' | 'personalizado'): void {
    this.filtroActivo = filtro;
    this.mostrarFiltroPersonalizado = false;
    
    const hoy = new Date();
    
    switch (filtro) {
      case 'hoy':
        this.fechaInicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
        this.fechaFin = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), 23, 59, 59);
        break;
        
      case '7dias':
        this.fechaInicio = new Date(hoy);
        this.fechaInicio.setDate(hoy.getDate() - 7);
        this.fechaFin = new Date(hoy);
        break;
        
      case 'mes':
        this.fechaInicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        this.fechaFin = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0, 23, 59, 59);
        break;
        
      case 'personalizado':
        this.mostrarFiltroPersonalizado = true;
        return;
    }
    
    this.actualizarStringsFecha();
    if (this.dashboardData) {
      this.cargarDashboard();
    }
  }

  toggleFiltroPersonalizado(): void {
    this.aplicarFiltroFecha('personalizado');
  }

  aplicarFiltroPersonalizado(): void {
    if (this.fechaInicioStr && this.fechaFinStr) {
      this.fechaInicio = new Date(this.fechaInicioStr);
      this.fechaFin = new Date(this.fechaFinStr);
      this.fechaFin.setHours(23, 59, 59);
      this.filtroActivo = 'personalizado';
      this.cargarDashboard();
    }
  }

  private actualizarStringsFecha(): void {
    this.fechaInicioStr = formatDate(this.fechaInicio, 'yyyy-MM-dd', 'es-ES');
    this.fechaFinStr = formatDate(this.fechaFin, 'yyyy-MM-dd', 'es-ES');
  }

  // === MÉTODO DE CARGA ===
  async cargarDashboard(): Promise<void> {
    this.loading = true;
    this.error = null;
    
    try {
      const subscription = this.empleadosService.dashboardAdmin(this.fechaInicio, this.fechaFin)
        .subscribe({
          next: (data) => {
            this.dashboardData = data;
            this.procesarDatosDashboard();
            console.log('📊 Datos del dashboard admin:', data);
            this.loading = false;
          },
          error: (err) => {
            console.error('❌ Error al cargar el dashboard admin:', err);
            this.error = 'Error al cargar los datos del dashboard';
            this.loading = false;
          }
        });
      
      this.subscriptions.push(subscription);
    } catch (error) {
      this.error = 'Error al conectar con el servidor';
      this.loading = false;
    }
  }

  // === PROCESAMIENTO DE DATOS ===
  private procesarDatosDashboard(): void {
    if (!this.dashboardData) return;

    // Obtener productos con stock más crítico
    this.productosStockCriticos = [
      ...this.dashboardData.inventario.porPresentacion.unidades.productos,
      ...this.dashboardData.inventario.porPresentacion.cajas.productos,
      ...this.dashboardData.inventario.porPresentacion.blisters.productos
    ]
      .filter(p => p.criticidad === 'Crítico')
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 10); // Top 10 más críticos
  }

  // === MÉTODOS DE UTILIDAD ===
  formatearFecha(fecha: Date | string): string {
    const fechaObj = typeof fecha === 'string' ? new Date(fecha) : fecha;
    return formatDate(fechaObj, 'dd/MM/yyyy', 'es-ES');
  }

  formatearMoneda(valor: number): string {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN'
    }).format(valor);
  }

  formatearPorcentaje(valor: number): string {
    return `${valor.toFixed(1)}%`;
  }

  getEstadoCriticidad(criticidad: string): string {
    return criticidad === 'Crítico' ? 'critico' : 'bajo';
  }

  // === MÉTODOS PARA GRÁFICOS Y TENDENCIAS ===
  getChartDataVentas(): number[] {
    if (!this.dashboardData) return [];
    return [
      this.dashboardData.financiero.ingresos.numeroVentas,
      this.dashboardData.financiero.ingresos.ventasCanceladas
    ];
  }

  getChartLabelsVentas(): string[] {
    return ['Completadas', 'Canceladas'];
  }

  getChartDataCitas(): number[] {
    if (!this.dashboardData) return [];
    return [
      this.dashboardData.operaciones.citas.atendidas,
      this.dashboardData.operaciones.citas.programadas,
      this.dashboardData.operaciones.citas.canceladas
    ];
  }

  getChartLabelsCitas(): string[] {
    return ['Atendidas', 'Programadas', 'Canceladas'];
  }

  // Método para obtener color de progreso según porcentaje
  getProgressColor(porcentaje: number): string {
    if (porcentaje >= 80) return '#4CAF50'; // Verde
    if (porcentaje >= 60) return '#FF9800'; // Naranja
    return '#f44336'; // Rojo
  }

  // Método para obtener clase de badge según estado
  getBadgeClass(estado: string): string {
    switch (estado.toLowerCase()) {
      case 'activo':
        return 'badge-success';
      case 'crítico':
        return 'badge-danger';
      case 'bajo':
        return 'badge-warning';
      default:
        return 'badge-secondary';
    }
  }

  // Método para calcular altura de barras
  getBarHeight(valor: number, maximo: number): number {
    if (maximo === 0) return 0;
    return Math.min((valor / Math.max(maximo, 1)) * 100, 100);
  }

  // Método para Math en template
  getMaxValue(a: number, b: number): number {
    return Math.max(a, b);
  }

  // Métodos para gráfico de tendencias de ventas
  getTrendPoints(): any[] {
    if (!this.dashboardData) return [];
    
    // Simulación de datos de tendencia basados en las métricas actuales
    const totalVentas = this.dashboardData.financiero.ingresos.numeroVentas;
    const puntos = [];
    
    for (let i = 0; i < 7; i++) {
      const variacion = Math.random() * 0.3 + 0.85; // Variación del 85-115%
      const valor = Math.floor(totalVentas * variacion / 7);
      puntos.push({
        x: (i * 100) / 6, // Posición X en porcentaje
        y: (valor / Math.max(totalVentas / 7, 1)) * 80, // Posición Y en porcentaje
        value: valor,
        tooltip: `Día ${i + 1}: ${valor} ventas`
      });
    }
    
    return puntos;
  }

  getTrendLinePoints(): string {
    const points = this.getTrendPoints();
    return points.map(p => `${p.x},${100 - p.y}`).join(' ');
  }

  getChartLabels(): string[] {
    return ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  }

  getTendenciaVentas(): string {
    if (!this.dashboardData) return 'Estable';
    
    const points = this.getTrendPoints();
    if (points.length < 2) return 'Estable';
    
    const primero = points[0].y;
    const ultimo = points[points.length - 1].y;
    
    if (ultimo > primero * 1.1) return 'Ascendente';
    if (ultimo < primero * 0.9) return 'Descendente';
    return 'Estable';
  }

  getPromedioVentas(): number {
    if (!this.dashboardData) return 0;
    return this.dashboardData.financiero.ingresos.total / Math.max(this.dashboardData.financiero.ingresos.numeroVentas, 1);
  }

  // Métodos para gráfico comparativo
  getVentasPercentage(): number {
    if (!this.dashboardData) return 0;
    const ventas = this.dashboardData.financiero.ingresos.total;
    const compras = this.dashboardData.financiero.egresos.total;
    const maximo = Math.max(ventas, compras);
    return maximo > 0 ? (ventas / maximo) * 100 : 0;
  }

  getComprasPercentage(): number {
    if (!this.dashboardData) return 0;
    const ventas = this.dashboardData.financiero.ingresos.total;
    const compras = this.dashboardData.financiero.egresos.total;
    const maximo = Math.max(ventas, compras);
    return maximo > 0 ? (compras / maximo) * 100 : 0;
  }

  getDiferenciaVentasCompras(): number {
    if (!this.dashboardData) return 0;
    return this.dashboardData.financiero.ingresos.total - this.dashboardData.financiero.egresos.total;
  }

  getDiferenciaClass(): string {
    const diferencia = this.getDiferenciaVentasCompras();
    if (diferencia > 0) return 'positive';
    if (diferencia < 0) return 'negative';
    return 'neutral';
  }

  getRatioVentasCompras(): string {
    if (!this.dashboardData) return '0.0';
    const ventas = this.dashboardData.financiero.ingresos.total;
    const compras = this.dashboardData.financiero.egresos.total;
    
    if (compras === 0) return ventas > 0 ? '∞' : '0.0';
    return (ventas / compras).toFixed(1);
  }
}
