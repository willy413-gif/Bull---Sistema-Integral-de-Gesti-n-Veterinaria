/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Injectable } from '@nestjs/common';
import { create } from 'xmlbuilder2';
import { InvoiceData } from '../interfaces/invoice.interfaces';

@Injectable()
export class InvoiceBuilder {
  buildInvoiceXml(data: InvoiceData): string {
    const doc = create({ version: '1.0', encoding: 'utf-8' }).ele('Invoice', {
      xmlns: 'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2',
      'xmlns:cac':
        'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2',
      'xmlns:cbc':
        'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2',
      'xmlns:ds': 'http://www.w3.org/2000/09/xmldsig#',
      'xmlns:ext':
        'urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2',
    });

    // UBL Extensions (para firma digital)
    this.addUBLExtensions(doc);

    // Información básica
    this.addBasicInfo(doc, data);

    // Información de firma (metadata)
    this.addSignatureInfo(doc, data);

    // Información del emisor
    this.addSupplierParty(doc, data);

    // Información del cliente
    this.addCustomerParty(doc, data);

    // Términos de pago
    if (data.paymentTerms) {
      this.addPaymentTerms(doc, data);
    }

    // Totales de impuestos
    this.addTaxTotal(doc, data);

    // Totales monetarios
    this.addLegalMonetaryTotal(doc, data);

    // Líneas de factura
    this.addInvoiceLines(doc, data);

    return doc.end({ prettyPrint: true });
  }

  private addUBLExtensions(doc: any): void {
    doc
      .ele('ext:UBLExtensions')
      .ele('ext:UBLExtension')
      .ele('ext:ExtensionContent')
      .txt(' ');
  }

  private addBasicInfo(doc: any, data: InvoiceData): void {
    doc.ele('cbc:UBLVersionID').txt('2.1');
    doc.ele('cbc:CustomizationID').txt('2.0');
    doc.ele('cbc:ID').txt(`${data.serie}-${data.id}`);
    doc.ele('cbc:IssueDate').txt(data.issueDate);

    if (data.issueTime) {
      doc.ele('cbc:IssueTime').txt(data.issueTime);
    }

    doc
      .ele('cbc:InvoiceTypeCode', { listID: '0101' })
      .txt(data.invoiceTypeCode);

    if (data.note) {
      doc.ele('cbc:Note', { languageLocaleID: '1000' }).dat(data.note);
    }

    doc.ele('cbc:DocumentCurrencyCode').txt(data.documentCurrencyCode);
  }

  private addSignatureInfo(doc: any, data: InvoiceData): void {
    const signature = doc.ele('cac:Signature');
    signature.ele('cbc:ID').txt(`SIGN${data.supplier.ruc}`);

    const signatoryParty = signature.ele('cac:SignatoryParty');
    signatoryParty
      .ele('cac:PartyIdentification')
      .ele('cbc:ID')
      .txt(data.supplier.ruc);
    signatoryParty
      .ele('cac:PartyName')
      .ele('cbc:Name')
      .dat(data.supplier.registrationName);

    signature
      .ele('cac:DigitalSignatureAttachment')
      .ele('cac:ExternalReference')
      .ele('cbc:URI')
      .txt('#WILL-SIGN');
  }

  private addSupplierParty(doc: any, data: InvoiceData): void {
    const supplier = doc.ele('cac:AccountingSupplierParty').ele('cac:Party');

    supplier
      .ele('cac:PartyIdentification')
      .ele('cbc:ID', { schemeID: '6' })
      .txt(data.supplier.ruc);

    if (data.supplier.tradeName) {
      supplier
        .ele('cac:PartyName')
        .ele('cbc:Name')
        .dat(data.supplier.tradeName);
    }

    const legalEntity = supplier.ele('cac:PartyLegalEntity');
    legalEntity.ele('cbc:RegistrationName').dat(data.supplier.registrationName);

    const address = legalEntity.ele('cac:RegistrationAddress');
    if (data.supplier.address) {
      address.ele('cbc:ID').txt(data.supplier.address.ubigeo);

      if (data.supplier.address.addressTypeCode) {
        address
          .ele('cbc:AddressTypeCode')
          .txt(data.supplier.address.addressTypeCode);
      }

      if (data.supplier.address.citySubdivisionName) {
        address
          .ele('cbc:CitySubdivisionName')
          .txt(data.supplier.address.citySubdivisionName);
      }

      address.ele('cbc:CityName').txt(data.supplier.address.cityName);
      address
        .ele('cbc:CountrySubentity')
        .txt(data.supplier.address.countrySubentity);
      address.ele('cbc:District').txt(data.supplier.address.district);
      address
        .ele('cac:AddressLine')
        .ele('cbc:Line')
        .dat(data.supplier.address.addressLine);
      address
        .ele('cac:Country')
        .ele('cbc:IdentificationCode')
        .txt(data.supplier.address.countryCode);
    }
  }

  private addCustomerParty(doc: any, data: InvoiceData): void {
    const customer = doc.ele('cac:AccountingCustomerParty').ele('cac:Party');

    customer
      .ele('cac:PartyIdentification')
      .ele('cbc:ID', { schemeID: data.customer.documentType })
      .txt(data.customer.documentNumber);

    customer
      .ele('cac:PartyLegalEntity')
      .ele('cbc:RegistrationName')
      .dat(data.customer.registrationName);
  }

  private addPaymentTerms(doc: any, data: InvoiceData): void {
    if (!data.paymentTerms) return;

    const paymentTerms = doc.ele('cac:PaymentTerms');
    paymentTerms.ele('cbc:ID').txt(data.paymentTerms.id);
    paymentTerms
      .ele('cbc:PaymentMeansID')
      .txt(data.paymentTerms.paymentMeansID);

    if (data.paymentTerms.amount && data.paymentTerms.currencyID) {
      paymentTerms
        .ele('cbc:Amount', { currencyID: data.paymentTerms.currencyID })
        .txt(data.paymentTerms.amount.toFixed(2));
    }
  }

  private addTaxTotal(doc: any, data: InvoiceData): void {
    const taxTotal = doc.ele('cac:TaxTotal');
    taxTotal
      .ele('cbc:TaxAmount', { currencyID: data.totals.currencyID })
      .txt(data.totals.taxTotal.taxAmount.toFixed(2));

    const taxSubtotal = taxTotal.ele('cac:TaxSubtotal');
    taxSubtotal
      .ele('cbc:TaxableAmount', { currencyID: data.totals.currencyID })
      .txt(data.totals.taxTotal.taxSubtotal.taxableAmount.toFixed(2));
    taxSubtotal
      .ele('cbc:TaxAmount', { currencyID: data.totals.currencyID })
      .txt(data.totals.taxTotal.taxSubtotal.taxAmount.toFixed(2));

    const taxCategory = taxSubtotal.ele('cac:TaxCategory');
    const taxScheme = taxCategory.ele('cac:TaxScheme');
    taxScheme
      .ele('cbc:ID')
      .txt(data.totals.taxTotal.taxSubtotal.taxCategory.taxScheme.id);
    taxScheme
      .ele('cbc:Name')
      .txt(data.totals.taxTotal.taxSubtotal.taxCategory.taxScheme.name);
    taxScheme
      .ele('cbc:TaxTypeCode')
      .txt(data.totals.taxTotal.taxSubtotal.taxCategory.taxScheme.taxTypeCode);
  }

  private addLegalMonetaryTotal(doc: any, data: InvoiceData): void {
    const monetaryTotal = doc.ele('cac:LegalMonetaryTotal');
    monetaryTotal
      .ele('cbc:LineExtensionAmount', { currencyID: data.totals.currencyID })
      .txt(data.totals.lineExtensionAmount.toFixed(2));
    monetaryTotal
      .ele('cbc:TaxInclusiveAmount', { currencyID: data.totals.currencyID })
      .txt(data.totals.taxInclusiveAmount.toFixed(2));
    monetaryTotal
      .ele('cbc:PayableAmount', { currencyID: data.totals.currencyID })
      .txt(data.totals.payableAmount.toFixed(2));
  }

  private addInvoiceLines(doc: any, data: InvoiceData): void {
    data.invoiceLines.forEach((line) => {
      const invoiceLine = doc.ele('cac:InvoiceLine');
      invoiceLine.ele('cbc:ID').txt(line.id);
      invoiceLine
        .ele('cbc:InvoicedQuantity', { unitCode: line.unitCode })
        .txt(line.invoicedQuantity.toString());
      invoiceLine
        .ele('cbc:LineExtensionAmount', { currencyID: line.currencyID })
        .txt(line.lineExtensionAmount.toFixed(2));

      // Referencia de precios
      const pricingRef = invoiceLine.ele('cac:PricingReference');
      const altPrice = pricingRef.ele('cac:AlternativeConditionPrice');
      altPrice
        .ele('cbc:PriceAmount', { currencyID: line.currencyID })
        .txt(line.priceAmount.toFixed(2));
      altPrice.ele('cbc:PriceTypeCode').txt(line.priceTypeCode);

      // Impuestos de la línea
      const taxTotal = invoiceLine.ele('cac:TaxTotal');
      taxTotal
        .ele('cbc:TaxAmount', { currencyID: line.currencyID })
        .txt(line.taxTotal.taxAmount.toFixed(2));

      const taxSubtotal = taxTotal.ele('cac:TaxSubtotal');
      taxSubtotal
        .ele('cbc:TaxableAmount', { currencyID: line.currencyID })
        .txt(line.taxTotal.taxSubtotal.taxableAmount.toFixed(2));
      taxSubtotal
        .ele('cbc:TaxAmount', { currencyID: line.currencyID })
        .txt(line.taxTotal.taxSubtotal.taxAmount.toFixed(2));

      const taxCategory = taxSubtotal.ele('cac:TaxCategory');
      taxCategory
        .ele('cbc:Percent')
        .txt(line.taxTotal.taxSubtotal.percent.toString());

      if (line.taxTotal.taxSubtotal.taxExemptionReasonCode) {
        taxCategory
          .ele('cbc:TaxExemptionReasonCode')
          .txt(line.taxTotal.taxSubtotal.taxExemptionReasonCode);
      }

      const taxScheme = taxCategory.ele('cac:TaxScheme');
      taxScheme
        .ele('cbc:ID')
        .txt(line.taxTotal.taxSubtotal.taxCategory.taxScheme.id);
      taxScheme
        .ele('cbc:Name')
        .txt(line.taxTotal.taxSubtotal.taxCategory.taxScheme.name);
      taxScheme
        .ele('cbc:TaxTypeCode')
        .txt(line.taxTotal.taxSubtotal.taxCategory.taxScheme.taxTypeCode);

      // Producto
      const item = invoiceLine.ele('cac:Item');
      item.ele('cbc:Description').dat(line.item.description);
      item
        .ele('cac:SellersItemIdentification')
        .ele('cbc:ID')
        .txt(line.item.sellersItemIdentification.id);

      // Precio unitario
      invoiceLine
        .ele('cac:Price')
        .ele('cbc:PriceAmount', { currencyID: line.currencyID })
        .txt(line.unitPrice.toFixed(2));
    });
  }
}
