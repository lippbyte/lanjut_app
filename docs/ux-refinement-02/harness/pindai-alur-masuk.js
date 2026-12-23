// Pemindai independen untuk tiga tes baseline `alur-masuk-v2` (UX Refinement 02).
// Ketiga tes itu memakai assert.fail pada pelanggar PERTAMA, jadi pelanggar baru bisa bersembunyi di belakangnya.
// Skrip ini menjalankan aturan yang sama persis (AST yang sama, regex yang sama) tetapi mengumpulkan SEMUA pelanggar,
// lalu mencetak ringkasan per berkas supaya bisa dibandingkan dengan angka 05B:
//   tes 3 (ortu/persetujuan)   : TampilanAkunV2.tsx
//   tes 4 (teks tertulis)      : ProfilEksplorasiV2.tsx 2, TampilanAkunV2.tsx 24
//   tes 5 (warna/jarak tertulis): LatarLangit.tsx 420 dan 520, PilihModeTampilanV2.tsx 1,
//                                  ProfilEksplorasiV2.tsx 120 dan 105, TampilanAkunV2.tsx 96 dan 112
// Hanya membaca berkas; tidak menulis apa pun ke repo.
const fs = require('node:fs');
const path = require('node:path');
const AKAR_APP = process.argv[2];
const baca = (...p) => fs.readFileSync(path.join(AKAR_APP, ...p), 'utf8').replace(/\r\n/g, '\n');
const ts = require(require.resolve('typescript', { paths: [AKAR_APP] }));

function berkasDi(dir) {
  const hasil = [];
  const jalan = (d) => {
    for (const e of fs.readdirSync(path.join(AKAR_APP, d), { withFileTypes: true })) {
      const rel = `${d}/${e.name}`;
      if (e.isDirectory()) jalan(rel);
      else if (/\.tsx?$/.test(e.name)) hasil.push(rel);
    }
  };
  jalan(dir);
  return hasil.sort();
}
const LAYAR_V2 = berkasDi('components/screens/v2');
const KODE_V2 = [...LAYAR_V2, 'lib/alurMasukV2.ts', 'lib/tandaArah.ts', 'hooks/useArahV2.ts'];
const ast = (rel) => ts.createSourceFile(rel, baca(rel), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
function jelajah(n, fn) {
  fn(n);
  ts.forEachChild(n, (c) => jelajah(c, fn));
}

const hasil = { tes3: [], tes4: [], tes5: [] };

// Tes 3
for (const f of KODE_V2) {
  const s = baca(f);
  const re = /\/persetujuan|ortu|bolehPakaiAi/gi;
  let m;
  while ((m = re.exec(s))) hasil.tes3.push({ f, p: m[0] });
}

// Tes 4 dan 5
const KUNCI = /^(padding|margin)\w*$|^(gap|width|height|minWidth|minHeight|borderRadius|border\w*Width|fontSize|lineHeight)$/;
for (const f of LAYAR_V2) {
  jelajah(ast(f), (n) => {
    if (ts.isJsxText(n) && /[A-Za-z]/.test(n.text)) hasil.tes4.push({ f, p: `JSX "${n.text.trim().slice(0, 50)}"` });
    if (ts.isJsxAttribute(n) && /^(label|judul|ringkasan|keterangan|teks|pesan|galat|petunjuk|belumTahu)$/.test(n.name.getText()) && n.initializer && ts.isStringLiteral(n.initializer)) {
      hasil.tes4.push({ f, p: `${n.name.getText()}="${n.initializer.text.slice(0, 50)}"` });
    }
    if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\()/i.test(n.text)) hasil.tes5.push({ f, p: `warna "${n.text}"` });
    if (ts.isPropertyAssignment(n) && KUNCI.test(n.name.getText()) && ts.isNumericLiteral(n.initializer) && n.initializer.text !== '0') {
      hasil.tes5.push({ f, p: `${n.name.getText()}: ${n.initializer.text}` });
    }
  });
}

for (const [nama, daftar] of Object.entries(hasil)) {
  console.log(`\n== ${nama}: ${daftar.length} pelanggar`);
  const per = {};
  for (const d of daftar) (per[d.f] ??= []).push(d.p);
  for (const [f, ps] of Object.entries(per)) {
    console.log(`  ${f} (${ps.length})`);
    if (true) console.log(`     ${ps.join(' | ')}`);
  }
}
console.log(`\nberkas v2 dipindai: ${LAYAR_V2.length}`);
