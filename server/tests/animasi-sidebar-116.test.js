// LANJUT_116: Animasi lebar sidebar desktop & tablet (256 <-> 88 px, 200 ms, kurva standar).
// Memverifikasi parameter token durasi/kurva, perilaku "Kurangi gerakan", serta kontrak komponen
// SidebarV2 dan AppShellV2 tanpa menyentuh palet maupun breakpoint.

const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { muatModulApp } = require('./muat-ts-app');

const AKAR_APP = path.join(__dirname, '..', '..');
const baca = (...p) => fs.readFileSync(path.join(AKAR_APP, ...p), 'utf8').replace(/\r\n/g, '\n');

const responsif = muatModulApp('lib/responsifV2');
const tema = muatModulApp('theme/v2/index');

describe('LANJUT_116 — Parameter animasi lebar sidebar dari token v2', () => {
  test('Memakai durasi standar 200 ms dan kurva [0.2, 0, 0, 1] saat gerakan diizinkan', () => {
    const penuh = responsif.konfigurasiAnimasiSidebarV2(false, false);
    assert.equal(penuh.lebarTarget, 256);
    assert.equal(penuh.durasiMs, tema.gerak.durasi.standar);
    assert.equal(penuh.durasiMs, 200);
    assert.deepEqual([...penuh.kurva], [...tema.gerak.kurva.standar]);
    assert.equal(penuh.beranimasi, true);

    const ringkas = responsif.konfigurasiAnimasiSidebarV2(true, false);
    assert.equal(ringkas.lebarTarget, 88);
    assert.equal(ringkas.durasiMs, tema.gerak.durasi.standar);
    assert.deepEqual([...ringkas.kurva], [...tema.gerak.kurva.standar]);
    assert.equal(ringkas.beranimasi, true);

    assert.equal(responsif.konfigurasiAnimasiSidebarV2(true, false, 12).lebarTarget, 100);
    assert.equal(responsif.konfigurasiAnimasiSidebarV2(true, false, -5).lebarTarget, 88);
    assert.equal(responsif.konfigurasiAnimasiSidebarV2(true, false, NaN).lebarTarget, 88);
  });

  test('Mematikan animasi (durasiMs = 0) saat "Kurangi gerakan" aktif', () => {
    const ringkas = responsif.konfigurasiAnimasiSidebarV2(true, true);
    assert.equal(ringkas.lebarTarget, 88);
    assert.equal(ringkas.durasiMs, 0);
    assert.equal(ringkas.beranimasi, false);

    const penuh = responsif.konfigurasiAnimasiSidebarV2(false, true);
    assert.equal(penuh.lebarTarget, 256);
    assert.equal(penuh.durasiMs, 0);
    assert.equal(penuh.beranimasi, false);
  });

  test('Token gerak & breakpoint tidak berubah', () => {
    assert.equal(tema.gerak.durasi.standar, 200);
    assert.deepEqual([...tema.gerak.kurva.standar], [0.2, 0, 0, 1]);
    assert.deepEqual({ ...responsif.BREAKPOINT_V2 }, { tablet: 768, desktop: 1024, lebar: 1280 });
    assert.deepEqual({ ...responsif.LEBAR_SIDEBAR_V2 }, { penuh: 256, ringkas: 88 });
  });
});

describe('LANJUT_116 — Kontrak komponen SidebarV2 & AppShellV2', () => {
  test('SidebarV2 menganimasikan width saja, memakai useNativeDriver: false, hormati Kurangi gerakan, & jaga kelinci', () => {
    const sidebar = baca('components/screens/v2/SidebarV2.tsx');
    assert.match(sidebar, /konfigurasiAnimasiSidebarV2/);
    assert.match(sidebar, /useKurangiGerak/);
    assert.match(sidebar, /Animated\.timing\(lebarAnim,/);
    assert.match(sidebar, /Easing\.bezier\(x1,\s*y1,\s*x2,\s*y2\)/);
    assert.match(sidebar, /useNativeDriver:\s*false/);
    assert.match(sidebar, /lebarAnim\.setValue\(/);
    assert.match(sidebar, /<Animated\.View style=\{StyleSheet\.flatten\(\[s\.wadahAnimasi,\s*\{ width: lebarAnim \}\]\)\}>/);
    assert.match(sidebar, /overflow:\s*'hidden'/);
    assert.match(sidebar, /<Nav/);
    assert.match(sidebar, /assets\/mascot-blue\.png/);
  });

  test('AppShellV2 meneruskan kurangiGerak ke SidebarV2', () => {
    const shell = baca('components/screens/v2/AppShellV2.tsx');
    assert.match(shell, /<SidebarV2[\s\S]*kurangiGerak=\{kurangiGerak\}/);
  });
});
