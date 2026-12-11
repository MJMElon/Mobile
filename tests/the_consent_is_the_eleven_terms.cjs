/* THE CONSENT IS THE OFFICE'S ELEVEN TERMS, IN THREE LANGUAGES.
 *
 * The office handed over "MJM Nursery - Customer Consent Manual" (Dec 2026):
 * eleven terms, each ticked one by one, then a declaration, in Chinese,
 * English and Malay, and asked for the sign form to carry the three versions
 * and for the PDF to print all three together, neat and symmetrical.
 *
 * This drives the shipped terms, the shipped font subset and the real
 * buildConsentPdf with the real jsPDF, then reads the file back with
 * pdftotext (and its word boxes, so a line running out of its cell fails).
 *
 * Run: node tests/the_consent_is_the_eleven_terms.cjs   (SHOT=/dir draws the pages)
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

let fails = 0;
function is(got, want, msg) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fails++;
  console.log((ok ? 'pass  ' : 'FAIL  ') + msg + (ok ? '' : '\n        got  ' + JSON.stringify(got) + '\n        want ' + JSON.stringify(want)));
}
const root = path.join(__dirname, '..');
const strip = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const page = strip(fs.readFileSync(path.join(root, 'src', 'pages', 'Consent.jsx'), 'utf8'));
const pdfSrc = fs.readFileSync(path.join(root, 'src', 'lib', 'pdf.js'), 'utf8');

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAEUlEQVR4nGNgYGD4z8DAwMAAAAQAAWHvbUQAAAAASUVORK5CYII=';

(async () => {
  let T, F, P;
  try { T = await import(path.join(root, 'src', 'lib', 'consentTerms.js')); } catch (e) { is('threw: ' + e.message, 'loads', 'src/lib/consentTerms.js loads'); }
  try { F = await import(path.join(root, 'src', 'lib', 'consentFont.js')); } catch (e) { is('threw: ' + e.message, 'loads', 'src/lib/consentFont.js loads'); }
  try { P = await import(path.join(root, 'src', 'lib', 'pdf.js')); } catch (e) { is('threw: ' + e.message, 'loads', 'src/lib/pdf.js loads'); }
  if (!T || !F || !P) { console.log('\n' + fails + ' failed'); process.exit(1); }

  // ── 1. The terms are the office's eleven, in three languages ──
  const terms = T.CONSENT_TERMS || [];
  is(terms.length, 11, 'eleven terms');
  is(terms.every((t) => ['zh', 'en', 'ms'].every((l) => t.title && t.title[l] && t.body && t.body[l])), true, 'each has a title and a body in Chinese, English and Malay');
  is(terms.map((t) => t.title.en), ['Physical Verification', 'Seedling Selection & Worker Assistance', 'Loading, Breed & Age Verification', 'Seal Retention', 'Form Verification', 'Website Policies', 'After Collection', 'Payment', 'Seals & Records', 'Signatory & Information', 'Final Decision'], 'in the order of the printed table');
  is(terms.some((t) => t.warn), false, 'no term is marked to print in red');
  is(['zh', 'en', 'ms'].every((l) => /11/.test(T.CONSENT_DECLARATION[l])), true, 'the declaration names all 11 terms in each language');
  is(/[⺀-⿟]/.test(T.consentChineseText()), false, 'no Kangxi radical stands in for a Chinese character (a PDF copy-paste artefact)');

  // ── 2. The embedded font has every character the PDF draws ──
  const have = new Set(Array.from(F.CONSENT_FONT_CHARS || ''));
  const missing = Array.from(new Set(Array.from(T.consentChineseText()))).filter((ch) => !have.has(ch));
  is(missing.join(''), '', 'the Chinese font subset covers every character (else run scripts/cut_consent_font.py)');

  // A previous build exports none of the new names: say so by name and go on.
  if (typeof P.consentUsesNewTerms !== 'function') { is('absent', 'a function', 'pdf.js exports consentUsesNewTerms'); P.consentUsesNewTerms = () => null; }

  // ── 3. Which terms a record prints is decided by the day it was signed ──
  is(P.consentUsesNewTerms({ created_at: '2026-12-11T15:59:00Z' }), false, 'signed before 12 Dec 2026 (MYT): the old five terms');
  is(P.consentUsesNewTerms({ created_at: '2026-12-11T16:00:00Z' }), true, 'signed from 12 Dec 2026 (MYT): the eleven');
  is(/consentUsesNewTerms\(rec\)/.test(pdfSrc) && /import\('\.\/consentTerms\.js'\)/.test(pdfSrc) && /import\('\.\/consentFont\.js'\)/.test(pdfSrc), true, 'the download loads the terms and the font only when it needs them');

  // ── 4. The paper: one table, three languages, nothing out of its cell ──
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'consent3-'));
  const file = path.join(dir, 'c.pdf');
  const doc = P.buildConsentPdf(
    { id: 9, al_number: 'C2A729', customer_name: 'Ting Ah Kow', consent_qty: 1200, created_at: '2026-12-13T02:00:00Z', signature_data: PNG, seal_ranges: [{ start: '0035001', end: '0035600' }] },
    { photoDataUrl: PNG, consent3: { head: T.CONSENT_HEAD, terms, declaration: T.CONSENT_DECLARATION, cjkFont: F.CONSENT_FONT_TTF, ticked: true } },
  );
  fs.writeFileSync(file, Buffer.from(doc.output('arraybuffer')));
  const txt = execFileSync('pdftotext', ['-layout', file, '-']).toString();
  const flat = txt.replace(/\s+/g, '');
  is(['数量核对', '封条保留', '最终决定', '客户声明'].every((w) => flat.includes(w)), true, 'the Chinese is real text in the PDF, not boxes');
  is(['Physical Verification', 'Seal Retention', 'Final Decision', 'CUSTOMER DECLARATION'].every((w) => txt.includes(w)), true, 'with the English');
  is(['Pengesahan Jumlah', 'Penyimpanan Seal', 'Keputusan Muktamad', 'PERAKUAN PELANGGAN'].every((w) => txt.includes(w)), true, 'and the Malay');
  is(flat.includes('客户同意书/CUSTOMERCONSENT/PERSETUJUANPELANGGAN'), true, 'the form is titled in all three');
  is(flat.includes('我已理解并同意'), false, 'there is no tick column: the one tick is on the declaration');
  is(/doc\.rect\(bx, by, bs, bs, 'FD'\)/.test(pdfSrc) && (pdfSrc.match(/doc\.rect\(bx, by, bs/g) || []).length, 1, 'one tick box on the paper');
  is(/WARN|220, 38, 38/.test(pdfSrc), false, 'nothing on the paper is red');
  is(/[⺀-⿟]/.test(txt), false, 'no radical forms on the paper');

  const pages = Number((execFileSync('pdfinfo', [file]).toString().match(/Pages:\s+(\d+)/) || [])[1]);
  is(pages >= 3 && pages <= 6, true, 'the table takes whole pages after the record page (' + pages + ')');
  const bbox = execFileSync('pdftotext', ['-bbox', file, '-']).toString();
  // The table starts on page 2; page 1 is the record, aligned to the same edge.
  const tablePages = bbox.split('<page ').slice(2).join('<page ');
  const words = [...tablePages.matchAll(/xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</g)];
  const MM = 72 / 25.4;
  // Between the letterhead and the footer, which are right-aligned to the
  // same edge and are not the table.
  const inBody = (w) => Number(w[2]) > 40 * MM && Number(w[4]) < 276 * MM;
  const out = words.filter((w) => inBody(w) && (Number(w[3]) > 190 * MM + 0.5 || Number(w[1]) < 20 * MM - 0.5)).map((w) => w[5]);
  is(out, [], 'no word runs past the table edge');

  // ── 5. The sign form: one tick per term, three languages ──
  is(/from '\.\.\/lib\/consentTerms\.js'/.test(page), true, 'the form reads the same terms as the paper');
  is(/CONSENT_TERMS\.map\(\(t, i\) =>/.test(page) && !/checked=\{ticks/.test(page), true, 'the terms carry no tick of their own');
  is(/className=\{`cs-decl/.test(page) && (page.match(/type="checkbox" checked=\{agreed\}/g) || []).length, 1, 'one tick, on the customer declaration');
  is(/const consentReady = agreed &&/.test(page), true, 'nothing can be signed until it is ticked');
  is(/cs-warn|#dc2626/.test(page), false, 'nothing on the form is red');
  is(/CONSENT_LANGS\.map\(\(lg\) =>/.test(page) && T.CONSENT_LANGS.join() === 'zh,en,ms', true, 'the switch offers 中文, EN and BM');
  is(/setAgreed\(false\)/.test(page), true, 'a new consent starts unticked');

  if (process.env.SHOT) {
    fs.mkdirSync(process.env.SHOT, { recursive: true });
    execFileSync('pdftoppm', ['-r', '90', '-png', file, path.join(process.env.SHOT, 'consent')]);
  }
  console.log(fails ? '\n' + fails + ' failed' : '\nall good');
  process.exit(fails ? 1 : 0);
})();
