/* CONSENT HISTORY: View, Edit, Download side by side in one ACTIONS column.
 *
 * The office: three buttons, in that order, icon and label, one size, View
 * and Download light green, Edit light blue, none in the Seals Issued row,
 * and each keeps what it did before (View opens the seal receipt photo,
 * Edit is the seal numbers for an admin only, Download is the PDF).
 *
 * Run: node tests/consent_history_actions_in_one_row.cjs
 */
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'pages', 'Consent.jsx'), 'utf8');
let bad = 0;
const is = (ok, m) => { console.log((ok ? 'ok   ' : 'FAIL ') + m); if (!ok) bad++; };
const start = src.indexOf('function ConsentHistory(');
const fn = src.slice(start, src.indexOf('\n}\n', start));
const cell = fn.slice(fn.indexOf('className="consent-actions-cell"'), fn.indexOf('</td>', fn.indexOf('className="consent-actions-cell"')));
const seals = fn.slice(fn.indexOf('colSpan={6}'));
is(/>ACTIONS<\/th>/.test(fn) && !/<th>PDF<\/th>/.test(fn), 'one column headed ACTIONS, no separate PDF column');
const order = ['consent-act-view', 'consent-act-edit', 'consent-act-download'].map(k => cell.indexOf(k));
is(order.every(x => x > 0) && order[0] < order[1] && order[1] < order[2], 'View, Edit, Download in that order, in the same cell');
is((cell.match(/<svg/g) || []).length === 3 && ['View', 'Edit', 'Download'].every(w => cell.includes('aria-label="' + w + '"') && cell.includes('consent-act-label">' + w)), 'each is an icon, its word kept for a hover and a screen reader');
is(/\.consent-act-label \{ position:absolute; width:1px; height:1px/.test(src), 'the word is not drawn: icon only');
is(/onViewPhoto\(c\.seal_photo_url\)/.test(cell), 'View still opens the seal receipt photo');
is(/onEditSeals\(c\)/.test(cell) && /const canEdit = isAdmin && /.test(fn), 'Edit still opens the seal editor, and only for an admin');
is(/downloadPdf\(c, c\.id \?\? i\)/.test(cell), 'Download still builds the PDF');
is(!/<button/.test(seals), 'no button in the Seals Issued details row');
is(/\.consent-act-view, \.consent-act-download \{[^}]*#ecfdf5/.test(src) && /\.consent-act-edit \{[^}]*#eff6ff/.test(src), 'View and Download light green, Edit light blue');
is(/\.consent-act \{[^}]*width:32px; height:32px/.test(src) && /\.consent-act svg \{ width:16px; height:16px/.test(src), 'one square size and one icon size for all three');
is(/\.consent-actions \{[^}]*flex-wrap:nowrap/.test(src) && /@media \(max-width: 640px\) \{[^@]*\.consent-act \{ width:26px/.test(src), 'one row, tightened on a phone');
is(/className="consent-sig"/.test(fn) && /@media \(max-width: 640px\) \{[^@]*\.consent-sig \{ height:18px; max-width:34px/.test(src), 'the signature is a small thumbnail on a phone');
is(/@media \(max-width: 640px\) \{[^@]*td\.consent-dt[^}]*min-width:0/.test(src) && /className="ch-short">\{dtShort\}/.test(fn), 'a phone gets the short date, still on one line');
is(/<td className="consent-dt"><span className="ch-full">\{dt\}/.test(fn) && /td\.consent-dt[^{]*\{ white-space:nowrap; min-width:150px/.test(src), 'the date and time sit on one line');
console.log(bad ? `\n${bad} failed` : '\nall passed');
process.exit(bad ? 1 : 0);
