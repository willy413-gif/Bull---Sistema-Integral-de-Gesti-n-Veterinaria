/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable } from '@nestjs/common';
import { InvoiceData } from './interfaces/invoice.interfaces';
import { InvoiceBuilder } from './Builders/invoice.builder';
import { FileService } from '@/file/file.service';
import * as path from 'path';

@Injectable()
export class XmlService {
  constructor(
    private readonly invoiceBuilder: InvoiceBuilder,
    private readonly fileService: FileService,
  ) {}

  createInvoiceXml(invoiceData: InvoiceData): {
    xmlContent: string;
    filename: string;
  } {
    return {
      xmlContent: this.invoiceBuilder.buildInvoiceXml(invoiceData),
      filename: `${invoiceData.supplier.ruc}-${invoiceData.invoiceTypeCode}-${invoiceData.serie}-${invoiceData.id}`,
    };
  }

  createAndSaveInvoiceXml(invoiceData: InvoiceData): {
    xmlContent: string;
    filePath: string;
  } {
    const xmlContent = this.invoiceBuilder.buildInvoiceXml(invoiceData);
    // Generar nombre del archivo: RUC-TIPO-SERIE-NUMERO.xml
    const fileName = `${invoiceData.supplier.ruc}-${invoiceData.invoiceTypeCode}-${invoiceData.serie}-${invoiceData.id}.xml`;
    // Guardar en carpeta comprobantes
    const comprobantesDir = path.join(process.cwd(), 'comprobantes');
    this.fileService.saveFile(comprobantesDir, fileName, xmlContent, 'utf8');
    const fullPath = path.join(comprobantesDir, fileName);
    return {
      xmlContent,
      filePath: fullPath,
    };
  }

  createSampleInvoiceData(): InvoiceData {
    return {
      id: '4',
      serie: 'F001',
      issueDate: '2020-08-24',
      issueTime: '13:05:00',
      invoiceTypeCode: '01',
      note: 'SON DOSCIENTOS TREINTA Y SEIS CON 00/100 SOLES',
      documentCurrencyCode: 'PEN',

      supplier: {
        ruc: '20123456789',
        registrationName: 'GREEN SAC',
        tradeName: 'GREEN',
        address: {
          ubigeo: '150101',
          addressTypeCode: '0000',
          citySubdivisionName: '-',
          cityName: 'LIMA',
          countrySubentity: 'LIMA',
          district: 'LIMA',
          addressLine: 'Av. Villa Nueva 221',
          countryCode: 'PE',
        },
      },

      customer: {
        documentType: '6',
        documentNumber: '20000000001',
        registrationName: 'EMPRESA X',
      },

      invoiceLines: [
        {
          id: '1',
          invoicedQuantity: 2,
          unitCode: 'NIU',
          lineExtensionAmount: 100.0,
          currencyID: 'PEN',
          unitPrice: 50.0,
          priceAmount: 59.0,
          priceTypeCode: '01',

          taxTotal: {
            taxAmount: 18.0,
            currencyID: 'PEN',
            taxSubtotal: {
              taxableAmount: 100.0,
              taxAmount: 18.0,
              percent: 18,
              taxExemptionReasonCode: '10',
              taxCategory: {
                taxScheme: {
                  id: '1000',
                  name: 'IGV',
                  taxTypeCode: 'VAT',
                },
              },
            },
          },

          item: {
            description: 'PRODUCTO 1',
            sellersItemIdentification: {
              id: 'P001',
            },
          },
        },
      ],

      totals: {
        lineExtensionAmount: 100.0,
        taxInclusiveAmount: 118.0,
        payableAmount: 118.0,
        currencyID: 'PEN',

        taxTotal: {
          taxAmount: 18.0,
          currencyID: 'PEN',
          taxSubtotal: {
            taxableAmount: 100.0,
            taxAmount: 18.0,
            taxCategory: {
              taxScheme: {
                id: '1000',
                name: 'IGV',
                taxTypeCode: 'VAT',
              },
            },
          },
        },
      },

      paymentTerms: {
        id: 'FormaPago',
        paymentMeansID: 'Contado',
      },
    };
  }
}
