/* THE CUSTOMER CONSENT, IN THREE LANGUAGES.
 *
 * Copied word for word from the office's own form, "MJM Nursery - Customer
 * Consent Manual" (Dec 2026): eleven terms, each ticked one by one, then the
 * customer's declaration. The order is the order of the printed table.
 *
 * ONE COPY, TWO READERS. The sign form on Consent.jsx shows one language at
 * a time (中 / EN / BM), and the PDF of a signed record prints all three in
 * one table, the way the office's form does. Both read this file, so the
 * paper cannot say something the screen did not.
 */
export const CONSENT_LANGS = ['zh', 'en', 'ms'];
export const CONSENT_LANG_LABEL = { zh: '中文', en: 'EN', ms: 'BM' };

export const CONSENT_HEAD = {
  company: 'MEGA JUTAMAS SDN. BHD.',
  brand: 'MJM NURSERY',
  title: { zh: '客户同意书', en: 'CUSTOMER CONSENT', ms: 'PERSETUJUAN PELANGGAN' },
  terms: { zh: '条款与条件', en: 'TERMS & CONDITIONS', ms: 'TERMA & SYARAT' },
  agree: { zh: '我已理解并同意', en: 'I UNDERSTAND & AGREE', ms: 'SAYA MEMAHAMI & BERSETUJU' },
  declaration: { zh: '客户声明', en: 'CUSTOMER DECLARATION', ms: 'PERAKUAN PELANGGAN' },
};

export const CONSENT_TERMS = [
  {
    title: { zh: '数量核对', en: 'Physical Verification', ms: 'Pengesahan Jumlah' },
    body: {
      zh: '进入苗圃前，客户必须核对所领取的封条（Seal）/ 标签数量与购买总数一致。',
      en: 'Customer must verify that the number of security seals / identification stickers matches the total purchase quantity before proceeding to the nursery.',
      ms: 'Pelanggan mesti menyemak jumlah seal keselamatan / pelekat pengenalan adalah sama dengan jumlah pembelian sebelum masuk ke tapak semaian (nursery).',
    },
  },
  {
    title: { zh: '选苗与质量确认', en: 'Seedling Selection & Worker Assistance', ms: 'Pemilihan Anak Benih & Bantuan Pekerja' },
    body: {
      zh: '凡已扣上封条或贴上标签的油棕苗，即视为客户已亲自挑选并认可其尺寸、品质与状态。若客户要求本苗圃员工协助挑选或扣封条/贴标签，一切挑选风险均由客户自行承担；本公司对员工按客户指示所挑选之油棕苗品质或特征概不负责。惟此条不影响客户依官网《退换货政策》（见第6条）申请更换的权利。',
      en: 'Seedlings with seals/stickers attached are considered selected and accepted in terms of size, quality, and condition. If the customer requests nursery workers to assist in selecting seedlings or attaching seals/stickers, all selection risks remain solely with the customer, and the company shall not be liable for the quality or characteristics of seedlings selected under the customer’s instruction. This does not affect the customer’s right to request an exchange under the Return & Exchange Policy on the MJM Nursery website (see Clause 6).',
      ms: 'Anak benih yang telah dipasang seal/pelekat dianggap telah dipilih dan dipersetujui dari segi saiz, kualiti, dan keadaan. Jika pelanggan meminta pekerja membantu memilih anak benih atau memasang seal/pelekat, segala risiko pemilihan adalah tanggungjawab pelanggan sendiri, dan syarikat tidak bertanggungjawab terhadap kualiti atau ciri-ciri anak benih yang dipilih atas arahan pelanggan. Namun, ini tidak menjejaskan hak pelanggan untuk memohon pertukaran di bawah Polisi Pemulangan & Pertukaran di laman web MJM Nursery (rujuk Terma 6).',
    },
  },
  {
    title: { zh: '装车数量与品种核查', en: 'Loading & Breed Verification', ms: 'Semakan Muatan & Baka' },
    body: {
      zh: '在签署送货单（DO）前，客户必须核实已装上运输车辆的油棕苗实际数量；如订单有指定品种，须同时确认品种相符。DO一经签署，即视为客户已确认装车数量与品种；其后任何短少申请，须依官网《退换货政策》以封条号码核实。',
      en: 'Before signing the Delivery Order (DO), the customer must verify the exact quantity of seedlings loaded onto the vehicle and, where a breed is specified on the order, confirm that the breed matches. Signing the DO confirms the loaded quantity and breed; any later missing-quantity claim will be verified against seal numbers under the Return & Exchange Policy on the website.',
      ms: 'Sebelum menandatangani Nota Penghantaran (DO), pelanggan mesti menyemak kuantiti sebenar anak benih yang dimuat naik ke kenderaan dan, jika baka dinyatakan dalam pesanan, memastikan baka adalah sama seperti pesanan. Tandatangan DO mengesahkan kuantiti dan baka yang dimuat; sebarang tuntutan kekurangan kuantiti selepas itu akan disemak berdasarkan nombor seal di bawah Polisi Pemulangan & Pertukaran di laman web.',
    },
  },
  {
    title: { zh: '封条保留', en: 'Seal Retention', ms: 'Penyimpanan Seal' },
    body: {
      zh: '客户须保留每株油棕苗上完整的原装 MJM 封条，直至种植为止。日后如提出任何更换、数量短少或品质问题的申请，均以封条号码核对；凡封条缺失、破损或号码与送货单（DO）不符的油棕苗，概不受理。',
      en: 'The customer must keep the original MJM seal intact on every seedling until planting. Any later exchange, missing-quantity or quality request will be verified against the seal numbers; seedlings with missing or broken seals, or seal numbers that do not match the Delivery Order (DO), will not be accepted.',
      ms: 'Pelanggan mesti mengekalkan seal asal MJM yang utuh pada setiap anak benih sehingga ditanam. Sebarang permohonan pertukaran, kekurangan kuantiti atau isu kualiti selepas ini akan disemak berdasarkan nombor seal; anak benih tanpa seal, seal rosak, atau nombor seal yang tidak sepadan dengan Nota Penghantaran (DO) tidak akan diterima.',
    },
  },
  {
    title: { zh: '表格核对', en: 'Form Verification', ms: 'Semakan Borang' },
    body: {
      zh: '离开苗圃前，客户必须核对确认书（Borang Akuan / L3）上的资料与数量；如有任何误差，须立即前往现场办公室更正。',
      en: 'The Declaration Form (Borang Akuan / L3) must be checked before leaving the nursery. Any errors must be corrected at the site office immediately prior to departure.',
      ms: 'Borang Akuan (L3) mesti disemak sebelum keluar dari tapak semaian. Sebarang kesilapan perlu dibetulkan di pejabat tapak terlebih dahulu sebelum bertolak.',
    },
  },
  {
    title: { zh: '官网政策遵守', en: 'Website Policies', ms: 'Pematuhan Polisi Laman Web' },
    body: {
      zh: '客户确认已有机会查阅，并同意接受及遵守于本同意书签署当日在 MJM Nursery 官方网站公布的一切政策、条规及作业程序（包括但不限于预订、提货、退换货及电子发票政策）。官网政策如与本同意书有任何不一致之处，以官网政策为准。',
      en: 'The customer confirms having had the opportunity to read, and agrees to accept and comply with, all policies, terms and procedures published on MJM Nursery’s official website as at the date of signing this form (including but not limited to booking, collection, return/exchange and E-Invoice policies). If any website policy conflicts with this form, the website policy shall prevail.',
      ms: 'Pelanggan mengesahkan telah diberi peluang untuk membaca, dan bersetuju menerima serta mematuhi, semua polisi, terma dan prosedur yang diterbitkan di laman web rasmi MJM Nursery pada tarikh borang ini ditandatangani (termasuk tetapi tidak terhad kepada polisi tempahan, pengambilan, pemulangan/pertukaran dan E-Invois). Sekiranya terdapat percanggahan antara polisi laman web dengan borang ini, polisi laman web akan diguna pakai.',
    },
  },
  {
    title: { zh: '提货后的责任', en: 'After Collection', ms: 'Selepas Pengambilan' },
    body: {
      zh: '送货单（DO）签署、油棕苗离开苗圃后，装卸、运输、照料及种植均由客户自行负责。MJM Nursery 不保证油棕苗离开苗圃后的成活率、生长或产量；如有问题，只依官网《退换货政策》处理更换。',
      en: 'Once the Delivery Order (DO) is signed and the seedlings leave the nursery, loading, transport, care and planting are the customer’s own responsibility. MJM Nursery does not guarantee the survival, growth or yield of seedlings after they leave the nursery; any issue will only be handled as an exchange under the Return & Exchange Policy on the website.',
      ms: 'Selepas Nota Penghantaran (DO) ditandatangani dan anak benih meninggalkan tapak semaian, pemuatan, pengangkutan, penjagaan dan penanaman adalah tanggungjawab pelanggan sendiri. MJM Nursery tidak menjamin kadar hidup, pertumbuhan atau hasil anak benih selepas meninggalkan tapak semaian; sebarang isu hanya akan dikendalikan sebagai pertukaran di bawah Polisi Pemulangan & Pertukaran di laman web.',
    },
  },
  {
    title: { zh: '付款', en: 'Payment', ms: 'Bayaran' },
    body: {
      zh: '客户须在领苗前付清全部货款，并经 MJM Nursery 确认收款后，方可放苗。MJM Nursery 不提供赊账。',
      en: 'Full payment must be made and confirmed by MJM Nursery before any seedlings are released. MJM Nursery does not offer credit terms.',
      ms: 'Bayaran penuh mesti dibuat dan disahkan oleh MJM Nursery sebelum anak benih dilepaskan. MJM Nursery tidak menawarkan terma kredit.',
    },
  },
  {
    title: { zh: '封条与记录', en: 'Seals & Records', ms: 'Seal & Rekod' },
    body: {
      zh: '不可擅自拆除、转移或重复使用 MJM 封条；如发现此情况，MJM Nursery 将不受理相关申请，并可暂停该客户的购买。数量、品种及状态一律以 MJM Nursery 的照片、封条扫描及系统记录为准。',
      en: 'MJM seals must not be removed, transferred or reused. If this happens, MJM Nursery will not accept the related request and may suspend the customer’s purchases. Quantity, breed and condition are always based on MJM Nursery’s photos, seal scans and system records.',
      ms: 'Seal MJM tidak boleh ditanggalkan, dipindahkan atau digunakan semula. Jika berlaku, MJM Nursery tidak akan menerima permohonan berkaitan dan boleh menggantung pembelian pelanggan. Kuantiti, baka dan keadaan sentiasa berdasarkan gambar, imbasan seal dan rekod sistem MJM Nursery.',
    },
  },
  {
    title: { zh: '签署人与资料', en: 'Signatory & Information', ms: 'Penandatangan & Maklumat' },
    body: {
      zh: '签署人确认自己是买方本人，或已获买方授权代表签署及提货。客户同意 MJM Nursery 记录其资料、照片及录像，用于订单、提货及发票用途。',
      en: 'The signatory confirms that he/she is the buyer, or has been authorised by the buyer to sign and collect on the buyer’s behalf. The customer agrees that MJM Nursery may record their details, photos and video for order, collection and invoicing purposes.',
      ms: 'Penandatangan mengesahkan bahawa beliau adalah pembeli, atau telah diberi kuasa oleh pembeli untuk menandatangani dan mengambil anak benih bagi pihak pembeli. Pelanggan bersetuju MJM Nursery merekod maklumat, gambar dan rakaman video mereka bagi tujuan pesanan, pengambilan dan invois.',
    },
  },
  {
    title: { zh: '最终决定', en: 'Final Decision', ms: 'Keputusan Muktamad' },
    body: {
      zh: '如有任何疑问、争议或本同意书未列明的情况，一切以 MJM Nursery 管理层的决定为准。三种语言如有出入，以英文版本为准。',
      en: 'For any question, dispute or situation not covered by this form, the decision of MJM Nursery management is final. If the three languages differ, the English version applies.',
      ms: 'Bagi sebarang pertanyaan, pertikaian atau keadaan yang tidak dinyatakan dalam borang ini, keputusan pihak pengurusan MJM Nursery adalah muktamad. Sekiranya terdapat perbezaan antara ketiga-tiga bahasa, versi bahasa Inggeris akan diguna pakai.',
    },
  },
];

export const CONSENT_DECLARATION = {
  zh: '本人（买方本人或其授权代表）已在下方签署，确认本人已阅读、完全理解并同意上述全部11项条款（已逐项勾选）及 MJM Nursery 官方网站之相关政策。',
  en: 'By signing below, I (the buyer or the buyer’s authorised representative) confirm that I have read, understood and agree to all 11 terms above, which I have ticked one by one, as well as MJM Nursery’s official website policies.',
  ms: 'Dengan menandatangani di bawah, saya (pembeli atau wakil sah pembeli) mengesahkan bahawa saya telah membaca, memahami dan bersetuju dengan kesemua 11 terma di atas, yang telah saya tandakan satu persatu, serta polisi laman web rasmi MJM Nursery.',
};

/* Every character the PDF draws in the Chinese font: the subset of the
   embedded font is cut from this, so a term reworded here needs the font
   cut again (scripts/cut_consent_font.py), and the test says so. */
/* CLAUSE 6 CHANGED ON 29 DEC 2026. Until then it read that the form
   prevails over a website policy; from then the website policy prevails.
   A consent keeps the words its customer signed, so a record made before
   the change went live (the Admin Portal deploy, 11:14 MYT) prints the old
   clause 6. CONSENT_TERMS is always the current form. A record with no
   created_at reads as current. Change this file and its Sales Web copy
   together, word for word. */
export const CLAUSE6_WEBSITE_PREVAILS_FROM = '2026-12-29T11:14:31+08:00';
const CLAUSE6_FORM_PREVAILS = {
  zh: '客户确认已有机会查阅，并同意接受及遵守于本同意书签署当日在 MJM Nursery 官方网站公布的一切政策、条规及作业程序（包括但不限于预订、提货、退换货及电子发票政策）。官网政策如与本同意书有任何不一致之处，以本同意书为准。',
  en: 'The customer confirms having had the opportunity to read, and agrees to accept and comply with, all policies, terms and procedures published on MJM Nursery’s official website as at the date of signing this form (including but not limited to booking, collection, return/exchange and E-Invoice policies). If any website policy conflicts with this form, this form shall prevail.',
  ms: 'Pelanggan mengesahkan telah diberi peluang untuk membaca, dan bersetuju menerima serta mematuhi, semua polisi, terma dan prosedur yang diterbitkan di laman web rasmi MJM Nursery pada tarikh borang ini ditandatangani (termasuk tetapi tidak terhad kepada polisi tempahan, pengambilan, pemulangan/pertukaran dan E-Invois). Sekiranya terdapat percanggahan antara polisi laman web dengan borang ini, borang ini akan diguna pakai.',
};
/* CLAUSES 3 AND 8 CHANGED ON 29 DEC 2026 too (breed checked only where the
   order names one, age no longer checked; full payment before release, no
   credit terms). Same rule as clause 6: a consent signed before the change
   went live prints the clauses it was signed under. Each change names the
   CURRENT English title it replaces. */
export const CLAUSE3_8_CHANGED_FROM = '2026-12-29T16:15:00+08:00';
const CLAUSE3_OLD = {
  title: { zh: '装车数量、品种与苗龄核查', en: 'Loading, Breed & Age Verification', ms: 'Semakan Muatan, Baka & Umur' },
    body: {
      zh: '在签署送货单（DO）前，客户必须核实已装上运输车辆的油棕苗实际数量，并确认其品种（Breed）与苗龄符合订单。DO一经签署，即视为客户已确认装车数量、品种与苗龄；其后任何短少申请，须依官网《退换货政策》以封条号码核实。',
      en: 'Before signing the Delivery Order (DO), the customer must verify the exact quantity of seedlings loaded onto the vehicle and confirm that the breed and age match the order. Signing the DO confirms the loaded quantity, breed and age; any later missing-quantity claim will be verified against seal numbers under the Return & Exchange Policy on the website.',
      ms: 'Sebelum menandatangani Nota Penghantaran (DO), pelanggan mesti menyemak kuantiti sebenar anak benih yang dimuat naik ke kenderaan dan memastikan baka serta umur anak benih sama seperti pesanan. Tandatangan DO mengesahkan kuantiti, baka dan umur yang dimuat; sebarang tuntutan kekurangan kuantiti selepas itu akan disemak berdasarkan nombor seal di bawah Polisi Pemulangan & Pertukaran di laman web.',
    },
};
const CLAUSE8_OLD = {
  title: { zh: '付款', en: 'Payment', ms: 'Bayaran' },
    body: {
      zh: '客户须依约定期限付清货款。未付清之前，油棕苗仍属 MJM Nursery；如有拖欠，MJM Nursery 有权暂停后续提货及取回未付款的油棕苗。',
      en: 'The customer must pay in full within the agreed terms. Until full payment is made, the seedlings remain the property of MJM Nursery; if payment is overdue, MJM Nursery may stop further collections and take back unpaid seedlings.',
      ms: 'Pelanggan mesti membuat bayaran penuh mengikut tempoh yang dipersetujui. Selagi bayaran penuh belum dibuat, anak benih kekal milik MJM Nursery; sekiranya bayaran tertunggak, MJM Nursery berhak menghentikan pengambilan seterusnya dan mengambil semula anak benih yang belum dibayar.',
    },
};
/* Clause 9 no longer names video (CCTV), from 2026-12-31T09:00:00+08:00. A consent signed
   before then prints the clause it signed. */
export const CLAUSE9_NO_CCTV_FROM = '2026-12-31T09:00:00+08:00';
const CLAUSE9_CCTV_SENTENCE = {
  zh: ['数量、品种及状态一律以 MJM Nursery 的照片、封条扫描及系统记录为准。', '数量、品种及状态一律以 MJM Nursery 的照片、录像（CCTV）、封条扫描及系统记录为准。'],
  en: ['Quantity, breed and condition are always based on MJM Nursery’s photos, seal scans and system records.', 'Quantity, breed and condition are always based on MJM Nursery’s photos, video (CCTV), seal scans and system records.'],
  ms: ['Kuantiti, baka dan keadaan sentiasa berdasarkan gambar, imbasan seal dan rekod sistem MJM Nursery.', 'Kuantiti, baka dan keadaan sentiasa berdasarkan gambar, rakaman video (CCTV), imbasan seal dan rekod sistem MJM Nursery.'],
};
const clause9WithCctv = (t) => ({ ...t, body: Object.fromEntries(Object.entries(t.body).map(([l, v]) => [l, v.replace(CLAUSE9_CCTV_SENTENCE[l][0], CLAUSE9_CCTV_SENTENCE[l][1])])) });
const TERM_CHANGES = [
  { from: CLAUSE6_WEBSITE_PREVAILS_FROM, title: 'Website Policies', was: (t) => ({ ...t, body: CLAUSE6_FORM_PREVAILS }) },
  { from: CLAUSE3_8_CHANGED_FROM, title: 'Loading & Breed Verification', was: () => CLAUSE3_OLD },
  { from: CLAUSE3_8_CHANGED_FROM, title: 'Payment', was: () => CLAUSE8_OLD },
  { from: CLAUSE9_NO_CCTV_FROM, title: 'Seals & Records', was: clause9WithCctv },
];
export function consentTermsFor(rec = {}) {
  const at = rec && rec.created_at ? new Date(rec.created_at).getTime() : NaN;
  if (!(at === at)) return CONSENT_TERMS;
  const due = TERM_CHANGES.filter((c) => at < new Date(c.from).getTime());
  if (!due.length) return CONSENT_TERMS;
  return CONSENT_TERMS.map((t) => {
    const c = due.find((d) => d.title === t.title.en);
    return c ? c.was(t) : t;
  });
}

export function consentChineseText() {
  const parts = [CONSENT_HEAD.title.zh, CONSENT_HEAD.terms.zh, CONSENT_HEAD.agree.zh, CONSENT_HEAD.declaration.zh, CONSENT_DECLARATION.zh, '【】'];
  CONSENT_TERMS.forEach((t) => { parts.push(t.title.zh, t.body.zh); });
  /* the clauses a consent signed earlier still prints */
  [CLAUSE3_OLD, CLAUSE8_OLD].forEach((t) => { parts.push(t.title.zh, t.body.zh); });
  parts.push(CLAUSE6_FORM_PREVAILS.zh, CLAUSE9_CCTV_SENTENCE.zh[1]);
  return parts.join('');
}
