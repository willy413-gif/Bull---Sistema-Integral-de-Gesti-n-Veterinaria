import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';

@Injectable({
  providedIn: 'root'
})
export class PdfPreviewService {  constructor() { }

  showPreview(pdf: jsPDF, filename: string, title: string = 'Previsualización de PDF'): void {
    try {
      // Generar blob URL
      const pdfBlob = pdf.output('blob');
      const blobUrl = URL.createObjectURL(pdfBlob);

      // Abrir en nueva ventana con el visor nativo del navegador
      const newWindow = window.open(blobUrl, '_blank');
      if (newWindow) {
        newWindow.document.title = title;

        // Limpiar el blob URL después de un tiempo
        setTimeout(() => {
          URL.revokeObjectURL(blobUrl);
        }, 10000);
      } else {
        console.error('No se pudo abrir la ventana de previsualización');
        // Fallback: descargar el archivo
        pdf.save(filename);
      }
    } catch (error) {
      console.error('Error mostrando previsualización:', error);
      // Fallback: descargar el archivo
      pdf.save(filename);
    }
  }


  getPdfDataUrl(pdf: jsPDF): string {
    try {
      // Intentar primero con blob URL (más compatible con iframes)
      const pdfBlob = pdf.output('blob');
      const blobUrl = URL.createObjectURL(pdfBlob);
      return blobUrl;
    } catch (error) {
      console.error('Error en getPdfDataUrl:', error);
      // Fallback a data URI
      try {
        const dataUrl = pdf.output('datauristring');
        return dataUrl;
      } catch (fallbackError) {
        console.error('Error en fallback:', fallbackError);
        throw fallbackError;
      }
    }
  }

  downloadFromPreview(pdf: jsPDF, filename: string): void {
    pdf.save(filename);
  }
}
