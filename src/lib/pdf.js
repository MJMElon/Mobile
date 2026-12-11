import { jsPDF } from 'jspdf';
import { formatSealRanges, rangeQty, SHOW_SEALS_ON_DO } from './sealRanges.js';

// Company letterhead — the standardized DO identity block shared with the
// Barcode Counter app and the Sales Web proforma invoice.
const CO_NAME = 'MEGA JUTAMAS SDN BHD';
const CO_BRAND = 'MJM Nursery';
const CO_ADDR = 'Lot 1180, Bangunan Bei, Krokop 2, Miri, Sarawak, Malaysia';

const INK = [17, 24, 39]; // #111827
const GREY = [85, 85, 85]; // #555
const LIGHT = [229, 231, 235]; // #e5e7eb row separators
const HEAD_BG = [244, 244, 245]; // #f4f4f5 table header

const fmtQty = (n) => Number(n || 0).toLocaleString('en-MY');

// Draw a data-URL image contained (aspect-fit, centred) inside a box.
function fitImage(doc, dataUrl, x, y, boxW, boxH, pad = 1.5) {
  try {
    const props = doc.getImageProperties(dataUrl);
    const availW = boxW - pad * 2;
    const availH = boxH - pad * 2;
    const scale = Math.min(availW / props.width, availH / props.height);
    const w = props.width * scale;
    const h = props.height * scale;
    doc.addImage(dataUrl, props.fileType || 'JPEG', x + (boxW - w) / 2, y + (boxH - h) / 2, w, h);
  } catch (e) {
    /* ignore bad image */
  }
}

// Builds the standardized Delivery Order PDF (same layout as the Barcode
// Counter app). `al` is the matching shared_al_orders row (may be partial),
// `staff` is the signed-in staff display name, `sigDataUrl` is an optional
// PNG data-URL of the customer signature, `photoDataUrl` is an optional
// data-URL photo of the customer's vehicle with the loaded goods. Returns
// the jsPDF doc so callers can either save (print) it or upload it as a blob.
export function buildDOPdf(doRec, al = {}, staff = '—', sigDataUrl = null, photoDataUrl = null) {
  const doc = new jsPDF();
  const now = new Date();
  const dateFmt = doRec.delivery_date ? new Date(doRec.delivery_date).toLocaleDateString('en-MY') : '—';
  const customer = al.customer_name || doRec.remark || '—';

  // ── Letterhead ──
  doc.setTextColor(...INK);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(CO_NAME, 20, 19);
  doc.setFontSize(10.5);
  doc.setTextColor(51, 51, 51);
  doc.text(CO_BRAND, 20, 25);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...GREY);
  doc.text(CO_ADDR, 20, 30);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...INK);
  doc.text('DELIVERY ORDER', 190, 19, { align: 'right' });
  doc.setFontSize(9.5);
  doc.text(doRec.do_number || '—', 190, 25.5, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...GREY);
  doc.text('Date: ' + dateFmt, 190, 30, { align: 'right' });

  doc.setDrawColor(...INK);
  doc.setLineWidth(0.8);
  doc.line(20, 34.5, 190, 34.5);

  // ── Deliver To ── (the DO number embeds the order number, so no separate
  // Order No. field is needed)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...GREY);
  doc.text('DELIVER TO', 20, 44);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...INK);
  doc.text(doc.splitTextToSize(String(customer), 150), 20, 50);

  // ── Items table ──
  let y = 66;
  doc.setFillColor(...HEAD_BG);
  doc.rect(20, y, 170, 8.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...INK);
  doc.text('#', 23, y + 5.7);
  doc.text('Nursery / Plot', 30, y + 5.7);
  doc.text('Breed / Plant', 92, y + 5.7);
  doc.text('Qty', 187, y + 5.7, { align: 'right' });
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.5);
  doc.line(20, y + 8.5, 190, y + 8.5);

  const items = [];
  for (let i = 1; i <= 5; i++) {
    const nursery = doRec[`plot_${i}`];
    const breed = doRec[`breed_${i}`];
    const qty = doRec[`qty_${i}`];
    if (nursery || breed || qty) items.push({ nursery: nursery || '—', breed: breed || '—', qty: qty || 0 });
  }
  if (!items.length) items.push({ nursery: '—', breed: '—', qty: doRec.total_qty || 0 });

  y += 15;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  items.forEach((it, i) => {
    doc.setTextColor(...GREY);
    doc.text(String(i + 1), 23, y);
    doc.setTextColor(...INK);
    doc.text(doc.splitTextToSize(String(it.nursery), 58)[0], 30, y);
    doc.text(doc.splitTextToSize(String(it.breed), 85)[0], 92, y);
    doc.text(fmtQty(it.qty), 187, y, { align: 'right' });
    doc.setDrawColor(...LIGHT);
    doc.setLineWidth(0.2);
    doc.line(20, y + 3, 190, y + 3);
    y += 9;
  });

  // Total row
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.7);
  doc.line(20, y - 2, 190, y - 2);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...INK);
  doc.text('TOTAL QUANTITY', 92, y + 4);
  doc.text(fmtQty(doRec.total_qty), 187, y + 4, { align: 'right' });

  // ── Seal numbers on this DO ── (FC Portal writes seal_ranges when the DO
  // is issued off a scan card). Capped at four lines so a DO of many short
  // runs cannot push the acknowledgement off the page; the full list is in
  // the system.
  const seals = SHOW_SEALS_ON_DO && Array.isArray(doRec.seal_ranges) ? doRec.seal_ranges : [];
  if (seals.length) {
    y += 11;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...GREY);
    doc.text('SEAL NO.', 20, y);
    const sealQty = doRec.seal_qty != null
      ? Number(doRec.seal_qty)
      : seals.reduce((s, r) => s + (Number(r.qty) || rangeQty(r.start, r.end)), 0);
    doc.text('SEAL QTY: ' + fmtQty(sealQty), 190, y, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...INK);
    let lines = doc.splitTextToSize(formatSealRanges(seals), 170);
    if (lines.length > 4) {
      const more = ' ... (' + seals.length + ' ranges, see system)';
      let body = lines[3];
      // Drop whole ranges off the fourth line until the note fits beside
      // it — a seal number cut in half reads as a different seal.
      while (body.includes(', ') && doc.getTextWidth(body + more) > 170) body = body.slice(0, body.lastIndexOf(', '));
      lines = [...lines.slice(0, 3), body.replace(/[,\s-]+$/, '') + more];
    }
    lines.forEach((ln, i) => doc.text(ln, 20, y + 5 + i * 4));
    y += 5 + (lines.length - 1) * 4;
  }

  // ── Customer acknowledgement: collection photo + signature ──
  y += 18;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...INK);
  doc.text('CUSTOMER ACKNOWLEDGEMENT', 20, y);
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.4);
  doc.line(20, y + 2, 190, y + 2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...GREY);
  doc.text('I / We acknowledge receipt of the above items in good order and condition.', 20, y + 9);

  y += 15;
  const BOX_H = 58;
  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.3);
  doc.rect(20, y, 82, BOX_H);
  doc.rect(108, y, 82, BOX_H);

  if (photoDataUrl) {
    fitImage(doc, photoDataUrl, 20, y, 82, BOX_H);
  } else {
    doc.setFontSize(8);
    doc.setTextColor(180, 180, 180);
    doc.text('No photo captured', 61, y + BOX_H / 2, { align: 'center' });
  }
  if (sigDataUrl) fitImage(doc, sigDataUrl, 108, y, 82, BOX_H);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...GREY);
  doc.text('Collection Photo (vehicle & goods)', 20, y + BOX_H + 5);
  doc.text('Customer Signature', 108, y + BOX_H + 5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...INK);
  doc.text(doc.splitTextToSize(String(customer), 80)[0], 108, y + BOX_H + 10);

  // ── Footer ──
  doc.setDrawColor(...LIGHT);
  doc.setLineWidth(0.3);
  doc.line(20, 280, 190, 280);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...GREY);
  doc.text('Computer-generated by ' + CO_NAME + ' (' + CO_BRAND + ').', 20, 285);
  doc.text('Issued by ' + String(staff || '—'), 190, 285, { align: 'right' });
  doc.setTextColor(150, 150, 150);
  doc.text(
    (doRec.do_number || 'DO') + ' · Generated ' + now.toISOString().slice(0, 19).replace('T', ' '),
    190,
    289.5,
    { align: 'right' }
  );

  return doc;
}

// Filename used both for the downloaded copy and the uploaded attachment.
export function doPdfFileName(doRec) {
  return (doRec.do_number || 'DO').replace(/[/\\]/g, '_') + '_' + new Date().toISOString().slice(0, 10) + '.pdf';
}

// Generates and downloads the DO PDF (print flow).
export function printDOPdf(doRec, al = {}, staff = '—', sigDataUrl = null, photoDataUrl = null) {
  buildDOPdf(doRec, al, staff, sigDataUrl, photoDataUrl).save(doPdfFileName(doRec));
}

// Generates the DO PDF as a Blob for uploading to storage (order attachment
// flow). Returns { blob, fileName }.
export function doPdfBlob(doRec, al = {}, staff = '—', sigDataUrl = null, photoDataUrl = null) {
  const doc = buildDOPdf(doRec, al, staff, sigDataUrl, photoDataUrl);
  return { blob: doc.output('blob'), fileName: doPdfFileName(doRec) };
}

/* ════════════════ CUSTOMER CONSENT ════════════════
   One consent record, on paper: who signed, for which order, how many
   seedlings, the seals issued, the terms they agreed to, the sticker photo
   and the signature itself.

   IT IS BUILT FROM THE SAVED ROW, never stored as a file. The row already
   carries everything the paper says (the signature is a data URL on it, the
   photos are storage links), so a PDF kept beside it would be a second copy
   that can disagree with the first -- a seal range corrected on the record
   would leave the old one on the file. Built on demand, the paper is always
   what the record says now, and every consent ever signed has one,
   including the ones signed before this button existed.

   The terms are handed IN by the page (`terms` is a list of { lang, heading,
   items, agree }), because the page is where the customer read them: one
   wording, so the paper cannot say something the screen did not. The row
   does not record which language was on screen, so both are printed. */
const stripTags = (s) => String(s || '')
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<[^>]+>/g, '')
  .replace(/[‘’]/g, "'")
  .replace(/[“”]/g, '"')
  .replace(/—/g, '-');

export function buildConsentPdf(rec = {}, opts = {}) {
  const { terms = [], photoDataUrl = null, sealPhotoDataUrl = null, photoNote = '' } = opts;
  const doc = new jsPDF();
  const PAGE_FOOT = 276;
  const signedAt = rec.created_at ? new Date(rec.created_at) : null;
  const signedTxt = signedAt
    ? signedAt.toLocaleString('en-MY', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '-';
  const ref = 'CONSENT-' + (rec.al_number || '') + (rec.id != null ? '-' + rec.id : '');

  // ── Letterhead ── (the DO's own, so the two papers a customer takes home
  // read as one company)
  const letterhead = () => {
    doc.setTextColor(...INK);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(CO_NAME, 20, 19);
    doc.setFontSize(10.5);
    doc.setTextColor(51, 51, 51);
    doc.text(CO_BRAND, 20, 25);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...GREY);
    doc.text(CO_ADDR, 20, 30);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(...INK);
    doc.text('CUSTOMER CONSENT', 190, 19, { align: 'right' });
    doc.setFontSize(9.5);
    doc.text(String(rec.al_number || '-'), 190, 25.5, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...GREY);
    doc.text('Signed: ' + signedTxt, 190, 30, { align: 'right' });
    doc.setDrawColor(...INK);
    doc.setLineWidth(0.8);
    doc.line(20, 34.5, 190, 34.5);
  };
  letterhead();

  // ── One spacing system for everything under the letterhead ──
  // Margins 20 mm, two columns of 82 mm with a 6 mm gutter, a 4 mm grid
  // for vertical rhythm. Every section is a small grey heading with a rule
  // under it, then its content, then the same gap before the next.
  const L = 20, R = 190, W = R - L, GUT = 6, COL = (W - GUT) / 2, R2 = L + COL + GUT;
  const GAP = 8; // between sections
  const PAD = 3; // inside every box
  const FRAME = [203, 213, 225]; // #cbd5e1 box borders

  const sectionHead = (title, right) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...GREY);
    doc.text(title, L, y);
    if (right) doc.text(right, R, y, { align: 'right' });
    doc.setDrawColor(...LIGHT);
    doc.setLineWidth(0.3);
    doc.line(L, y + 1.8, R, y + 1.8);
    y += 5.5;
  };
  const halfHead = (title, x) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...GREY);
    doc.text(title, x, y);
    doc.setDrawColor(...LIGHT);
    doc.setLineWidth(0.3);
    doc.line(x, y + 1.8, x + COL, y + 1.8);
  };
  const emptyNote = (txt, x, yy, w, h) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(160, 160, 160);
    doc.text(txt, x + w / 2, yy + h / 2 + 1, { align: 'center' });
  };

  // ── 1. Customer information: a 2-column grid of equal cells ──
  let y = 44;
  const stickers = rec.issue_type === 'sticker';
  const seals = Array.isArray(rec.seal_ranges) ? rec.seal_ranges : [];
  const sealQty = seals.reduce((sum, r) => sum + (Number(r.qty) || rangeQty(r.start, r.end)), 0);
  const blank = (v) => (v == null || v === '' ? '-' : String(v));
  const cells = [
    ['CUSTOMER', rec.customer_name], ['AL NO.', rec.al_number],
    ['ORDER NO.', rec.order_number], ['SIGNED', signedTxt],
    ['CONSENT QTY (SEEDLINGS)', fmtQty(rec.consent_qty)],
    ['AI STICKER COUNT', rec.ai_sticker_count != null ? fmtQty(rec.ai_sticker_count) : '-'],
  ];
  sectionHead('CUSTOMER INFORMATION');
  const CELL_H = 12;
  const rows = Math.ceil(cells.length / 2);
  doc.setDrawColor(...FRAME);
  doc.setLineWidth(0.3);
  doc.rect(L, y, W, rows * CELL_H);
  doc.line(L + W / 2, y, L + W / 2, y + rows * CELL_H);
  for (let r = 1; r < rows; r++) doc.line(L, y + r * CELL_H, R, y + r * CELL_H);
  cells.forEach(([label, value], i) => {
    const cx = L + (i % 2) * (W / 2) + PAD;
    const cy = y + Math.floor(i / 2) * CELL_H;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...GREY);
    doc.text(label, cx, cy + 4.5);
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    doc.text(doc.splitTextToSize(blank(value), W / 2 - PAD * 2)[0], cx, cy + 9.5);
  });
  y += rows * CELL_H + GAP;

  // ── 2. Seals or stickers issued ──
  let issueLines;
  if (stickers) {
    sectionHead('STICKERS ISSUED', 'STICKER QTY: ' + fmtQty(rec.sticker_qty));
    issueLines = [rec.sticker_start && rec.sticker_end ? rec.sticker_start + ' - ' + rec.sticker_end : 'No sticker numbers'];
  } else if (seals.length) {
    sectionHead('SEALS ISSUED', 'SEAL QTY: ' + fmtQty(sealQty));
    // Every range, however many lines: this paper is the record of what was
    // handed over, so it is never cut short the way the DO is.
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    issueLines = doc.splitTextToSize(formatSealRanges(seals), W - PAD * 2);
  } else {
    sectionHead('SEALS ISSUED');
    issueLines = ['No seals recorded on this consent.'];
  }
  const LH = 4.2;
  const issueH = issueLines.length * LH + PAD * 2 - 1;
  doc.setDrawColor(...FRAME);
  doc.setLineWidth(0.3);
  doc.rect(L, y, W, issueH);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...INK);
  issueLines.forEach((ln, i) => doc.text(ln, L + PAD, y + PAD + 3 + i * LH));
  y += issueH + GAP;

  // ── 3. Photo and signature: two identical boxes side by side ──
  const BOX_H = 58;
  halfHead('STICKER / SEAL PHOTO', L);
  halfHead('CUSTOMER SIGNATURE', R2);
  y += 4;
  doc.setDrawColor(...FRAME);
  doc.setLineWidth(0.3);
  doc.rect(L, y, COL, BOX_H);
  doc.rect(R2, y, COL, BOX_H);
  if (photoDataUrl) fitImage(doc, photoDataUrl, L, y, COL, BOX_H, PAD);
  else emptyNote(photoNote || 'No sticker photo on this record', L, y, COL, BOX_H);
  if (rec.signature_data) fitImage(doc, rec.signature_data, R2, y, COL, BOX_H, PAD);
  else emptyNote('No signature on this record', R2, y, COL, BOX_H);
  y += BOX_H;
  // Captions on one baseline under both boxes.
  const capY = y + 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...GREY);
  doc.text('AI sticker count: ' + (rec.ai_sticker_count != null ? fmtQty(rec.ai_sticker_count) : '-'), L, capY);
  doc.text(signedTxt, R, capY, { align: 'right' });
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...INK);
  doc.text(doc.splitTextToSize(blank(rec.customer_name), COL - 40)[0], R2, capY);
  y = capY + GAP + 1;

  // ── Footer, on every page ──
  const footer = () => {
    doc.setDrawColor(...LIGHT);
    doc.setLineWidth(0.3);
    doc.line(L, 280, R, 280);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...GREY);
    doc.text('Computer-generated by ' + CO_NAME + ' (' + CO_BRAND + ') from the saved consent record.', L, 285);
    doc.setTextColor(150, 150, 150);
    doc.text(ref + ' · Generated ' + new Date().toISOString().slice(0, 19).replace('T', ' '), R, 289.5, { align: 'right' });
  };
  // A block that will not fit takes the next page WHOLE rather than running
  // into the footer band.
  const need = (h) => {
    if (y + h <= PAGE_FOOT) return;
    footer();
    doc.addPage();
    letterhead();
    y = 44;
  };

  // ── 4a. The eleven-term table, three languages in one (from 12 Dec 2026) ──
  if (opts.consent3) {
    drawConsentTable(doc, opts.consent3, {
      L, R, W, PAD, FRAME, PAGE_FOOT, ink: INK,
      getY: () => y, setY: (v) => { y = v; },
      footerAndNewPage: () => { footer(); doc.addPage(); letterhead(); y = 44; },
    });
  }

  // ── 4. Terms: one block per language, numbers hung in their own column ──
  const TL = 4.0; // line height
  const NUM_W = 6; // the column the item number sits in
  const termItems = (t) => {
    const all = (t.items || []).map((it) => ({ raw: stripTags(it), agree: false }));
    if (t.agree) all.push({ raw: stripTags(t.agree), agree: true });
    doc.setFontSize(8.3);
    return all.map(({ raw, agree }) => {
      const paras = raw.split('\n').map((p) => p.trim()).filter(Boolean);
      let num = '';
      const m0 = !agree && paras.length ? paras[0].match(/^(\d+)\.\s+/) : null;
      if (m0) { num = m0[1] + '.'; paras[0] = paras[0].slice(m0[0].length); }
      const wrapW = agree ? W - PAD * 2 : W - PAD * 2 - NUM_W;
      doc.setFont('helvetica', agree ? 'bold' : 'normal');
      const lines = paras.flatMap((p) => doc.splitTextToSize(p, wrapW));
      return { num, lines, agree };
    });
  };
  const ITEM_GAP = 1.8;
  const itemH = (it) => it.lines.length * TL + ITEM_GAP + (it.agree ? 2 : 0);
  terms.forEach((t) => {
    const items = termItems(t);
    const HEAD_H = 7;
    const blockH = HEAD_H + 3 + items.reduce((s, it) => s + itemH(it), 0);
    // Keep a language together where it fits on a page; a longer one breaks
    // between items, never inside one.
    need(blockH <= PAGE_FOOT - 44 ? blockH : HEAD_H + 3 + itemH(items[0] || { lines: [] }));
    doc.setFillColor(...HEAD_BG);
    doc.rect(L, y - 4.8, W, HEAD_H, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...INK);
    doc.text(stripTags(t.heading || 'Terms & Conditions'), L + PAD, y);
    y += HEAD_H - 1;
    items.forEach((it) => {
      need(itemH(it));
      if (it.agree) y += 2;
      doc.setFontSize(8.3);
      doc.setFont('helvetica', it.agree ? 'bold' : 'normal');
      doc.setTextColor(...(it.agree ? INK : [55, 65, 81]));
      const tx = it.agree ? L + PAD : L + PAD + NUM_W;
      if (it.num) {
        doc.setFont('helvetica', 'bold');
        doc.text(it.num, L + PAD, y);
        doc.setFont('helvetica', 'normal');
      }
      it.lines.forEach((ln, k) => doc.text(ln, tx, y + k * TL));
      y += it.lines.length * TL + ITEM_GAP;
    });
    y += GAP - ITEM_GAP;
  });

  // ── 5. The seal receipt photo, where one was taken ──
  if (sealPhotoDataUrl) {
    // The frame follows the picture's shape, centred and capped, so it is
    // neither a sliver in a big empty frame nor a page of photo.
    const MAX_H = 80;
    let boxW = W, boxH = 70;
    try {
      const p = doc.getImageProperties(sealPhotoDataUrl);
      const ar = p.width / p.height;
      boxH = Math.min(MAX_H, (W - PAD * 2) / ar + PAD * 2);
      boxW = Math.min(W, (boxH - PAD * 2) * ar + PAD * 2);
    } catch (_) { /* keep the default frame */ }
    need(boxH + 9);
    sectionHead('SEAL RECEIPT PHOTO');
    const bx = L + (W - boxW) / 2;
    doc.setDrawColor(...FRAME);
    doc.setLineWidth(0.3);
    doc.rect(bx, y, boxW, boxH);
    fitImage(doc, sealPhotoDataUrl, bx, y, boxW, boxH, PAD);
    y += boxH + GAP;
  }

  footer();
  return doc;
}

/* ════════════════ THE THREE-LANGUAGE CONSENT TABLE ════════════════
   From 12 Dec 2026 the customer signs the office's eleven-term form, and its
   paper is the office's own layout: No. | the term in Chinese, English and
   Malay | a tick under I UNDERSTAND & AGREE, then the declaration in a green
   box. A record signed before that agreed to the old five terms, so it keeps
   printing those (see downloadConsentPdf). jsPDF has no Chinese, so the
   Chinese is drawn in a subset of WenQuanYi Zen Hei handed in as `cjkFont`
   (src/lib/consentFont.js, cut by scripts/cut_consent_font.py). */
export const CONSENT_V2_FROM = '2026-12-12T00:00:00+08:00';
export function consentUsesNewTerms(rec = {}) {
  if (!rec.created_at) return true;
  return new Date(rec.created_at).getTime() >= new Date(CONSENT_V2_FROM).getTime();
}

const TBL_HEAD_BG = [56, 102, 60]; // the office form's dark green
const ROW_TINT = [244, 248, 240];
const DECL_BG = [217, 234, 211];
const WARN = [220, 38, 38];

// Wrap a line that may hold Chinese (no spaces to break on): Latin words are
// kept whole, a Chinese character may end a line anywhere.
function wrapMixed(doc, text, width, measure) {
  const wOf = measure || ((t) => doc.getTextWidth(t));
  const tokens = String(text || '').match(/[⺀-鿿＀-￯　-〿]|[^\s⺀-鿿＀-￯　-〿]+\s*|\s+/g) || [];
  const lines = [];
  let cur = '';
  tokens.forEach((tk) => {
    const next = cur + tk;
    if (cur && wOf(next.replace(/\s+$/, '')) > width) {
      lines.push(cur.replace(/\s+$/, ''));
      cur = tk.replace(/^\s+/, '');
    } else cur = next;
  });
  if (cur.trim()) lines.push(cur.replace(/\s+$/, ''));
  return lines;
}

function drawConsentTable(doc, c, frame) {
  const { L, R, W, PAD, need, getY, setY, ink, footerAndNewPage } = frame;
  const cjk = !!c.cjkFont;
  if (cjk) {
    doc.addFileToVFS('ConsentCJK.ttf', c.cjkFont);
    doc.addFont('ConsentCJK.ttf', 'ConsentCJK', 'normal');
  }
  const zhFont = (size) => { doc.setFont(cjk ? 'ConsentCJK' : 'helvetica', 'normal'); doc.setFontSize(size); };
  const latin = (size, bold) => { doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); };
  const NO_W = 12, TICK_W = 40, TXT_W = W - NO_W - TICK_W;
  const tx = L + NO_W + PAD, tw = TXT_W - PAD * 2;
  const T_SIZE = 8, B_SIZE = 7.4, Z_SIZE = 7.8, LH = 3.3, P_GAP = 1.8;
  const H = c.head;

  // One band per page: the title of the form, then the table head.
  const bandH = 7;
  const headLines = [H.terms.zh + ' / ' + H.terms.en + ' / ' + H.terms.ms];
  const agreeLines = [H.agree.zh, H.agree.en, H.agree.ms];
  const tHeadH = 15;
  const drawHead = () => {
    let y = getY();
    doc.setFillColor(...HEAD_BG);
    doc.setDrawColor(...frame.FRAME);
    doc.setLineWidth(0.3);
    doc.rect(L, y, W, bandH, 'FD');
    const title = H.title.zh + ' / ' + H.title.en + ' / ' + H.title.ms;
    mixedCentred(title, L + W / 2, y + 4.7, 9, true, ink);
    y += bandH;
    doc.setFillColor(...TBL_HEAD_BG);
    doc.rect(L, y, W, tHeadH, 'F');
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.3);
    doc.line(L + NO_W, y, L + NO_W, y + tHeadH);
    doc.line(R - TICK_W, y, R - TICK_W, y + tHeadH);
    const white = [255, 255, 255];
    latin(8, true); doc.setTextColor(...white);
    doc.text('No.', L + NO_W / 2, y + tHeadH / 2 + 1.2, { align: 'center' });
    mixedCentred(headLines[0], L + NO_W + TXT_W / 2, y + tHeadH / 2 + 1.2, 7.6, true, white);
    agreeLines.forEach((ln, i) => mixedCentred(ln, R - TICK_W / 2, y + 4.6 + i * 3.6, fitSize(ln, TICK_W - 3, 6.4, true), true, white));
    setY(y + tHeadH);
  };
  // A line with Chinese and Latin parts, centred: Chinese runs in the CJK
  // font, the rest in Helvetica, measured together.
  function runs(text) {
    return String(text).match(/[⺀-鿿＀-￯　-〿]+|[^⺀-鿿＀-￯　-〿]+/g) || [];
  }
  function isZh(r) { return /[⺀-鿿＀-￯　-〿]/.test(r); }
  function runW(r, size, bold) { if (isZh(r)) zhFont(size); else latin(size, bold); return doc.getTextWidth(r); }
  function mixedAt(text, x, y, size, bold, colour) {
    doc.setTextColor(...colour);
    let cx = x;
    runs(text).forEach((r) => { const w = runW(r, size, bold); doc.text(r, cx, y); cx += w; });
  }
  function mixedW(text, size, bold) { return runs(text).reduce((s, r) => s + runW(r, size, bold), 0); }
  // The largest size up to `max` at which a line fits its width.
  function fitSize(text, width, max, bold) {
    let sz = max;
    while (sz > 5 && mixedW(text, sz, bold) > width) sz -= 0.2;
    return sz;
  }
  // A Chinese paragraph wrapped and drawn with its Latin words in Helvetica.
  function zhLines(text, width, size) { return wrapMixed(doc, text, width, (t) => mixedW(t, size, false)); }
  function mixedCentred(text, cx, y, size, bold, colour) {
    const w = runs(text).reduce((s, r) => s + runW(r, size, bold), 0);
    mixedAt(text, cx - w / 2, y, size, bold, colour);
  }

  // Lay out every row first, so a row is never split across a page.
  const rows = c.terms.map((t) => {
    const title = t.title.zh + ' / ' + t.title.en + ' / ' + t.title.ms;
    const zh = zhLines(t.body.zh, tw, Z_SIZE);
    // Every title one size; a long one runs onto a second line.
    const tLines = wrapMixed(doc, title, tw, (x) => mixedW(x, T_SIZE, true));
    latin(B_SIZE, false);
    const en = doc.splitTextToSize(t.body.en.replace(/[‘’]/g, "'"), tw);
    const ms = doc.splitTextToSize(t.body.ms.replace(/[‘’]/g, "'"), tw);
    const h = PAD + 4 + (tLines.length - 1) * LH + P_GAP + (zh.length + en.length + ms.length) * LH + P_GAP * 2 + PAD;
    return { t, tLines, zh, en, ms, h };
  });

  const decl = c.declaration;
  const dz = zhLines(decl.zh, W - PAD * 2, Z_SIZE);
  latin(B_SIZE, false);
  const de = doc.splitTextToSize(decl.en.replace(/[‘’]/g, "'"), W - PAD * 2);
  const dm = doc.splitTextToSize(decl.ms, W - PAD * 2);
  const dH = PAD + 4 + P_GAP + (dz.length + de.length + dm.length) * LH + P_GAP * 2 + PAD;
  // The last term never leaves the declaration alone on a page: the two
  // go over together.
  // The table opens on a page of its own, so it reads as the office's form
  // rather than one row hanging under the photos.
  footerAndNewPage();
  drawHead();
  rows.forEach((row, i) => {
    const room = row.h + (i === rows.length - 1 ? 5 + dH : 0);
    if (getY() + room > frame.PAGE_FOOT) { footerAndNewPage(); drawHead(); }
    const y0 = getY();
    if (i % 2 === 1) { doc.setFillColor(...ROW_TINT); doc.rect(L, y0, W, row.h, 'F'); }
    doc.setDrawColor(...frame.FRAME);
    doc.setLineWidth(0.3);
    doc.rect(L, y0, W, row.h);
    doc.line(L + NO_W, y0, L + NO_W, y0 + row.h);
    doc.line(R - TICK_W, y0, R - TICK_W, y0 + row.h);
    const colour = row.t.warn ? WARN : ink;
    const body = row.t.warn ? WARN : [55, 65, 81];
    latin(9, true); doc.setTextColor(...ink);
    doc.text(String(i + 1), L + NO_W / 2, y0 + row.h / 2 + 1.2, { align: 'center' });
    let y = y0 + PAD + 3;
    row.tLines.forEach((ln, k) => mixedAt(ln, tx, y + k * LH, T_SIZE, true, colour));
    y += (row.tLines.length - 1) * LH + P_GAP + LH;
    row.zh.forEach((ln, k) => mixedAt(ln, tx, y + k * LH, Z_SIZE, false, body));
    y += row.zh.length * LH + P_GAP;
    latin(B_SIZE, false); doc.setTextColor(...body);
    row.en.forEach((ln, k) => doc.text(ln, tx, y + k * LH));
    y += row.en.length * LH + P_GAP;
    row.ms.forEach((ln, k) => doc.text(ln, tx, y + k * LH));
    // The tick, centred in its cell: the record exists because every term
    // was ticked before the customer could sign.
    const bx = R - TICK_W / 2 - 2.2, by = y0 + row.h / 2 - 2.2, bs = 4.4;
    doc.setDrawColor(...ink);
    doc.setLineWidth(0.35);
    doc.rect(bx, by, bs, bs);
    if (c.ticked) {
      doc.setDrawColor(5, 150, 105);
      doc.setLineWidth(0.7);
      doc.line(bx + 0.9, by + 2.3, bx + 1.9, by + 3.4);
      doc.line(bx + 1.9, by + 3.4, bx + 3.7, by + 1);
    }
    setY(y0 + row.h);
  });

  // ── The declaration, in a green box the width of the table ──
  setY(getY() + 5);
  if (getY() + dH > frame.PAGE_FOOT) footerAndNewPage();
  const d0 = getY();
  doc.setFillColor(...DECL_BG);
  doc.setDrawColor(...frame.FRAME);
  doc.setLineWidth(0.3);
  doc.rect(L, d0, W, dH, 'FD');
  let y = d0 + PAD + 3;
  mixedCentred('【' + H.declaration.zh + ' / ' + H.declaration.en + ' / ' + H.declaration.ms + '】', L + W / 2, y, T_SIZE, true, ink);
  y += P_GAP + LH;
  dz.forEach((ln, k) => mixedAt(ln, L + PAD, y + k * LH, Z_SIZE, false, ink));
  y += dz.length * LH + P_GAP;
  latin(B_SIZE, false);
  de.forEach((ln, k) => doc.text(ln, L + PAD, y + k * LH));
  y += de.length * LH + P_GAP;
  dm.forEach((ln, k) => doc.text(ln, L + PAD, y + k * LH));
  setY(d0 + dH + 8);
}

export function consentPdfFileName(rec = {}) {
  const day = rec.created_at ? String(rec.created_at).slice(0, 10) : new Date().toISOString().slice(0, 10);
  return ('Consent_' + (rec.al_number || 'AL') + '_' + day + (rec.id != null ? '_' + rec.id : ''))
    .replace(/[^A-Za-z0-9_.-]/g, '_') + '.pdf';
}

/* A storage link turned into a data URL jsPDF can draw. A photo that will
   not load (offline, removed, refused) answers null and the paper says so in
   the box rather than failing the whole download. */
export async function urlToDataUrl(url) {
  if (!url) return null;
  if (String(url).startsWith('data:')) return url;
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => resolve(null);
      r.readAsDataURL(blob);
    });
  } catch (_) {
    return null;
  }
}

export async function downloadConsentPdf(rec, terms) {
  const [photo, sealPhoto] = await Promise.all([urlToDataUrl(rec.photo_url), urlToDataUrl(rec.seal_photo_url)]);
  // A record signed on the eleven-term form prints that form, all three
  // languages; an older one prints the five terms its customer agreed to.
  let consent3 = null;
  if (consentUsesNewTerms(rec)) {
    const [t, f] = await Promise.all([import('./consentTerms.js'), import('./consentFont.js')]);
    consent3 = { head: t.CONSENT_HEAD, terms: t.CONSENT_TERMS, declaration: t.CONSENT_DECLARATION, cjkFont: f.CONSENT_FONT_TTF, ticked: true };
  }
  const doc = buildConsentPdf(rec, {
    consent3,
    terms: consent3 ? [] : terms,
    photoDataUrl: photo,
    sealPhotoDataUrl: sealPhoto,
    photoNote: rec.photo_url && !photo ? 'Sticker photo could not be loaded' : '',
  });
  doc.save(consentPdfFileName(rec));
}
