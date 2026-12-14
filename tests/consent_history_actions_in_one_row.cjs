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
is((cell.match(/<svg/g) || []).length === 3 && /View/.test(cell) && /Edit/.test(cell) && /Download/.test(cell), 'each carries an icon and a label');
is(/onViewPhoto\(c\.seal_photo_url\)/.test(cell), 'View still opens the seal receipt photo');
is(/onEditSeals\(c\)/.test(cell) && /const canEdit = isAdmin && /.test(fn), 'Edit still opens the seal editor, and only for an admin');
is(/downloadPdf\(c, c\.id \?\? i\)/.test(cell), 'Download still builds the PDF');
is(!/<button/.test(seals), 'no button in the Seals Issued details row');
is(/\.consent-act-view, \.consent-act-download \{[^}]*#ecfdf5/.test(src) && /\.consent-act-edit \{[^}]*#eff6ff/.test(src), 'View and Download light green, Edit light blue');
is(/\.consent-act \{[^}]*height:32px[^}]*min-width:88px/.test(src) && /\.consent-act svg \{ width:16px; height:16px/.test(src), 'one size and one icon size for all three');
is(/\.consent-actions \{[^}]*flex-wrap:nowrap/.test(src) && /@media \(max-width: 640px\) \{\s*\.consent-act \{/.test(src), 'one row, tightened on a phone');
console.log(bad ? `\n${bad} failed` : '\nall passed');
process.exit(bad ? 1 : 0);
