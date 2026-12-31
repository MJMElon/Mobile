/* A consent keeps the words its customer signed. Clause 6 changed on
 * 29 Dec 2026 (11:14 MYT): before, the form prevailed over a website
 * policy; from then the website policy prevails. consentTermsFor(rec) picks
 * the clause by the day the record was made, and the PDF prints it. Driven
 * through the real buildConsentPdf and read back with pdftotext. */
const fs = require('fs'); const os = require('os'); const path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
let bad = 0;
const is = (got, want, name) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; console.log((ok ? 'pass  ' : 'FAIL  ') + name + (ok ? '' : ' -> got ' + JSON.stringify(got))); };
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
(async () => {
  let T, F, P;
  try { T = await import(path.join(root, 'src/lib/consentTerms.js')); F = await import(path.join(root, 'src/lib/consentFont.js')); P = await import(path.join(root, 'src/lib/pdf.js')); }
  catch (e) { is('threw: ' + e.message, 'loads', 'the three files load'); process.exit(1); }
  const c6 = (rec) => { const f = T.consentTermsFor ? T.consentTermsFor(rec) : T.CONSENT_TERMS; return f.find((t) => t.title.en === 'Website Policies').body; };
  const ctf = (r) => (T.consentTermsFor ? T.consentTermsFor(r) : T.CONSENT_TERMS);
  const OLD = /this form shall prevail/, NEW = /the website policy shall prevail/;

  // ── 1. the rule ──
  is(typeof T.consentTermsFor, 'function', 'consentTermsFor exists');
  is(OLD.test(c6({ created_at: '2026-12-20T02:00:00Z' }).en), true, 'signed 20 Dec: the form prevails (what was signed)');
  is(/以本同意书为准/.test(c6({ created_at: '2026-12-29T03:14:30Z' }).zh), true, 'one second before the change went live: old wording, 中文');
  is(/borang ini akan diguna pakai/.test(c6({ created_at: '2026-12-29T03:14:30Z' }).ms), true, 'and BM');
  is(NEW.test(c6({ created_at: '2026-12-29T03:14:31Z' }).en), true, 'from the moment it went live: the website policy prevails');
  is(/以官网政策为准/.test(c6({ created_at: '2026-12-30T01:00:00Z' }).zh), true, 'a consent signed after: 以官网政策为准');
  is(NEW.test(c6({}).en), true, 'no created_at reads as the current form');
  is(NEW.test(T.CONSENT_TERMS.find((t) => t.title.en === 'Website Policies').body.en), true, 'the sign form shows the current clause');
  is(ctf({ created_at: '2026-12-20T02:00:00Z' }).length, 11, 'still eleven terms');
  const diff = (at) => ctf({ created_at: at }).map((t, i) => (t !== T.CONSENT_TERMS[i] ? i + 1 : 0)).filter(Boolean);
  is(diff('2026-12-20T02:00:00Z'), [3, 6, 8, 9], 'a 20 Dec consent keeps its old clauses 3, 6, 8 and 9 and nothing else');
  is(diff('2026-12-29T05:00:00Z'), [3, 8, 9], 'signed after the clause 6 change, before 3 and 8: keeps old 3, 8 and 9');
  is(diff('2026-12-30T01:00:00Z'), [9], 'signed 30 Dec: keeps clause 9 with video (CCTV)');
  is(diff('2026-12-31T02:00:00Z'), [], 'signed after the clause 9 change: the current form');
    const old = ctf({ created_at: '2026-12-20T02:00:00Z' });
  is(old[2].title.en, 'Loading, Breed & Age Verification', 'old clause 3 keeps its old heading');
  is(/within the agreed terms/.test(old[7].body.en), true, 'old clause 8 keeps the agreed-terms wording');
  is(T.CONSENT_TERMS[2].title.en, 'Loading & Breed Verification', 'the sign form shows the new clause 3 heading');
  is(T.CONSENT_TERMS[7].body.en, 'Full payment must be made and confirmed by MJM Nursery before any seedlings are released. MJM Nursery does not offer credit terms.', 'the sign form shows the new clause 8');

  // ── 2. the paper ──
  const pdfSrc = fs.readFileSync(path.join(root, 'src/lib/pdf.js'), 'utf8');
  is(/terms: t\.consentTermsFor\(rec\)/.test(pdfSrc), true, 'the download prints the terms of the record');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'c6-'));
  const paper = (at) => {
    const rec = { id: 1, al_number: 'C2A729', customer_name: 'Ting', consent_qty: 100, created_at: at, signature_data: PNG };
    const doc = P.buildConsentPdf(rec, { photoDataUrl: PNG, consent3: { head: T.CONSENT_HEAD, terms: ctf(rec), declaration: T.CONSENT_DECLARATION, cjkFont: F.CONSENT_FONT_TTF, ticked: true } });
    const f = path.join(dir, at.slice(0, 10) + '.pdf'); fs.writeFileSync(f, Buffer.from(doc.output('arraybuffer')));
    return execFileSync('pdftotext', [f, '-']).toString().replace(/\s+/g, '');
  };
  const before = paper('2026-12-20T02:00:00Z'), after = paper('2026-12-30T02:00:00Z');
  is(before.includes('thisformshallprevail') && before.includes('以本同意书为准') && !before.includes('websitepolicyshallprevail'), true, 'a 20 Dec consent PDF prints the clause 6 it signed');
  is(after.includes('websitepolicyshallprevail') && after.includes('以官网政策为准') && !after.includes('thisformshallprevail'), true, 'a 30 Dec consent PDF prints the new clause 6');
  console.log(bad ? '\n' + bad + ' failed' : '\nall good'); process.exit(bad ? 1 : 0);
})();
