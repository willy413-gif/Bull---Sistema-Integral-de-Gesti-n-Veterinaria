import { jsPDF } from 'jspdf';
import { DetalleVentaListDto, ventaPdf } from '../../features/ventas/dto/venta.respuestas.dto';

export class ComprobanteModel {

  /**
   * Genera PDF de comprobante recibiendo objeto ventaPdf
   */
  static generarComprobantePDF(venta: ventaPdf): jsPDF {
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
      danger: [220, 53, 69],       // Rojo advertencia
      border: [222, 226, 230]      // Bordes
    };

    let currentY = 20;

    // === HEADER PROFESIONAL CON DEGRADADO ===
    // Fondo principal azul
    pdf.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.rect(0, 0, pageWidth, 45, 'F');
    
    // Gradiente simulado con rectángulos superpuestos
    for (let i = 0; i < 20; i++) {
      const shade = colors.primary[2] + (i * 2);
      pdf.setFillColor(colors.primary[0], colors.primary[1], Math.min(shade, 255));
      pdf.rect(0, 25 + i, pageWidth, 1, 'F');
    }
    
    // Marco decorativo
    pdf.setDrawColor(255, 255, 255);
    pdf.setLineWidth(2);
    pdf.rect(5, 5, pageWidth - 10, 35, 'S');
    
    // Logo placeholder (círculo con iniciales)
    pdf.setFillColor(255, 255, 255);
    pdf.circle(22, 22, 10, 'F');
    pdf.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('BP', 22, 25, { align: 'center' });
    
    // Información de la empresa
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text('BULL PET\'S', 40, 20);
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text('CLÍNICA VETERINARIA', 40, 28);
    
    pdf.setFontSize(8);
    pdf.text('Sistema de Gestión Integral', 40, 35);
    
    // Información de contacto (lado derecho)
    const contactX = pageWidth - 80;
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Tel: (+51) 123-456-789', contactX, 15);
    pdf.text('Email: info@bullpets.com', contactX, 20);
    pdf.text('Web: www.bullpets.com', contactX, 25);
    pdf.text('Lima - Perú', contactX, 30);

    currentY = 55;

    // === INFORMACIÓN DEL COMPROBANTE (DISEÑO MODULAR) ===
    // Sección principal del documento
    pdf.setFillColor(colors.background[0], colors.background[1], colors.background[2]);
    pdf.roundedRect(15, currentY, pageWidth - 30, 30, 3, 3, 'F');
    
    // Borde decorativo
    pdf.setDrawColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.setLineWidth(0.5);
    pdf.roundedRect(15, currentY, pageWidth - 30, 30, 3, 3, 'S');
    
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    
    // Título del documento con estilo
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    const docTitle = `${venta.tipoComprobante.toUpperCase()}`;
    pdf.text(docTitle, 20, currentY + 10);
    
    // Número del documento destacado
    pdf.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.roundedRect(pageWidth - 75, currentY + 3, 55, 10, 2, 2, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`N° ${venta.serie}-${venta.numero}`, pageWidth - 47, currentY + 10, { align: 'center' });
    
    // Información del documento
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    
    // ID de venta y fecha en la misma línea
    pdf.setFont('helvetica', 'bold');
    pdf.text('ID Venta:', 20, currentY + 18);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`#${venta.id.toString().padStart(6, '0')}`, 48, currentY + 18);
    
    // Fecha y hora
    pdf.setFont('helvetica', 'bold');
    pdf.text('Fecha y Hora:', 20, currentY + 25);
    pdf.setFont('helvetica', 'normal');
    const fecha = new Date(venta.fechaRegistro);
    const fechaFormateada = `${fecha.toLocaleDateString('es-PE')} - ${fecha.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`;
    pdf.text(fechaFormateada, 58, currentY + 25);
    
    currentY += 40;

    // === TABLA DE DETALLES PROFESIONAL ===
    // Título de sección
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.text('DETALLES DEL COMPROBANTE', 20, currentY);
    
    // Línea decorativa
    pdf.setDrawColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.setLineWidth(1);
    pdf.line(20, currentY + 2, pageWidth - 20, currentY + 2);
    
    // Mostrar aviso si hay detalles cancelados
    const detallesCancelados = venta.Detalles.filter(detalle => detalle.estado === 'cancelada');
    if (detallesCancelados.length > 0) {
      currentY += 10;
      pdf.setFillColor(255, 243, 205); // Fondo amarillo suave
      pdf.roundedRect(20, currentY - 2, pageWidth - 40, 8, 2, 2, 'F');
      pdf.setDrawColor(colors.accent[0], colors.accent[1], colors.accent[2]);
      pdf.roundedRect(20, currentY - 2, pageWidth - 40, 8, 2, 2);
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'italic');
      pdf.setTextColor(colors.danger[0], colors.danger[1], colors.danger[2]);
      pdf.text(`⚠ AVISO: ${detallesCancelados.length} detalle(s) cancelado(s) no incluido(s) en totales`, 25, currentY + 2);
      pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
      currentY += 8;
    }
    
    currentY += 15;

    // === INFORMACIÓN DEL CLIENTE ===
    if (venta.clienteNombre || venta.clienteDocumento || venta.clienteTelefono || venta.clienteEmail) {
      const clienteSectionY = currentY;
      
      // Título de la sección
      pdf.setFillColor(colors.secondary[0], colors.secondary[1], colors.secondary[2]);
      pdf.roundedRect(15, clienteSectionY, pageWidth - 30, 8, 2, 2, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text('INFORMACIÓN DEL CLIENTE', 20, clienteSectionY + 5);
      
      currentY = clienteSectionY + 12;
      
      // Marco para los datos del cliente
      pdf.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
      pdf.setLineWidth(0.5);
      
      const clienteDataHeight = venta.clienteDireccion ? 35 : 25; // Ajustar altura según si hay dirección
      pdf.roundedRect(15, currentY, pageWidth - 30, clienteDataHeight, 2, 2, 'S');
      
      // Datos del cliente
      pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      
      let clienteY = currentY + 7;
      const leftColumn = 20;
      const rightColumn = pageWidth / 2 + 10;
      
      // Columna izquierda
      if (venta.clienteNombre) {
        pdf.setFont('helvetica', 'bold');
        pdf.text('Cliente:', leftColumn, clienteY);
        pdf.setFont('helvetica', 'normal');
        pdf.text(venta.clienteNombre, leftColumn + 25, clienteY);
        clienteY += 8;
      }
      
      if (venta.clienteDocumento) {
        pdf.setFont('helvetica', 'bold');
        pdf.text('Documento:', leftColumn, clienteY);
        pdf.setFont('helvetica', 'normal');
        pdf.text(venta.clienteDocumento, leftColumn + 35, clienteY);
        clienteY += 8;
      }
      
      // Columna derecha
      clienteY = currentY + 7;
      
      if (venta.clienteTelefono) {
        pdf.setFont('helvetica', 'bold');
        pdf.text('Teléfono:', rightColumn, clienteY);
        pdf.setFont('helvetica', 'normal');
        pdf.text(venta.clienteTelefono, rightColumn + 30, clienteY);
        clienteY += 8;
      }
      
      if (venta.clienteEmail) {
        pdf.setFont('helvetica', 'bold');
        pdf.text('Email:', rightColumn, clienteY);
        pdf.setFont('helvetica', 'normal');
        
        // Truncar email si es muy largo para evitar desbordamiento
        const maxEmailLength = 35;
        const emailText = venta.clienteEmail.length > maxEmailLength ? 
          venta.clienteEmail.substring(0, maxEmailLength) + '...' : 
          venta.clienteEmail;
        
        pdf.text(emailText, rightColumn + 20, clienteY);
        clienteY += 8;
      }
      
      // Dirección en una línea separada si existe
      if (venta.clienteDireccion) {
        pdf.setFont('helvetica', 'bold');
        pdf.text('Dirección:', leftColumn, clienteY);
        pdf.setFont('helvetica', 'normal');
        
        // Truncar dirección si es muy larga
        const maxDireccionLength = 70;
        const direccionText = venta.clienteDireccion.length > maxDireccionLength ? 
          venta.clienteDireccion.substring(0, maxDireccionLength) + '...' : 
          venta.clienteDireccion;
        
        pdf.text(direccionText, leftColumn + 30, clienteY);
      }
      
      currentY += clienteDataHeight + 15;
    } else {
      currentY += 10;
    }

    // Header de la tabla con diseño mejorado
    const tableStartX = 15;
    const rowHeight = 10;
    const headerHeight = 12;
    const tableMaxWidth = pageWidth - 30; // Márgenes de 15px a cada lado
    
    // Configuración de columnas optimizada para A4 (210mm)
    const columns = [
      { title: '#', width: 15, x: tableStartX, align: 'center' as const },
      { title: 'Producto/Servicio', width: 75, x: tableStartX + 15, align: 'left' as const },
      { title: 'Cant.', width: 20, x: tableStartX + 90, align: 'center' as const },
      { title: 'P. Unit.', width: 25, x: tableStartX + 110, align: 'right' as const },
      { title: 'Subtotal', width: 25, x: tableStartX + 135, align: 'right' as const },
      { title: 'IGV (18%)', width: 25, x: tableStartX + 160, align: 'right' as const }
    ];

    const tableWidth = columns.reduce((sum, col) => sum + col.width, 0);
    
    // Header con gradiente
    pdf.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.roundedRect(tableStartX, currentY, tableWidth, headerHeight, 2, 2, 'F');
    
    // Texto del header
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    
    columns.forEach(col => {
      const textX = col.align === 'center' ? col.x + col.width / 2 : 
                   col.align === 'right' ? col.x + col.width - 3 : 
                   col.x + 3;
      pdf.text(col.title, textX, currentY + 7, { align: col.align });
    });
    
    currentY += headerHeight;

    // Filas de datos con diseño mejorado
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    
    // Filtrar solo detalles atendidos
    const detallesAtendidos = venta.Detalles.filter(detalle => detalle.estado === 'atendida');
    
    detallesAtendidos.forEach((detalle, index) => {
      // Control de página
      if (currentY > 240) {
        pdf.addPage();
        currentY = 30;
        
        // Repetir header en nueva página
        pdf.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
        pdf.roundedRect(tableStartX, currentY, tableWidth, headerHeight, 2, 2, 'F');
        
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        columns.forEach(col => {
          const textX = col.align === 'center' ? col.x + col.width / 2 : 
                       col.align === 'right' ? col.x + col.width - 3 : 
                       col.x + 3;
          pdf.text(col.title, textX, currentY + 7, { align: col.align });
        });
        currentY += headerHeight;
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
      }

      // Fondo alternado con diseño mejorado
      if (index % 2 === 1) {
        pdf.setFillColor(colors.background[0], colors.background[1], colors.background[2]);
        pdf.rect(tableStartX, currentY, tableWidth, rowHeight, 'F');
      }

      // Datos de la fila
      const rowData = [
        { text: (index + 1).toString(), align: 'center' as const },
        { text: detalle.nombreItem.length > 28 ? detalle.nombreItem.substring(0, 25) + '...' : detalle.nombreItem, align: 'left' as const },
        { text: detalle.cantidad.toString(), align: 'center' as const },
        { text: `S/ ${Number(detalle.precio_unidad).toFixed(2)}`, align: 'right' as const },
        { text: `S/ ${Number(detalle.subtotal_linea).toFixed(2)}`, align: 'right' as const },
        { text: `S/ ${Number(detalle.igv_linea).toFixed(2)}`, align: 'right' as const }
      ];

      columns.forEach((col, colIndex) => {
        const data = rowData[colIndex];
        const textX = data.align === 'center' ? col.x + col.width / 2 : 
                     data.align === 'right' ? col.x + col.width - 3 : 
                     col.x + 3;
        
        // Resaltar números monetarios
        if (colIndex >= 3) {
          pdf.setFont('helvetica', 'bold');
        } else {
          pdf.setFont('helvetica', 'normal');
        }
        
        pdf.text(data.text, textX, currentY + 6, { align: data.align });
      });

      // Borde sutil de la fila
      pdf.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
      pdf.setLineWidth(0.2);
      pdf.rect(tableStartX, currentY, tableWidth, rowHeight, 'S');
      
      currentY += rowHeight;
    });

    currentY += 15;

    // === SECCIÓN DE TOTALES PREMIUM ===
    const totalesX = pageWidth - 85;
    const totalesWidth = 75;
    const totalesHeight = 40;

    // Calcular totales solo de detalles atendidos
    const descuentoTotalAtendidos = detallesAtendidos.reduce((sum, detalle) => sum + Number(detalle.descuento_monto), 0);
    const igvTotalAtendidos = detallesAtendidos.reduce((sum, detalle) => sum + Number(detalle.igv_linea), 0);
    const subtotalAtendidos = detallesAtendidos.reduce((sum, detalle) => sum + Number(detalle.subtotal_linea), 0);
    const totalFinalAtendidos = subtotalAtendidos + igvTotalAtendidos;

    // Marco principal con sombra
    pdf.setFillColor(240, 240, 240);
    pdf.roundedRect(totalesX - 1, currentY + 1, totalesWidth, totalesHeight, 3, 3, 'F');
    
    // Fondo principal
    pdf.setFillColor(255, 255, 255);
    pdf.roundedRect(totalesX, currentY, totalesWidth, totalesHeight, 3, 3, 'F');
    
    // Borde elegante
    pdf.setDrawColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.setLineWidth(1);
    pdf.roundedRect(totalesX, currentY, totalesWidth, totalesHeight, 3, 3, 'S');

    pdf.setFontSize(10);
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    
    let yOffset = 7;
    
    // Subtotal
    pdf.setFont('helvetica', 'normal');
    pdf.text('Subtotal:', totalesX + 3, currentY + yOffset);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`S/ ${subtotalAtendidos.toFixed(2)}`, totalesX + totalesWidth - 3, currentY + yOffset, { align: 'right' });
    
    yOffset += 6;
    
    // Descuento (si existe)
    if (descuentoTotalAtendidos > 0) {
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(colors.danger[0], colors.danger[1], colors.danger[2]);
      pdf.text('Descuento:', totalesX + 3, currentY + yOffset);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`-S/ ${descuentoTotalAtendidos.toFixed(2)}`, totalesX + totalesWidth - 3, currentY + yOffset, { align: 'right' });
      yOffset += 6;
      pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    }
    
    // IGV
    pdf.setFont('helvetica', 'normal');
    pdf.text('IGV (18%):', totalesX + 3, currentY + yOffset);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`S/ ${igvTotalAtendidos.toFixed(2)}`, totalesX + totalesWidth - 3, currentY + yOffset, { align: 'right' });
    
    yOffset += 8;
    
    // Línea separadora
    pdf.setDrawColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.setLineWidth(0.5);
    pdf.line(totalesX + 3, currentY + yOffset - 1, totalesX + totalesWidth - 3, currentY + yOffset - 1);
    
    // Total final con destacado especial
    pdf.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    pdf.roundedRect(totalesX + 1, currentY + yOffset - 1, totalesWidth - 2, 10, 2, 2, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    pdf.text('TOTAL:', totalesX + 3, currentY + yOffset + 3);
    pdf.setFontSize(12);
    pdf.text(`S/ ${totalFinalAtendidos.toFixed(2)}`, totalesX + totalesWidth - 3, currentY + yOffset + 3, { align: 'right' });

    currentY += totalesHeight + 20;

    // === NOTA DE AGRADECIMIENTO ===
    if (currentY < pageHeight - 60) {
      pdf.setFillColor(colors.background[0], colors.background[1], colors.background[2]);
      pdf.roundedRect(20, currentY, pageWidth - 40, 25, 3, 3, 'F');
      
      pdf.setDrawColor(colors.secondary[0], colors.secondary[1], colors.secondary[2]);
      pdf.setLineWidth(0.5);
      pdf.roundedRect(20, currentY, pageWidth - 40, 25, 3, 3, 'S');
      
      pdf.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('¡Gracias por confiar en Bull Pet\'s!', pageWidth / 2, currentY + 8, { align: 'center' });
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(colors.textLight[0], colors.textLight[1], colors.textLight[2]);
      pdf.text('Cuidamos a tu mascota con amor y dedicación profesional', pageWidth / 2, currentY + 15, { align: 'center' });
      pdf.text('Para consultas o emergencias: (+51) 123-456-789', pageWidth / 2, currentY + 20, { align: 'center' });
    }

    // === FOOTER PROFESIONAL ===
    const footerY = pageHeight - 25;
    
    // Línea superior del footer
    pdf.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
    pdf.setLineWidth(0.5);
    pdf.line(20, footerY - 5, pageWidth - 20, footerY - 5);
    
    // Información de generación
    pdf.setTextColor(colors.textLight[0], colors.textLight[1], colors.textLight[2]);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    
    const fechaGeneracion = new Date();
    const fechaTexto = `Documento generado el ${fechaGeneracion.toLocaleDateString('es-PE')}`;
    const horaTexto = `a las ${fechaGeneracion.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`;
    
    pdf.text(fechaTexto, 20, footerY);
    pdf.text(horaTexto, pageWidth - 20, footerY, { align: 'right' });
    
    // Texto central del footer
    pdf.setFont('helvetica', 'italic');
    pdf.text('Bull Pet\'s - Sistema de Gestión Veterinaria', pageWidth / 2, footerY, { align: 'center' });
    
    // Información legal
    pdf.setFontSize(7);
    pdf.text('Documento válido sin firma ni sello. Para mayor información contacte a nuestras oficinas.', pageWidth / 2, footerY + 5, { align: 'center' });

    return pdf;
  }

  /**
   * Genera y descarga automáticamente el PDF
   */
  static generarYDescargarComprobante(venta: ventaPdf): void {
    const pdf = this.generarComprobantePDF(venta);
    const fileName = `${venta.tipoComprobante.toLowerCase()}-${venta.serie}-${venta.numero}.pdf`;
    pdf.save(fileName);
  }
}