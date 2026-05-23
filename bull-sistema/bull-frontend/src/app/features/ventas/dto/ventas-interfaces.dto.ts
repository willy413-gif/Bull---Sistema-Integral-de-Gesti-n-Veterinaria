// ========================================
// INTERFACES PARA ESTRUCTURA JSON EXACTA
// ========================================

import { estadoServicio } from "../../../commom/enums/estados.enum";
import { TipoServicio } from "../../../commom/enums/tipos.enum";

export interface DetalleVentaDTO {
  item_id: number;
  item_tipo: 'Producto' | 'Servicio';
  cantidad: number;
  unidad: string;
  precio_unidad: number;
  descuento_porcentaje: number;
  descuento_monto: number;
  subtotal_linea: number;
  igv_linea: number;
  encargado: number | null;
}

export interface VentaRequestDTO {
  serie: string;
  numero: number;
  tipoComprobante: string;
  cliente: number;
  encargado: number;
  detalles: DetalleVentaDTO[];
}

// ========================================
// INTERFACES PARA TRABAJO INTERNO
// ========================================

export interface ItemCanasta {
  id: number;
  nombre: string;
  tipo: 'Producto' | 'Servicio';
  cantidad: number;
  unidad: string; // 'unidad', 'caja', 'blister', 'hora'
  precio_unidad: number;
  descuento_porcentaje: number;
  subtotal_linea: number;
  igv_linea: number;
  encargado_id?: number;
  encargado_nombre?: string;
  // Datos adicionales para mostrar en UI
  imagen?: string;
  categoria?: string;
  stock?: number;
}

export interface ClienteSeleccionado {
  id: number;
  nombres: string;
  apellidos: string;
  documento: string;
  tipoDocumento: string;
  numeroDocumento: string;
  telefono?: string;
  email?: string;
}

export interface EncargadoSeleccionado {
  id: number;
  nombres: string;
  apellidos: string;
  cargo: string;
}

// ========================================
// INTERFACES PARA COMPONENTES SELECTORES
// ========================================

export interface ProductoParaAgregar {
  id: number;
  nombre: string;
  codigo: string;
  categoria: string;
  imagen?: string;
  presentaciones: {
    tipo: string; // 'unidad', 'caja', 'blister'
    precio: number;
    stock: number;
    stockMinimo: number;
  }[];
}

export interface ServicioParaAgregar {
  id: number;
  codigo: string;
  nombre: string;
  precio: number;
  estado: estadoServicio;
  tipo: TipoServicio;
}
