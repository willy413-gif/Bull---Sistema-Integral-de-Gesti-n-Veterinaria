// Interfaces para datos de factura UBL
export interface InvoiceData {
  // Información básica
  id: string; //1,2,3...
  serie: string; // F001
  issueDate: string; // 2024-01-01
  issueTime?: string; // 13:05:00
  invoiceTypeCode: string; // 01
  note?: string; // DESCRIPCION EN LETRAS
  documentCurrencyCode: string; // PEN, USD

  // Emisor (AccountingSupplierParty)
  supplier: Partial<SupplierParty>;

  // Cliente (AccountingCustomerParty)
  customer: Partial<CustomerParty>;

  // Líneas de factura
  invoiceLines: InvoiceLine[];

  // Totales
  totals: InvoiceTotals;

  // Términos de pago
  paymentTerms?: PaymentTerms;
}

export interface SupplierParty {
  ruc: string; // 20123456789
  registrationName: string; // GREEN SAC
  tradeName?: string; // GREEN
  address: Address;
}

export interface CustomerParty {
  documentType: string; // 6=RUC, 1=DNI
  documentNumber: string; // 20000000001
  registrationName: string; // EMPRESA X
}

export interface Address {
  ubigeo: string; // 150101
  addressTypeCode?: string; // 0000
  citySubdivisionName?: string; // -
  cityName: string; // LIMA
  countrySubentity: string; // LIMA
  district: string; // LIMA
  addressLine: string; // Av. Villa Nueva 221
  countryCode: string; // PE
}

export interface InvoiceLine {
  id: string; // 1
  invoicedQuantity: number; // 2
  unitCode: string; // NIU
  lineExtensionAmount: number; // 100.00
  currencyID: string; // PEN

  // Precios
  unitPrice: number; // 50.00
  priceAmount: number; // 59.00 (precio unitario con impuestos)
  priceTypeCode: string; // 01

  // Impuestos de la línea
  taxTotal: LineTaxTotal;

  // Producto
  item: ItemData;
}

export interface LineTaxTotal {
  taxAmount: number; // 18.00
  currencyID: string; // PEN
  taxSubtotal: {
    taxableAmount: number; // 100.00
    taxAmount: number; // 18.00
    percent: number; // 18
    taxExemptionReasonCode?: string; // 10
    taxCategory: {
      taxScheme: {
        id: string; // 1000
        name: string; // IGV
        taxTypeCode: string; // VAT
      };
    };
  };
}

export interface ItemData {
  description: string; // PRODUCTO 1
  sellersItemIdentification: {
    id: string; // P001
  };
}

export interface InvoiceTotals {
  lineExtensionAmount: number; // 100.00 (subtotal)
  taxInclusiveAmount: number; // 118.00 (total con impuestos)
  payableAmount: number; // 118.00 (total a pagar)
  currencyID: string; // PEN

  // Total de impuestos
  taxTotal: {
    taxAmount: number; // 18.00
    currencyID: string; // PEN
    taxSubtotal: {
      taxableAmount: number; // 100.00
      taxAmount: number; // 18.00
      taxCategory: {
        taxScheme: {
          id: string; // 1000
          name: string; // IGV
          taxTypeCode: string; // VAT
        };
      };
    };
  };
}

export interface PaymentTerms {
  id: string; // FormaPago
  paymentMeansID: string; // Contado, Credito
  amount?: number;
  currencyID?: string;
}
