import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { fmtDate, fmtMoney, SERVICE_LABEL } from '@/features/reconciliation/format';
import type { Transaction } from '@/types';

export interface PdfPropertyAval {
  cadastralKey?: string;
  propertyAddress?: string;
  propertyType?: string;
  waterContract?: string;
  vehiclePlate?: string;
  ownerName?: string;
  coordinates?: string;
}

export interface GeneratePdfOptions {
  kind: 'reconciliation' | 'payment';
  transaction: Transaction;
  issuerName?: string;
  propertyAval?: PdfPropertyAval;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildVerificationSeal(tx: Transaction): string {
  const raw = `${tx.folio}|${tx.referenciaBancaria}|${tx.montoSistema.toFixed(2)}|${tx.montoBanco.toFixed(2)}|${tx.estado}`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `CP-${tx.folio.replace(/[^A-Z0-9]/gi, '').slice(-6).toUpperCase()}-${hex}`;
}

function buildOfficialHtml({ kind, transaction: tx, issuerName, propertyAval }: GeneratePdfOptions): string {
  const isReconciliation = kind === 'reconciliation';
  const docTitle = isReconciliation ? 'Dictamen de conciliación de pago' : 'Comprobante oficial de pago';
  const docSubtitle = isReconciliation
    ? 'Documento de respaldo contable y acreditación bancaria'
    : 'Constancia de liquidación acreditada en la Tesorería Municipal';
  const stamp = isReconciliation ? 'CONCILIADO' : 'PAGADO';

  const now = new Date();
  const emission = `${now.toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' })} · ${now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}`;
  const total = tx.montoBanco || tx.montoSistema;
  const diff = tx.montoBanco - tx.montoSistema;
  const seal = buildVerificationSeal(tx);
  const serviceName = SERVICE_LABEL[tx.servicio] ?? tx.servicio;
  const e = escapeHtml;

  const rows = (items: { label: string; value?: string | null; mono?: boolean }[]) =>
    items
      .filter((r) => r.value)
      .map((r) => `<tr><th>${e(r.label)}</th><td${r.mono ? ' class="mono"' : ''}>${e(String(r.value))}</td></tr>`)
      .join('');

  const propertyRows = rows([
    { label: 'Titular', value: propertyAval?.ownerName },
    { label: 'Clave catastral', value: propertyAval?.cadastralKey, mono: true },
    { label: 'Tipo de inmueble', value: propertyAval?.propertyType },
    { label: 'Ubicación', value: propertyAval?.propertyAddress },
    { label: 'Coordenadas', value: propertyAval?.coordinates, mono: true },
    { label: 'Contrato de agua', value: propertyAval?.waterContract, mono: true },
    { label: 'Placas', value: propertyAval?.vehiclePlate, mono: true },
  ]);

  const auditRows = isReconciliation
    ? rows([
        { label: 'Motivo / póliza', value: tx.reconciliationReason || 'Conciliación verificada contra estado de cuenta' },
        { label: 'Observaciones', value: tx.reconciliationNotes || 'Movimiento verificado conforme a la normativa contable municipal.' },
        { label: 'Servidor público que avala', value: issuerName || 'Tesorería Municipal · Conciliación bancaria' },
        { label: 'Importe en sistema', value: `${fmtMoney(tx.montoSistema)} MXN`, mono: true },
        { label: 'Variación neta', value: `${fmtMoney(diff)} MXN`, mono: true },
      ])
    : '';

  const logo = `<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9" fill="#FFFFFF"/><path d="M27.5 13.2A10 10 0 1 0 27.5 26.8" fill="none" stroke="#1B3FA0" stroke-width="4" stroke-linecap="round"/><rect x="19" y="15" width="7" height="12" rx="1.2" fill="#1B3FA0"/><rect x="21" y="17.5" width="1.4" height="1.4" fill="#fff"/><rect x="23.4" y="17.5" width="1.4" height="1.4" fill="#fff"/><rect x="21" y="20.5" width="1.4" height="1.4" fill="#fff"/><rect x="23.4" y="20.5" width="1.4" height="1.4" fill="#fff"/></svg>`;

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<title>${e(docTitle)} · ${e(tx.folio)}</title>
<style>
  @page { size: letter; margin: 12mm 14mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; background: #fff; }
  body { font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #0F172A; font-size: 11.5px; line-height: 1.45; }
  .doc { position: relative; max-width: 190mm; margin: 0 auto; }
  .watermark { position: absolute; top: 300px; left: 0; right: 0; text-align: center; font-size: 110px; font-weight: 900; letter-spacing: 12px;
    color: rgba(22, 101, 52, 0.06); transform: rotate(-24deg); pointer-events: none; z-index: 0; }
  .content { position: relative; z-index: 1; }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 16px; background: #12296B; color: #fff; padding: 14px 18px; border-radius: 10px 10px 0 0; }
  .brand { display: flex; align-items: center; gap: 12px; }
  .brand-name { font-size: 19px; font-weight: 800; letter-spacing: 1.5px; }
  .brand-name span { color: #93C5FD; }
  .brand-org { font-size: 9.5px; letter-spacing: 0.8px; text-transform: uppercase; opacity: 0.85; margin-top: 2px; }
  .folio { text-align: right; }
  .folio small { display: block; font-size: 8.5px; letter-spacing: 1px; text-transform: uppercase; opacity: 0.8; }
  .folio b { font-family: "Courier New", monospace; font-size: 15px; }
  .band { height: 5px; background: linear-gradient(90deg, #2F5FC4, #93C5FD); }
  .title { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 16px 0 12px; }
  .title h1 { margin: 0; font-size: 18px; color: #12296B; font-weight: 800; }
  .title p { margin: 2px 0 0; color: #475569; font-size: 11px; }
  .stamp { border: 2.5px solid #16A34A; color: #15803D; font-weight: 900; font-size: 15px; letter-spacing: 3px; padding: 6px 14px; border-radius: 6px; transform: rotate(-4deg); }
  .hero { display: flex; gap: 0; border: 1px solid #CBD5E1; border-radius: 10px; overflow: hidden; margin-bottom: 14px; }
  .hero-total { flex: 1.2; background: #EEF4FF; padding: 14px 16px; border-right: 1px solid #CBD5E1; }
  .hero-total small, .hero-item small { display: block; font-size: 9px; letter-spacing: 0.9px; text-transform: uppercase; color: #475569; font-weight: 700; }
  .hero-total b { display: block; font-family: "Courier New", monospace; font-size: 26px; color: #12296B; margin-top: 2px; }
  .hero-total span { font-size: 10.5px; color: #334155; }
  .hero-items { flex: 2; display: grid; grid-template-columns: 1fr 1fr; }
  .hero-item { padding: 10px 14px; border-bottom: 1px solid #E2E8F0; }
  .hero-item:nth-child(odd) { border-right: 1px solid #E2E8F0; }
  .hero-item:nth-last-child(-n+2) { border-bottom: none; }
  .hero-item b { display: block; font-size: 12px; margin-top: 2px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .box { border: 1px solid #CBD5E1; border-radius: 8px; overflow: hidden; margin-bottom: 12px; break-inside: avoid; }
  .box h2 { margin: 0; padding: 7px 12px; font-size: 10px; letter-spacing: 1px; text-transform: uppercase; color: #1B3FA0; background: #F8FAFC; border-bottom: 1px solid #E2E8F0; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 6px 12px; text-align: left; vertical-align: top; border-bottom: 1px solid #F1F5F9; }
  tr:last-child th, tr:last-child td { border-bottom: none; }
  th { width: 42%; color: #475569; font-weight: 600; font-size: 10.5px; }
  td { font-size: 11px; font-weight: 600; }
  .mono { font-family: "Courier New", monospace; font-weight: 700; }
  .signs { display: flex; gap: 28px; margin: 22px 0 10px; }
  .sign { flex: 1; text-align: center; }
  .sign i { display: block; border-top: 1.5px solid #334155; margin: 34px 10px 5px; }
  .sign b { display: block; font-size: 11px; }
  .sign span { font-size: 9.5px; color: #475569; }
  .seal { display: flex; gap: 10px; align-items: center; background: #F8FAFC; border: 1px dashed #94A3B8; border-radius: 8px; padding: 9px 12px; font-size: 9.5px; color: #475569; }
  .seal b { font-family: "Courier New", monospace; color: #12296B; font-size: 11.5px; }
  .cut { margin: 18px 0 10px; border-top: 1.5px dashed #94A3B8; position: relative; text-align: center; }
  .cut span { position: relative; top: -8px; background: #fff; padding: 0 10px; font-size: 9px; letter-spacing: 1px; text-transform: uppercase; color: #64748B; }
  .stub { display: flex; justify-content: space-between; align-items: center; gap: 12px; border: 1px solid #CBD5E1; border-left: 5px solid #1B3FA0; border-radius: 8px; padding: 10px 14px; break-inside: avoid; }
  .stub small { display: block; font-size: 8.5px; letter-spacing: 0.8px; text-transform: uppercase; color: #64748B; }
  .stub b { font-size: 11.5px; }
  .stub .amt { font-family: "Courier New", monospace; font-size: 17px; color: #12296B; }
  .foot { margin-top: 8px; font-size: 9px; color: #64748B; text-align: center; }
</style>
</head>
<body>
<div class="doc">
  <div class="watermark">${stamp}</div>
  <div class="content">
    <div class="head">
      <div class="brand">${logo}<div><div class="brand-name">CITY<span>PAY</span></div><div class="brand-org">H. Ayuntamiento · Tesorería Municipal</div></div></div>
      <div class="folio"><small>Folio de operación</small><b>${e(tx.folio)}</b></div>
    </div>
    <div class="band"></div>

    <div class="title">
      <div><h1>${e(docTitle)}</h1><p>${e(docSubtitle)} · Emitido el ${e(emission)}</p></div>
      <div class="stamp">✓ ${stamp}</div>
    </div>

    <div class="hero">
      <div class="hero-total"><small>Total ${isReconciliation ? 'acreditado' : 'pagado'}</small><b>${e(fmtMoney(total))}</b><span>MXN · ${e(serviceName)}</span></div>
      <div class="hero-items">
        <div class="hero-item"><small>Fecha de pago</small><b>${e(fmtDate(tx.fecha))}</b></div>
        <div class="hero-item"><small>Método</small><b>${e(tx.metodoPago)}</b></div>
        <div class="hero-item"><small>Institución</small><b>${e(tx.banco)}</b></div>
        <div class="hero-item"><small>Referencia</small><b class="mono">${e(tx.referenciaBancaria)}</b></div>
      </div>
    </div>

    <div class="grid">
      <div class="box"><h2>Contribuyente</h2><table>${rows([
        { label: 'Nombre', value: tx.ciudadano },
        { label: 'Servicio', value: serviceName },
        { label: 'Concepto', value: tx.concepto },
      ])}</table></div>
      ${propertyRows ? `<div class="box"><h2>Datos avalados</h2><table>${propertyRows}</table></div>` : `<div class="box"><h2>Operación</h2><table>${rows([
        { label: 'Folio', value: tx.folio, mono: true },
        { label: 'Referencia', value: tx.referenciaBancaria, mono: true },
        { label: 'Estado', value: stamp },
      ])}</table></div>`}
    </div>

    ${auditRows ? `<div class="box"><h2>Dictamen y auditoría</h2><table>${auditRows}</table></div>` : ''}

    <div class="signs">
      <div class="sign"><i></i><b>${e(isReconciliation ? issuerName || 'Responsable de conciliación' : tx.ciudadano)}</b><span>${isReconciliation ? 'Validación y dictamen' : 'Contribuyente'}</span></div>
      <div class="sign"><i></i><b>Tesorería Municipal</b><span>Sello digital de acreditación</span></div>
    </div>

    <div class="seal"><div>Sello digital de integridad<br/><b>${e(seal)}</b></div><div style="flex:1">Este documento acredita el registro del movimiento en el sistema municipal CityPay. Consérvelo para cualquier aclaración.</div></div>

    <div class="cut"><span>✂ Recorte aquí · Talón para el contribuyente</span></div>
    <div class="stub">
      <div><small>Folio</small><b class="mono">${e(tx.folio)}</b></div>
      <div style="flex:1"><small>Concepto</small><b>${e(tx.concepto)}</b></div>
      <div><small>Fecha</small><b>${e(fmtDate(tx.fecha))}</b></div>
      <div style="text-align:right"><small>Total</small><b class="amt">${e(fmtMoney(total))}</b></div>
    </div>
    <div class="foot">Sello ${e(seal)} · CityPay · Tesorería Municipal</div>
  </div>
</div>
</body>
</html>`;
}

/** En web imprime solo el comprobante (no la página) usando un iframe oculto. */
function printHtmlOnWeb(html: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('No se pudo abrir la impresión.'));
      return;
    }
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
    document.body.appendChild(frame);
    const cleanup = () => setTimeout(() => frame.remove(), 1000);
    frame.onload = () => {
      const win = frame.contentWindow;
      if (!win) {
        cleanup();
        reject(new Error('No se pudo abrir la impresión.'));
        return;
      }
      win.onafterprint = cleanup;
      setTimeout(() => {
        win.focus();
        win.print();
        resolve();
      }, 150);
    };
    frame.srcdoc = html;
  });
}

/** Abre el diálogo de impresión con el diseño del comprobante (impresora o "Guardar como PDF"). */
export async function printFormalReceipt(options: GeneratePdfOptions): Promise<void> {
  const html = buildOfficialHtml(options);
  if (Platform.OS === 'web') {
    await printHtmlOnWeb(html);
    return;
  }
  await Print.printAsync({ html });
}

/**
 * Genera el comprobante como archivo PDF y lo comparte (guardar, enviar, AirDrop…).
 * En web no hay archivo: se abre la impresión del comprobante, donde se puede elegir "Guardar como PDF".
 */
export async function exportFormalPaymentPdf(options: GeneratePdfOptions): Promise<void> {
  const html = buildOfficialHtml(options);

  if (Platform.OS === 'web') {
    await printHtmlOnWeb(html);
    return;
  }

  try {
    const { uri } = await Print.printToFileAsync({ html });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        UTI: 'com.adobe.pdf',
        dialogTitle:
          options.kind === 'reconciliation'
            ? `Dictamen de conciliación ${options.transaction.folio}`
            : `Comprobante ${options.transaction.folio}`,
      });
      return;
    }
  } catch {
    // Si no se puede compartir el archivo, se abre la impresión nativa (permite guardar como PDF).
  }

  await Print.printAsync({ html });
}
