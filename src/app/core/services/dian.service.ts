import { Injectable } from '@angular/core';
import { Observable, of, delay, map, concat } from 'rxjs';
import { Invoice, InvoiceStatus, DianMeta } from '../models/invoice.model';
import { generateMockCufe } from '../data/mock-data';
import { DEMO_COMPANY } from '../models/company.model';

export interface DianStep {
  status: InvoiceStatus;
  message: string;
  timestamp: string;
}

/**
 * Mock de la integración con la DIAN.
 *
 * En producción, este servicio realizaría llamadas a la API del proveedor
 * tecnológico autorizado por la DIAN (ej. Carvajal, Facture, Saphety, FacturaTech)
 * para enviar facturas en formato UBL 2.1 (XML), recibir CUFE, validar firma
 * digital, y consultar el estado del documento.
 *
 * Aquí simulamos el flujo completo con timers y estados.
 */
@Injectable({ providedIn: 'root' })
export class DianService {
  /**
   * Genera el meta DIAN inicial para una factura nueva.
   */
  prepareMeta(consecutive: number): DianMeta {
    return {
      cufe: generateMockCufe(),
      resolution: DEMO_COMPANY.dianResolution,
      resolutionRange: DEMO_COMPANY.dianRange,
      prefix: DEMO_COMPANY.dianPrefix,
      consecutive,
      validUntil: DEMO_COMPANY.dianValidUntil,
      qrUrl: `https://catalogo-vpfe.dian.gov.co/document/searchqr?documentkey=${generateMockCufe()}`,
      xmlPreview: '',
      ambient: 'Habilitación',
      trackId: `TRK-${Date.now()}`,
      responseMessage: ''
    };
  }

  /**
   * Simula el envío y procesamiento DIAN devolviendo eventos en el tiempo.
   * Estados: enviando -> aceptada (95%) | rechazada (5%, mock random)
   */
  send(invoice: Invoice): Observable<DianStep> {
    const t0 = new Date().toISOString();
    const t1 = new Date(Date.now() + 1500).toISOString();
    const t2 = new Date(Date.now() + 3500).toISOString();

    const accepted = Math.random() > 0.05; // 95% aceptación

    const evtSending: DianStep = {
      status: 'enviando',
      message: 'Generando XML UBL 2.1 y firmando con certificado digital...',
      timestamp: t0
    };
    const evtTransmitting: DianStep = {
      status: 'enviando',
      message: 'Transmitiendo a Servidor DIAN (ambiente Habilitación)...',
      timestamp: t1
    };
    const evtFinal: DianStep = accepted
      ? {
          status: 'aceptada',
          message: 'Documento validado correctamente por la DIAN. CUFE generado.',
          timestamp: t2
        }
      : {
          status: 'rechazada',
          message: 'Rechazada — el receptor no responde. Reintentar en 5 minutos.',
          timestamp: t2
        };

    return concat(
      of(evtSending),
      of(evtTransmitting).pipe(delay(1200)),
      of(evtFinal).pipe(delay(2200))
    );
  }

  /**
   * Construye un XML UBL simplificado (mock) para previsualizar.
   */
  buildXmlPreview(invoice: Invoice): string {
    const itemsXml = invoice.items
      .map(
        (it, i) => `    <cac:InvoiceLine>
      <cbc:ID>${i + 1}</cbc:ID>
      <cbc:InvoicedQuantity unitCode="NIU">${it.quantity}</cbc:InvoicedQuantity>
      <cbc:LineExtensionAmount currencyID="COP">${it.subtotal.toFixed(2)}</cbc:LineExtensionAmount>
      <cac:Item><cbc:Description>${it.name}</cbc:Description></cac:Item>
      <cac:Price><cbc:PriceAmount currencyID="COP">${it.unitPrice.toFixed(2)}</cbc:PriceAmount></cac:Price>
    </cac:InvoiceLine>`
      )
      .join('\n');

    return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>10</cbc:CustomizationID>
  <cbc:ID>${invoice.number}</cbc:ID>
  <cbc:UUID schemeName="CUFE-SHA384">${invoice.dian.cufe}</cbc:UUID>
  <cbc:IssueDate>${invoice.issuedAt.split('T')[0]}</cbc:IssueDate>
  <cbc:IssueTime>${invoice.issuedAt.split('T')[1]?.substring(0, 8) ?? '00:00:00'}</cbc:IssueTime>
  <cbc:InvoiceTypeCode>01</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>COP</cbc:DocumentCurrencyCode>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyName><cbc:Name>${DEMO_COMPANY.legalName}</cbc:Name></cac:PartyName>
      <cac:PartyTaxScheme><cbc:CompanyID>${DEMO_COMPANY.nit}</cbc:CompanyID></cac:PartyTaxScheme>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cac:PartyName><cbc:Name>${invoice.customerName}</cbc:Name></cac:PartyName>
      <cac:PartyTaxScheme><cbc:CompanyID>${invoice.customerDoc}</cbc:CompanyID></cac:PartyTaxScheme>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="COP">${invoice.subtotal.toFixed(2)}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="COP">${invoice.subtotal.toFixed(2)}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="COP">${invoice.total.toFixed(2)}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="COP">${invoice.total.toFixed(2)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
${itemsXml}
</Invoice>`;
  }
}
