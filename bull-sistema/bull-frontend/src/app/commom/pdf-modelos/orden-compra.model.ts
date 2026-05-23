import { jsPDF } from 'jspdf';

export interface DetalleCompraPdfDto {
  id: number;
  item_id: number;
  item_tipo: string;
  unidad: string;
  cantidad: number;
  costo_unidad: number;
  costo_total: number;
  estado: string;
  nombreItem: string;
  descripcionItem?: string;
  encargadoNombre?: string;
  proveedorNombre?: string;
}

export interface OrdenCompraPdfDto {
  id: number;
  codigo: string;
  fechaCreacion: Date;
  fechaLimite: Date;
  productos: number;
  servicios: number;
  presupuesto: number;
  costoTotal: number;
  estado: string;
  detalles: DetalleCompraPdfDto[];
}

export class OrdenCompraModel {
  
  /**
   * Genera PDF de orden de compra recibiendo objeto OrdenCompraPdfDto
   */
  static generarOrdenCompraPDF(orden: OrdenCompraPdfDto): jsPDF {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Colores del sistema (paleta profesional)
    const colors = {
      primary: [41, 84, 144],      // Azul corporativo
      secondary: [76, 175, 80],    // Verde acento
      accent: [255, 193, 7],       // Amarillo acento
      text: [33, 37, 41],          // Texto principal
      textLight: [108, 117, 125],  // Texto secundario
      background: [248, 249, 250], // Fondo suave
      success: [40, 167, 69],      // Verde éxito
      warning: [255, 193, 7],      // Amarillo advertencia
      danger: [220, 53, 69],       // Rojo advertencia
      border: [222, 226, 230],     // Bordes
      white: [255, 255, 255]       // Blanco
    };

    let currentY = 20;

    // === HEADER PROFESIONAL CON DEGRADADO ===
    // Fondo principal azul
    pdf.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.rect(0, 0, pageWidth, 50, 'F');
    
    // Gradiente simulado con rectángulos superpuestos
    for (let i = 0; i < 25; i++) {
      const shade = colors.primary[2] + (i * 2);
      pdf.setFillColor(colors.primary[0], colors.primary[1], Math.min(shade, 255));
      pdf.rect(0, 30 + i, pageWidth, 1, 'F');
    }
    
    // Marco decorativo
    pdf.setDrawColor(colors.white[0], colors.white[1], colors.white[2]);
    pdf.setLineWidth(2);
    pdf.rect(5, 5, pageWidth - 10, 40, 'S');
    
    // Logo placeholder (círculo con iniciales)
    pdf.setFillColor(colors.white[0], colors.white[1], colors.white[2]);
    pdf.circle(22, 25, 12, 'F');
    pdf.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('BP', 22, 27, { align: 'center' });
    
    // Información de la empresa
    pdf.setTextColor(colors.white[0], colors.white[1], colors.white[2]);
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text('BULL PET\'S', 40, 22);
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Centro Veterinario Especializado', 40, 28);
    pdf.text('Av. Veterinaria #123, Lima - Perú | Tel: (+51) 123-456-789', 40, 33);
    pdf.text('Email: info@bullpets.com | Web: www.bullpets.com', 40, 38);
    
    // Título del documento en el lado derecho
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('ORDEN DE COMPRA', pageWidth - 15, 22, { align: 'right' });
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Nº ${orden.codigo}`, pageWidth - 15, 30, { align: 'right' });
    pdf.text(`Fecha: ${new Date(orden.fechaCreacion).toLocaleDateString('es-PE')}`, pageWidth - 15, 36, { align: 'right' });

    currentY = 65;

    // === INFORMACIÓN DE LA ORDEN ===
    const infoSectionY = currentY;
    
    // Título de la sección
    pdf.setFillColor(colors.secondary[0], colors.secondary[1], colors.secondary[2]);
    pdf.roundedRect(15, infoSectionY, pageWidth - 30, 10, 2, 2, 'F');
    
    pdf.setTextColor(colors.white[0], colors.white[1], colors.white[2]);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('INFORMACIÓN DE LA ORDEN', 20, infoSectionY + 6);
    
    currentY = infoSectionY + 15;
    
    // Marco para los datos de la orden
    pdf.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
    pdf.setLineWidth(0.5);
    pdf.roundedRect(15, currentY, pageWidth - 30, 40, 2, 2, 'S');
    
    // Datos de la orden
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    
    let infoY = currentY + 8;
    const leftColumn = 20;
    const rightColumn = pageWidth / 2 + 10;
    
    // Columna izquierda
    pdf.setFont('helvetica', 'bold');
    pdf.text('ID Orden:', leftColumn, infoY);
    pdf.setFont('helvetica', 'normal');
    pdf.text(orden.id.toString(), leftColumn + 25, infoY);
    
    infoY += 7;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Código:', leftColumn, infoY);
    pdf.setFont('helvetica', 'normal');
    pdf.text(orden.codigo, leftColumn + 25, infoY);
    
    infoY += 7;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Estado:', leftColumn, infoY);
    pdf.setFont('helvetica', 'normal');
    
    // Color del estado
    switch(orden.estado.toLowerCase()) {
      case 'completada':
        pdf.setTextColor(colors.success[0], colors.success[1], colors.success[2]);
        break;
      case 'pendiente':
        pdf.setTextColor(colors.warning[0], colors.warning[1], colors.warning[2]);
        break;
      case 'cancelada':
        pdf.setTextColor(colors.danger[0], colors.danger[1], colors.danger[2]);
        break;
      default:
        pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    }
    pdf.text(orden.estado.toUpperCase(), leftColumn + 25, infoY);
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    
    infoY += 7;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Items:', leftColumn, infoY);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`${orden.productos} Productos, ${orden.servicios} Servicios`, leftColumn + 25, infoY);
    
    // Columna derecha
    infoY = currentY + 8;
    
    pdf.setFont('helvetica', 'bold');
    pdf.text('Fecha Creación:', rightColumn, infoY);
    pdf.setFont('helvetica', 'normal');
    pdf.text(new Date(orden.fechaCreacion).toLocaleDateString('es-PE'), rightColumn + 35, infoY);
    
    infoY += 7;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Fecha Límite:', rightColumn, infoY);
    pdf.setFont('helvetica', 'normal');
    
    // Color de la fecha límite según proximidad
    const fechaLimite = new Date(orden.fechaLimite);
    const hoy = new Date();
    const diasRestantes = Math.ceil((fechaLimite.getTime() - hoy.getTime()) / (1000 * 3600 * 24));
    
    if (diasRestantes < 0) {
      pdf.setTextColor(colors.danger[0], colors.danger[1], colors.danger[2]);
    } else if (diasRestantes <= 7) {
      pdf.setTextColor(colors.warning[0], colors.warning[1], colors.warning[2]);
    } else {
      pdf.setTextColor(colors.success[0], colors.success[1], colors.success[2]);
    }
    
    pdf.text(fechaLimite.toLocaleDateString('es-PE'), rightColumn + 35, infoY);
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    
    infoY += 7;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Presupuesto:', rightColumn, infoY);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`S/ ${Number(orden.presupuesto).toFixed(2)}`, rightColumn + 35, infoY);
    
    infoY += 7;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Costo Total:', rightColumn, infoY);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`S/ ${Number(orden.costoTotal).toFixed(2)}`, rightColumn + 35, infoY);
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    
    currentY += 55;

    // === TABLA DE DETALLES ===
    const tableStartX = 15;
    const rowHeight = 12;
    const headerHeight = 14;
    const tableMaxWidth = pageWidth - 30;
    
    // Configuración de columnas optimizada para A4
    const columns = [
      { title: '#', width: 12, x: tableStartX, align: 'center' as const },
      { title: 'Producto/Servicio', width: 60, x: tableStartX + 12, align: 'left' as const },
      { title: 'Tipo', width: 20, x: tableStartX + 72, align: 'center' as const },
      { title: 'Cant.', width: 18, x: tableStartX + 92, align: 'center' as const },
      { title: 'P. Unit.', width: 22, x: tableStartX + 110, align: 'right' as const },
      { title: 'Subtotal', width: 22, x: tableStartX + 132, align: 'right' as const },
      { title: 'Estado', width: 26, x: tableStartX + 154, align: 'center' as const }
    ];

    const tableWidth = columns.reduce((sum, col) => sum + col.width, 0);
    
    // Título de la tabla
    pdf.setFillColor(colors.accent[0], colors.accent[1], colors.accent[2]);
    pdf.roundedRect(tableStartX, currentY, tableWidth, 10, 2, 2, 'F');
    
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('DETALLES DE LA ORDEN', tableStartX + 5, currentY + 6);
    
    currentY += 15;
    
    // Header de la tabla
    pdf.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.roundedRect(tableStartX, currentY, tableWidth, headerHeight, 2, 2, 'F');
    
    // Texto del header
    pdf.setTextColor(colors.white[0], colors.white[1], colors.white[2]);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    
    columns.forEach(col => {
      const textX = col.align === 'center' ? col.x + col.width / 2 : 
                   col.align === 'right' ? col.x + col.width - 3 : 
                   col.x + 3;
      pdf.text(col.title, textX, currentY + 9, { align: col.align });
    });
    
    currentY += headerHeight;

    // Filas de datos
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    
    orden.detalles.forEach((detalle, index) => {
      // Control de página
      if (currentY > 240) {
        pdf.addPage();
        currentY = 30;
        
        // Repetir header en nueva página
        pdf.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
        pdf.roundedRect(tableStartX, currentY, tableWidth, headerHeight, 2, 2, 'F');
        
        pdf.setTextColor(colors.white[0], colors.white[1], colors.white[2]);
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'bold');
        columns.forEach(col => {
          const textX = col.align === 'center' ? col.x + col.width / 2 : 
                       col.align === 'right' ? col.x + col.width - 3 : 
                       col.x + 3;
          pdf.text(col.title, textX, currentY + 9, { align: col.align });
        });
        currentY += headerHeight;
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
      }
      
      // Fondo alternado para las filas
      if (index % 2 === 1) {
        pdf.setFillColor(colors.background[0], colors.background[1], colors.background[2]);
        pdf.rect(tableStartX, currentY, tableWidth, rowHeight, 'F');
      }
      
      // Bordes de la fila
      pdf.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
      pdf.setLineWidth(0.1);
      pdf.rect(tableStartX, currentY, tableWidth, rowHeight, 'S');
      
      const textY = currentY + 8;
      
      // Número de fila
      pdf.text((index + 1).toString(), columns[0].x + columns[0].width / 2, textY, { align: 'center' });
      
      // Nombre del producto/servicio (truncar si es muy largo)
      const maxNombreLength = 35;
      const nombreTruncado = detalle.nombreItem.length > maxNombreLength ? 
        detalle.nombreItem.substring(0, maxNombreLength) + '...' : 
        detalle.nombreItem;
      pdf.text(nombreTruncado, columns[1].x + 2, textY);
      
      // Tipo
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7);
      if (detalle.item_tipo.toLowerCase() === 'producto') {
        pdf.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
        pdf.text('PROD', columns[2].x + columns[2].width / 2, textY, { align: 'center' });
      } else {
        pdf.setTextColor(colors.secondary[0], colors.secondary[1], colors.secondary[2]);
        pdf.text('SERV', columns[2].x + columns[2].width / 2, textY, { align: 'center' });
      }
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
      
      // Cantidad
      pdf.text(detalle.cantidad.toString(), columns[3].x + columns[3].width / 2, textY, { align: 'center' });
      
      // Precio unitario
      pdf.text(`S/ ${Number(detalle.costo_unidad).toFixed(2)}`, columns[4].x + columns[4].width - 2, textY, { align: 'right' });
      
      // Subtotal
      pdf.setFont('helvetica', 'bold');
      pdf.text(`S/ ${Number(detalle.costo_total).toFixed(2)}`, columns[5].x + columns[5].width - 2, textY, { align: 'right' });
      pdf.setFont('helvetica', 'normal');
      
      // Estado
      pdf.setFontSize(7);
      pdf.setFont('helvetica', 'bold');
      switch(detalle.estado.toLowerCase()) {
        case 'completada':
          pdf.setTextColor(colors.success[0], colors.success[1], colors.success[2]);
          pdf.text('COMPLETO', columns[6].x + columns[6].width / 2, textY, { align: 'center' });
          break;
        case 'pendiente':
        case 'no_asignada':
          pdf.setTextColor(colors.warning[0], colors.warning[1], colors.warning[2]);
          pdf.text('PENDIENTE', columns[6].x + columns[6].width / 2, textY, { align: 'center' });
          break;
        case 'cancelada':
          pdf.setTextColor(colors.danger[0], colors.danger[1], colors.danger[2]);
          pdf.text('CANCELADO', columns[6].x + columns[6].width / 2, textY, { align: 'center' });
          break;
        default:
          pdf.setTextColor(colors.textLight[0], colors.textLight[1], colors.textLight[2]);
          pdf.text(detalle.estado.toUpperCase(), columns[6].x + columns[6].width / 2, textY, { align: 'center' });
      }
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
      
      currentY += rowHeight;
    });

    // === RESUMEN FINANCIERO ===
    currentY += 10;
    
    const resumenX = tableStartX + tableWidth - 80;
    const resumenWidth = 75;
    
    // Marco del resumen
    pdf.setFillColor(colors.background[0], colors.background[1], colors.background[2]);
    pdf.roundedRect(resumenX, currentY, resumenWidth, 35, 2, 2, 'F');
    
    pdf.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
    pdf.setLineWidth(0.5);
    pdf.roundedRect(resumenX, currentY, resumenWidth, 35, 2, 2, 'S');
    
    // Título del resumen
    pdf.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.roundedRect(resumenX, currentY, resumenWidth, 8, 2, 2, 'F');
    
    pdf.setTextColor(colors.white[0], colors.white[1], colors.white[2]);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    pdf.text('RESUMEN FINANCIERO', resumenX + resumenWidth / 2, currentY + 5, { align: 'center' });
    
    currentY += 12;
    
    // Datos del resumen
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    
    pdf.setFont('helvetica', 'bold');
    pdf.text('Presupuesto Total:', resumenX + 3, currentY);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`S/ ${Number(orden.presupuesto).toFixed(2)}`, resumenX + resumenWidth - 3, currentY, { align: 'right' });
    
    currentY += 6;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Costo Actual:', resumenX + 3, currentY);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`S/ ${Number(orden.costoTotal).toFixed(2)}`, resumenX + resumenWidth - 3, currentY, { align: 'right' });
    
    currentY += 6;
    pdf.setFont('helvetica', 'bold');
    pdf.text('Saldo Disponible:', resumenX + 3, currentY);
    pdf.setFont('helvetica', 'normal');
    
    const presupuestoNum = Number(orden.presupuesto);
    const costoTotalNum = Number(orden.costoTotal);
    const saldoDisponible = presupuestoNum - costoTotalNum;
    if (saldoDisponible < 0) {
      pdf.setTextColor(colors.danger[0], colors.danger[1], colors.danger[2]);
    } else if (saldoDisponible < presupuestoNum * 0.1) {
      pdf.setTextColor(colors.warning[0], colors.warning[1], colors.warning[2]);
    } else {
      pdf.setTextColor(colors.success[0], colors.success[1], colors.success[2]);
    }
    pdf.text(`S/ ${saldoDisponible.toFixed(2)}`, resumenX + resumenWidth - 3, currentY, { align: 'right' });

    currentY += 20;

    // === OBSERVACIONES ===
    if (currentY < pageHeight - 50) {
      pdf.setFillColor(colors.accent[0], colors.accent[1], colors.accent[2]);
      pdf.roundedRect(15, currentY, pageWidth - 30, 8, 2, 2, 'F');
      
      pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text('OBSERVACIONES', 20, currentY + 5);
      
      currentY += 12;
      
      pdf.setTextColor(colors.textLight[0], colors.textLight[1], colors.textLight[2]);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'italic');
      pdf.text('• Todos los precios están expresados en Soles Peruanos (PEN)', 20, currentY);
      currentY += 5;
      pdf.text('• Los productos/servicios deben ser entregados antes de la fecha límite establecida', 20, currentY);
      currentY += 5;
      pdf.text('• Cualquier modificación debe ser autorizada por el área de compras', 20, currentY);
      
      currentY += 15;
      
      // Mensaje final
      pdf.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('¡Gracias por ser parte de Bull Pet\'s!', pageWidth / 2, currentY, { align: 'center' });
      
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(colors.textLight[0], colors.textLight[1], colors.textLight[2]);
      pdf.text('Comprometidos con la salud y bienestar de las mascotas', pageWidth / 2, currentY + 6, { align: 'center' });
    }

    // === FOOTER PROFESIONAL ===
    const footerY = pageHeight - 25;
    
    // Línea superior del footer
    pdf.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
    pdf.setLineWidth(0.5);
    pdf.line(20, footerY - 5, pageWidth - 20, footerY - 5);
    
    // Información de generación
    pdf.setTextColor(colors.textLight[0], colors.textLight[1], colors.textLight[2]);
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    
    const fechaGeneracion = new Date();
    const fechaTexto = `Documento generado el ${fechaGeneracion.toLocaleDateString('es-PE')}`;
    const horaTexto = `a las ${fechaGeneracion.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`;
    
    pdf.text(fechaTexto, 20, footerY);
    pdf.text(horaTexto, pageWidth - 20, footerY, { align: 'right' });
    
    // Texto central del footer
    pdf.setFont('helvetica', 'italic');
    pdf.text('Bull Pet\'s - Sistema de Gestión de Órdenes de Compra', pageWidth / 2, footerY, { align: 'center' });
    
    // Información legal
    pdf.setFontSize(7);
    pdf.text('Documento interno de gestión. Para consultas contacte al departamento de compras.', pageWidth / 2, footerY + 5, { align: 'center' });

    return pdf;
  }

  /**
   * Genera y descarga automáticamente el PDF
   */
  static generarYDescargarOrdenCompra(orden: OrdenCompraPdfDto): void {
    const pdf = this.generarOrdenCompraPDF(orden);
    const fileName = `orden-compra-${orden.codigo.toLowerCase()}.pdf`;
    pdf.save(fileName);
  }
}