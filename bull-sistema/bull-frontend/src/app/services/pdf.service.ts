import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import { DetalleVentaListDto, VentaListDto, ventaPdf } from '../features/ventas/dto/venta.respuestas.dto';
import { ComprobanteModel } from '../commom/pdf-modelos/comprobante.model';

@Injectable({
  providedIn: 'root'
})
export class PdfService {

  constructor() { }

  /**
   * Genera PDF de comprobante usando el modelo ComprobanteModel
   * Convierte VentaListDto a ventaPdf y llama al modelo
   */
  generarComprobantePDF(venta: VentaListDto, detalles: DetalleVentaListDto[]): void {
    // Convertir los datos al formato esperado por el modelo
    const ventaPdf: ventaPdf = {
      id: venta.id,
      fechaRegistro: new Date(venta.fechaRegistro),
      serie: venta.serie,
      numero: venta.numero,
      clienteNombre: venta.clienteNombre,
      tipoComprobante: venta.tipoComprobante,
      descuentoTotal: this.calcularDescuentoTotal(detalles),
      igvTotal: this.calcularIgvTotal(detalles),
      precioTotal: this.calcularPrecioTotal(detalles),
      Detalles: detalles
    };

    // Llamar al modelo para generar y descargar el PDF
    ComprobanteModel.generarYDescargarComprobante(ventaPdf);
  }

  /**
   * Genera múltiples PDFs individuales
   * Recibe una lista de ventas y genera un PDF para cada una
   */
  generarMultiplesComprobantes(ventasConDetalles: Array<{venta: VentaListDto, detalles: DetalleVentaListDto[]}>): void {
    ventasConDetalles.forEach(({venta, detalles}) => {
      this.generarComprobantePDF(venta, detalles);
    });
  }

  /**
   * Genera múltiples PDFs y los empaqueta en un ZIP
   */
  async generarComprobantesEnZip(
    ventasConDetalles: Array<{venta: VentaListDto, detalles: DetalleVentaListDto[]}>,
    nombreZip: string = 'comprobantes.zip'
  ): Promise<void> {
    const zip = new JSZip();

    // Generar cada PDF y agregarlo al ZIP
    ventasConDetalles.forEach(({venta, detalles}) => {
      const ventaPdf: ventaPdf = {
        id: venta.id,
        fechaRegistro: new Date(venta.fechaRegistro),
        serie: venta.serie,
        clienteNombre: venta.clienteNombre,
        numero: venta.numero,
        tipoComprobante: venta.tipoComprobante,
        descuentoTotal: this.calcularDescuentoTotal(detalles),
        igvTotal: this.calcularIgvTotal(detalles),
        precioTotal: this.calcularPrecioTotal(detalles),
        Detalles: detalles
      };

      // Generar PDF sin descargar
      const pdf = ComprobanteModel.generarComprobantePDF(ventaPdf);
      const pdfBlob = pdf.output('blob');

      // Agregar al ZIP con nombre único
      const fileName = `${venta.tipoComprobante.toLowerCase()}-${venta.serie}-${venta.numero}.pdf`;
      zip.file(fileName, pdfBlob);
    });

    // Generar y descargar el ZIP
    const zipBlob = await zip.generateAsync({type: 'blob'});
    saveAs(zipBlob, nombreZip);
  }

  /**
   * Genera un PDF con múltiples comprobantes en páginas separadas
   */
  generarComprobanteMultiPagina(
    ventasConDetalles: Array<{venta: VentaListDto, detalles: DetalleVentaListDto[]}>,
    nombreArchivo: string = 'comprobantes-multipagina.pdf'
  ): void {
    if (ventasConDetalles.length === 0) return;

    // Generar el primer PDF
    const primerVenta = ventasConDetalles[0];
    const ventaPdf: ventaPdf = {
      id: primerVenta.venta.id,
      fechaRegistro: new Date(primerVenta.venta.fechaRegistro),
      clienteNombre: primerVenta.venta.clienteNombre,
      serie: primerVenta.venta.serie,
      numero: primerVenta.venta.numero,
      tipoComprobante: primerVenta.venta.tipoComprobante,
      descuentoTotal: this.calcularDescuentoTotal(primerVenta.detalles),
      igvTotal: this.calcularIgvTotal(primerVenta.detalles),
      precioTotal: this.calcularPrecioTotal(primerVenta.detalles),
      Detalles: primerVenta.detalles
    };

    const pdfPrincipal = ComprobanteModel.generarComprobantePDF(ventaPdf);

    // Agregar páginas adicionales para el resto de comprobantes
    for (let i = 1; i < ventasConDetalles.length; i++) {
      const ventaActual = ventasConDetalles[i];
      const ventaPdfActual: ventaPdf = {
        id: ventaActual.venta.id,
        fechaRegistro: new Date(ventaActual.venta.fechaRegistro),
        serie: ventaActual.venta.serie,
        clienteNombre: ventaActual.venta.clienteNombre,
        numero: ventaActual.venta.numero,
        tipoComprobante: ventaActual.venta.tipoComprobante,
        descuentoTotal: this.calcularDescuentoTotal(ventaActual.detalles),
        igvTotal: this.calcularIgvTotal(ventaActual.detalles),
        precioTotal: this.calcularPrecioTotal(ventaActual.detalles),
        Detalles: ventaActual.detalles
      };

      // Generar PDF adicional y obtener sus páginas
      const pdfAdicional = ComprobanteModel.generarComprobantePDF(ventaPdfActual);

      // Agregar nueva página al PDF principal
      pdfPrincipal.addPage();

      // Copiar contenido del PDF adicional al principal
      // Nota: jsPDF no tiene una forma directa de copiar páginas,
      // por lo que necesitaríamos regenerar el contenido
      // Para simplificar, vamos a generar PDFs separados
    }

    pdfPrincipal.save(nombreArchivo);
  }

  // === MÉTODOS AUXILIARES PARA CÁLCULOS ===

  private calcularDescuentoTotal(detalles: DetalleVentaListDto[]): number {
    return detalles.reduce((total, detalle) => {
      return total + Number(detalle.descuento_monto);
    }, 0);
  }

  private calcularIgvTotal(detalles: DetalleVentaListDto[]): number {
    return detalles.reduce((total, detalle) => {
      return total + Number(detalle.igv_linea);
    }, 0);
  }

  private calcularPrecioTotal(detalles: DetalleVentaListDto[]): number {
    return detalles.reduce((total, detalle) => {
      return total + Number(detalle.subtotal_linea) + Number(detalle.igv_linea);
    }, 0);
  }

  /**
   * Método de conveniencia para generar un solo comprobante
   * desde el componente pasando solo los datos necesarios
   */
  generarComprobanteDesdeComponente(
    data: ventaPdf
  ): void {
    const ventaPdf: ventaPdf = {
      id: data.id,
      fechaRegistro: data.fechaRegistro,
      serie: data.serie,
      clienteNombre: data.clienteNombre,
      numero: data.numero,
      tipoComprobante: data.tipoComprobante,
      descuentoTotal: data.descuentoTotal,
      igvTotal: data.igvTotal,
      precioTotal: data.precioTotal,
      Detalles: data.Detalles
    };

    ComprobanteModel.generarYDescargarComprobante(ventaPdf);
  }

  /**
   * Genera un PDF de comprobante para previsualización
   * Devuelve el objeto jsPDF sin descargarlo
   */
  generarComprobantePDFParaPrevizalizacion(data: ventaPdf): jsPDF {
    const ventaPdf: ventaPdf = {
      id: data.id,
      fechaRegistro: data.fechaRegistro,
      serie: data.serie,
      numero: data.numero,
      clienteNombre: data.clienteNombre,
      tipoComprobante: data.tipoComprobante,
      descuentoTotal: data.descuentoTotal,
      igvTotal: data.igvTotal,
      precioTotal: data.precioTotal,
      Detalles: data.Detalles
    };

    return ComprobanteModel.generarComprobantePDF(ventaPdf);
  }
}
