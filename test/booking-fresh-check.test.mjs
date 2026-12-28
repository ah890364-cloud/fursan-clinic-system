import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

/* الغلطة اللي وقعت في الإنتاج: استدعاء getDoc/doc على نسخة Firestore نفسها
   (m0.fs.getDoc(m0.fs.doc(m0.db, ...))) — نسخة Firestore مفيهاش الدوال دي ولا db،
   فكل حجز كان بيرجع «مش قادرين نتأكد من الميعاد دلوقتي». */
test('فحص الأوقات المشغولة بيستخدم دوال الموديول مش نسخة Firestore', () => {
  assert.equal(/\.fs\.getDoc\s*\(/.test(src), false, 'getDoc اتنادى على نسخة Firestore');
  assert.equal(/\.fs\.doc\s*\(/.test(src), false, 'doc اتنادى على نسخة Firestore');
  assert.equal(/m0\.db/.test(src), false, 'm0.db مش موجود في كائن bookingAuth');
});

test('سطر فحص الأوقات المشغولة مكتوب بالشكل الصح', () => {
  assert.match(src, /m0\.fMod\.getDoc\(m0\.fMod\.doc\(m0\.fs,\s*'publicMenu',\s*BK\.code\)\)/);
});

test('bookingAuth بيرجّع fs (نسخة) و fMod (الموديول)', () => {
  const m = src.match(/bkMods\s*=\s*\{([^}]*)\}/);
  assert.ok(m, 'bkMods مش موجود');
  assert.match(m[1], /fs:\s*fMod\.getFirestore\(app\)/);
  assert.match(m[1], /fMod:\s*fMod/);
});
