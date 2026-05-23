import { jsPDF } from 'jspdf';
import { CitaPdfDto } from '../../features/citas/dto/citas.respuestas.dto';

export class CitaModel {

  /**
   * Genera PDF de la cita con toda la información médica
   */
  static generarCitaPDF(cita: CitaPdfDto): jsPDF {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Colores del sistema veterinario
    const colors = {
      primary: [41, 84, 144],      // Azul corporativo
      secondary: [76, 175, 80],    // Verde salud
      accent: [255, 193, 7],       // Amarillo acento
      text: [33, 37, 41],          // Texto principal
      textLight: [108, 117, 125],  // Texto secundario
      background: [248, 249, 250], // Fondo suave
      success: [40, 167, 69],      // Verde éxito
      danger: [220, 53, 69],       // Rojo advertencia
      border: [222, 226, 230],     // Bordes
      medical: [0, 123, 191]       // Azul médico
    };

    let currentY = 20;

    // === HEADER MÉDICO PROFESIONAL ===
    // Fondo principal
    pdf.setFillColor(colors.medical[0], colors.medical[1], colors.medical[2]);
    pdf.rect(0, 0, pageWidth, 45, 'F');
    
    // Gradiente médico
    for (let i = 0; i < 20; i++) {
      const shade = colors.medical[2] + (i * 3);
      pdf.setFillColor(colors.medical[0], colors.medical[1], Math.min(shade, 255));
      pdf.rect(0, 25 + i, pageWidth, 1, 'F');
    }
    
    // Marco del header
    pdf.setDrawColor(255, 255, 255);
    pdf.setLineWidth(2);
    pdf.rect(5, 5, pageWidth - 10, 35, 'S');
    
    // Logo veterinario
    pdf.setFillColor(255, 255, 255);
    pdf.circle(22, 22, 10, 'F');
    pdf.setTextColor(colors.medical[0], colors.medical[1], colors.medical[2]);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('🐾', 22, 25, { align: 'center' });
    
    // Información de la clínica
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text('BULL PET\'S', 40, 20);
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text('CLÍNICA VETERINARIA', 40, 28);
    
    pdf.setFontSize(8);
    pdf.text('Ficha de Consulta Médica', 40, 35);
    
    // Información de contacto
    const contactX = pageWidth - 80;
    pdf.setFontSize(8);
    pdf.text('Tel: (+51) 123-456-789', contactX, 15);
    pdf.text('Email: info@bullpets.com', contactX, 20);
    pdf.text('Web: www.bullpets.com', contactX, 25);
    pdf.text('Lima - Perú', contactX, 30);

    currentY = 55;

    // === INFORMACIÓN DE LA CITA ===
    pdf.setFillColor(colors.background[0], colors.background[1], colors.background[2]);
    pdf.roundedRect(15, currentY, pageWidth - 30, 35, 3, 3, 'F');
    
    pdf.setDrawColor(colors.medical[0], colors.medical[1], colors.medical[2]);
    pdf.setLineWidth(0.5);
    pdf.roundedRect(15, currentY, pageWidth - 30, 35, 3, 3, 'S');
    
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    
    // Título principal
    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(colors.medical[0], colors.medical[1], colors.medical[2]);
    pdf.text('FICHA MÉDICA VETERINARIA', 20, currentY + 10);
    
    // ID de la cita destacado
    pdf.setFillColor(colors.medical[0], colors.medical[1], colors.medical[2]);
    pdf.roundedRect(pageWidth - 70, currentY + 3, 50, 10, 2, 2, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`CITA Nº ${cita.id.toString().padStart(6, '0')}`, pageWidth - 45, currentY + 10, { align: 'center' });
    
    // Información de la cita
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    
    const fechaCita = new Date(cita.fechaProgramada);
    const fechaFormateada = fechaCita.toLocaleDateString('es-PE');
    
    // Primera fila de información
    pdf.setFont('helvetica', 'bold');
    pdf.text('Fecha:', 20, currentY + 18);
    pdf.setFont('helvetica', 'normal');
    pdf.text(fechaFormateada, 45, currentY + 18);
    
    pdf.setFont('helvetica', 'bold');
    pdf.text('Hora:', 100, currentY + 18);
    pdf.setFont('helvetica', 'normal');
    pdf.text(cita.horaProgramada, 120, currentY + 18);
    
    pdf.setFont('helvetica', 'bold');
    pdf.text('Estado:', 160, currentY + 18);
    pdf.setFont('helvetica', 'normal');
    
    // Color del estado
    switch(cita.estado.toLowerCase()) {
      case 'completada':
      case 'atendida':
        pdf.setTextColor(colors.success[0], colors.success[1], colors.success[2]);
        break;
      case 'cancelada':
        pdf.setTextColor(colors.danger[0], colors.danger[1], colors.danger[2]);
        break;
      default:
        pdf.setTextColor(colors.accent[0], colors.accent[1], colors.accent[2]);
    }
    pdf.setFont('helvetica', 'bold');
    pdf.text(cita.estado.toUpperCase(), 180, currentY + 18);
    
    // Segunda fila
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Tipo de Consulta:', 20, currentY + 25);
    pdf.setFont('helvetica', 'normal');
    pdf.text(cita.tipoCita.nombre, 75, currentY + 25);
    
    pdf.setFont('helvetica', 'bold');
    pdf.text('Precio:', 145, currentY + 25);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`S/ ${Number(cita.tipoCita.precio).toFixed(2)}`, 170, currentY + 25);
    
    currentY += 45;

    // === INFORMACIÓN DEL PACIENTE ===
    pdf.setFillColor(colors.secondary[0], colors.secondary[1], colors.secondary[2]);
    pdf.roundedRect(15, currentY, pageWidth - 30, 8, 2, 2, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('INFORMACIÓN DEL PACIENTE', 20, currentY + 5);
    
    currentY += 12;
    
    // Marco para datos del paciente
    const pacienteHeight = 30;
    pdf.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
    pdf.setLineWidth(0.5);
    pdf.roundedRect(15, currentY, pageWidth - 30, pacienteHeight, 2, 2, 'S');
    
    pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    pdf.setFontSize(9);
    
    let pacienteY = currentY + 8;
    const leftCol = 20;
    const rightCol = pageWidth / 2 + 10;
    
    // Columna izquierda
    pdf.setFont('helvetica', 'bold');
    pdf.text('Nombre del Paciente:', leftCol, pacienteY);
    pdf.setFont('helvetica', 'normal');
    pdf.text(cita.paciente.nombre, leftCol + 55, pacienteY);
    pacienteY += 8;
    
    pdf.setFont('helvetica', 'bold');
    pdf.text('Raza:', leftCol, pacienteY);
    pdf.setFont('helvetica', 'normal');
    pdf.text(cita.paciente.raza, leftCol + 25, pacienteY);
    
    // Columna derecha
    pacienteY = currentY + 8;
    
    pdf.setFont('helvetica', 'bold');
    pdf.text('Propietario:', rightCol, pacienteY);
    pdf.setFont('helvetica', 'normal');
    pdf.text(cita.paciente.cliente.nombre, rightCol + 35, pacienteY);
    pacienteY += 8;
    
    pdf.setFont('helvetica', 'bold');
    pdf.text('Teléfono:', rightCol, pacienteY);
    pdf.setFont('helvetica', 'normal');
    pdf.text(cita.paciente.cliente.telefono, rightCol + 30, pacienteY);
    
    // Email si existe
    if (cita.paciente.cliente.email) {
      pacienteY += 8;
      pdf.setFont('helvetica', 'bold');
      pdf.text('Email:', leftCol, pacienteY);
      pdf.setFont('helvetica', 'normal');
      const email = cita.paciente.cliente.email.length > 35 ? 
        cita.paciente.cliente.email.substring(0, 32) + '...' : 
        cita.paciente.cliente.email;
      pdf.text(email, leftCol + 25, pacienteY);
    }
    
    currentY += pacienteHeight + 15;

    // === INFORMACIÓN DEL VETERINARIO ===
    if (cita.encargado) {
      pdf.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      pdf.roundedRect(15, currentY, pageWidth - 30, 8, 2, 2, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('VETERINARIO RESPONSABLE', 20, currentY + 5);
      
      currentY += 12;
      
      pdf.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
      pdf.roundedRect(15, currentY, pageWidth - 30, 15, 2, 2, 'S');
      
      pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
      pdf.setFontSize(9);
      
      pdf.setFont('helvetica', 'bold');
      pdf.text('Nombre:', 20, currentY + 8);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${cita.encargado.nombre} ${cita.encargado.apellido}`, 45, currentY + 8);
      
      pdf.setFont('helvetica', 'bold');
      pdf.text('DNI:', pageWidth - 80, currentY + 8);
      pdf.setFont('helvetica', 'normal');
      pdf.text(cita.encargado.dni, pageWidth - 60, currentY + 8);
      
      currentY += 20;
    }

    // === DIAGNÓSTICO ===
    if (cita.diagnostico) {
      pdf.setFillColor(colors.accent[0], colors.accent[1], colors.accent[2]);
      pdf.roundedRect(15, currentY, pageWidth - 30, 8, 2, 2, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('DIAGNÓSTICO MÉDICO', 20, currentY + 5);
      
      currentY += 12;
      
      const diagnosticoHeight = Math.max(35, Math.ceil(cita.diagnostico.sintomas.length / 80) * 6 + Math.ceil(cita.diagnostico.diagnostico.length / 80) * 6 + 20);
      
      pdf.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
      pdf.roundedRect(15, currentY, pageWidth - 30, diagnosticoHeight, 2, 2, 'S');
      
      pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
      pdf.setFontSize(9);
      
      let diagY = currentY + 8;
      
      // Síntomas
      pdf.setFont('helvetica', 'bold');
      pdf.text('Síntomas observados:', 20, diagY);
      diagY += 6;
      
      pdf.setFont('helvetica', 'normal');
      const sintomasLines = pdf.splitTextToSize(cita.diagnostico.sintomas, pageWidth - 50);
      pdf.text(sintomasLines, 20, diagY);
      diagY += sintomasLines.length * 5 + 5;
      
      // Diagnóstico
      pdf.setFont('helvetica', 'bold');
      pdf.text('Diagnóstico:', 20, diagY);
      diagY += 6;
      
      pdf.setFont('helvetica', 'normal');
      const diagnosticoLines = pdf.splitTextToSize(cita.diagnostico.diagnostico, pageWidth - 50);
      pdf.text(diagnosticoLines, 20, diagY);
      
      currentY += diagnosticoHeight + 15;
    }

    // === TRATAMIENTOS ===
    if (cita.tratamientos && cita.tratamientos.length > 0) {
      pdf.setFillColor(colors.secondary[0], colors.secondary[1], colors.secondary[2]);
      pdf.roundedRect(15, currentY, pageWidth - 30, 8, 2, 2, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('PLAN DE TRATAMIENTO', 20, currentY + 5);
      
      currentY += 15;
      
      cita.tratamientos.forEach((tratamiento, index) => {
        // Control de página
        if (currentY > 240) {
          pdf.addPage();
          currentY = 30;
        }
        
        const tratamientoHeight = Math.max(25, Math.ceil(tratamiento.descripcion.length / 80) * 5 + 15);
        
        // Marco del tratamiento
        pdf.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
        pdf.roundedRect(15, currentY, pageWidth - 30, tratamientoHeight, 2, 2, 'S');
        
        // Número del tratamiento
        pdf.setFillColor(colors.secondary[0], colors.secondary[1], colors.secondary[2]);
        pdf.circle(25, currentY + 8, 5, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.text((index + 1).toString(), 25, currentY + 10, { align: 'center' });
        
        pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
        pdf.setFontSize(9);
        
        let tratY = currentY + 8;
        
        // Nombre del tratamiento
        pdf.setFont('helvetica', 'bold');
        pdf.text(`Tratamiento: ${tratamiento.nombre}`, 35, tratY);
        
        // Estado del tratamiento con color
        const estadoX = pageWidth - 60;
        pdf.text('Estado:', estadoX - 25, tratY);
        
        switch(tratamiento.estado.toLowerCase()) {
          case 'completado':
          case 'finalizado':
            pdf.setTextColor(colors.success[0], colors.success[1], colors.success[2]);
            break;
          case 'cancelado':
            pdf.setTextColor(colors.danger[0], colors.danger[1], colors.danger[2]);
            break;
          default:
            pdf.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
        }
        pdf.text(tratamiento.estado.toUpperCase(), estadoX, tratY);
        
        tratY += 8;
        
        // Fechas
        pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
        pdf.setFont('helvetica', 'normal');
        
        const fechaInicio = new Date(tratamiento.fechaInicio).toLocaleDateString('es-PE');
        pdf.text(`Fecha inicio: ${fechaInicio}`, 35, tratY);
        
        if (tratamiento.fechaFin) {
          const fechaFin = new Date(tratamiento.fechaFin).toLocaleDateString('es-PE');
          pdf.text(`Fecha fin: ${fechaFin}`, 120, tratY);
        }
        
        tratY += 6;
        
        // Descripción
        if (tratamiento.descripcion) {
          pdf.setFont('helvetica', 'italic');
          const descripcionLines = pdf.splitTextToSize(tratamiento.descripcion, pageWidth - 60);
          pdf.text(descripcionLines, 35, tratY);
        }
        
        currentY += tratamientoHeight + 10;
      });
    }

    // === RECETA MÉDICA ===
    if (cita.detalleHistorial.receta) {
      // Control de página
      if (currentY > 220) {
        pdf.addPage();
        currentY = 30;
      }
      
      pdf.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      pdf.roundedRect(15, currentY, pageWidth - 30, 8, 2, 2, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('RECETA MÉDICA', 20, currentY + 5);
      
      currentY += 12;
      
      const recetaHeight = Math.max(25, Math.ceil(cita.detalleHistorial.receta.length / 80) * 5 + 10);
      
      pdf.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
      pdf.roundedRect(15, currentY, pageWidth - 30, recetaHeight, 2, 2, 'S');
      
      pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      
      const recetaLines = pdf.splitTextToSize(cita.detalleHistorial.receta, pageWidth - 50);
      pdf.text(recetaLines, 20, currentY + 8);
      
      currentY += recetaHeight + 15;
    }

    // === FOOTER MÉDICO ===
    const footerY = pageHeight - 30;
    
    // Línea superior
    pdf.setDrawColor(colors.border[0], colors.border[1], colors.border[2]);
    pdf.setLineWidth(0.5);
    pdf.line(20, footerY - 5, pageWidth - 20, footerY - 5);
    
    // Firma del veterinario
    if (cita.encargado) {
      pdf.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      
      pdf.text('_____________________________', 20, footerY);
      pdf.text(`Dr(a). ${cita.encargado.nombre} ${cita.encargado.apellido}`, 20, footerY + 5);
      pdf.text('Médico Veterinario', 20, footerY + 10);
    }
    
    // Información de generación
    pdf.setTextColor(colors.textLight[0], colors.textLight[1], colors.textLight[2]);
    pdf.setFontSize(8);
    
    const fechaGeneracion = new Date();
    const fechaTexto = `Ficha generada: ${fechaGeneracion.toLocaleDateString('es-PE')} ${fechaGeneracion.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`;
    
    pdf.text(fechaTexto, pageWidth - 20, footerY + 10, { align: 'right' });
    pdf.text('Bull Pet\'s - Sistema de Gestión Veterinaria', pageWidth / 2, footerY + 15, { align: 'center' });

    return pdf;
  }

  /**
   * Genera y descarga automáticamente el PDF de la cita
   */
  static generarYDescargarCita(cita: CitaPdfDto): void {
    const pdf = this.generarCitaPDF(cita);
    const fechaCita = new Date(cita.fechaProgramada).toLocaleDateString('es-PE').replace(/\//g, '-');
    const fileName = `ficha-medica-${cita.paciente.nombre.replace(/\s+/g, '-')}-${fechaCita}.pdf`;
    pdf.save(fileName);
  }
}