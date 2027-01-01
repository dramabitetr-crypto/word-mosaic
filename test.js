// Gerçek Android'de (öykünücü) deneme: açılış, dokunma, Google'ın test reklamları (öykünücü kendiliğinden test cihazıdır)
const { _android: android } = require('playwright'); const fs = require('fs'), { execSync } = require('child_process');
const OYUN = process.env.OYUN, PKG = process.env.PAKET, C = 'cikti'; fs.mkdirSync(C, { recursive: true });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms)), sh = (k) => { try { return execSync('adb ' + k, { maxBuffer: 6e7 }).toString(); } catch (e) { return 'HATA ' + e.message.slice(0, 300); } };
let n = 0; const rapor = []; const yaz = (...a) => { const s = a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '); console.log(s); rapor.push(s); fs.writeFileSync(C + '/rapor.txt', rapor.join('\n')); };
const cek = async (ad) => { execSync(`adb exec-out screencap -p > ${C}/${String(++n).padStart(2, '0')}_${ad}.png`); };
const ustte = () => sh('shell dumpsys activity activities | grep -m1 -E "topResumedActivity|mResumedActivity"').trim().slice(0, 170);
const kapat = async (ad) => {
  for (let i = 0; i < 16; i++) {
    const ust = ustte(); if (!/AdActivity|\.ads\./i.test(ust)) return yaz(ad, 'kapandı', i);
    sh('shell uiautomator dump /sdcard/u.xml'); const x = sh('shell cat /sdcard/u.xml'); const ds = [...x.matchAll(/<node[^>]*?>/g)].map((m) => m[0]);
    const h = ds.find((d) => /(text|content-desc)="(Close|close|Interstitial close button|Skip|X|✕|×|Continue|Close ad|Dismiss)[^"]*"|resource-id="[^"]*(close|dismiss)[^"]*"/i.test(d) && /bounds=/.test(d));
    if (h) { const [, a, b, c, d] = h.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/).map(Number); yaz(ad, 'dokun', (a + c) / 2, (b + d) / 2); sh(`shell input tap ${(a + c) / 2} ${(b + d) / 2}`); } else if (i > 8) sh('shell input keyevent 4');
    await bekle(5000);
  }
  yaz(ad, 'KAPANMADI');
};
(async () => {
  const [d] = await android.devices(); yaz('cihaz', d.model(), sh('shell getprop ro.build.version.release').trim(), sh('shell wm size').trim());
  yaz('sürüm', (sh(`shell dumpsys package ${PKG}`).match(/versionName=[^\n]*/) || [])[0], 'izinler', (sh(`shell dumpsys package ${PKG}`).match(/(android\.permission\.(VIBRATE|INTERNET)|com\.google\.android\.gms\.permission\.AD_ID)(?=[:\s])/g) || []).filter((x, i, a) => a.indexOf(x) === i));
  sh('logcat -G 8M'); sh('logcat -c'); require('child_process').spawn('sh', ['-c', `adb logcat -b events -v time | grep --line-buffered -E 'am_kill|am_proc_died|am_crash|am_anr' > ${C}/olaylar.txt`], { detached: true, stdio: 'ignore' }).unref(); const t0 = Date.now(); yaz(sh(`shell am start -W -n ${PKG}/.MainActivity`).replace(/\n/g, ' ')); await bekle(9000); await cek('acilis');
  let s; for (let i = 0; i < 12 && !s; i++) { for (const x of d.webViews()) { if (x.pkg() !== PKG) continue; try { const p0 = await x.page(); for (const p of p0.context().pages()) if (/^https?:\/\/localhost/.test(p.url())) s = p; } catch (e) {} } if (!s) await bekle(2500); } if (!s) { yaz('SAYFA YOK', ustte()); fs.writeFileSync(C + '/logcat_ilk.txt', sh('logcat -d')); sh(`shell am start -n ${PKG}/.MainActivity`); await bekle(9000); for (const x of d.webViews()) { if (x.pkg() !== PKG) continue; try { const p0 = await x.page(); for (const q of p0.context().pages()) if (/^https?:\/\/localhost/.test(q.url())) s = q; } catch (e) {} } } if (!s) throw new Error('uygulama sayfası bulunamadı');
  s.on('pageerror', (e) => yaz('SAYFA HATASI', e.message)); s.on('console', (m) => m.type() === 'error' && yaz('KONSOL', m.text().slice(0, 300)));
  const E = (f, a) => s.evaluate(f, a);
  sh('shell uiautomator dump /sdcard/u.xml'); const wb = (sh('shell cat /sdcard/u.xml').match(/class="android.webkit.WebView"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/) || [0, 0, 0, 0, 0]).slice(1).map(Number), webUst = wb[1]; yaz('web alanı', wb, 'ekran', await E(() => [innerWidth, innerHeight, devicePixelRatio, kayit.dil, navigator.userAgent.match(/Chrome\/[\d.]+/)[0]]));
  const dokun = async (q) => { const k = await E((q) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.x + r.width / 2, r.y + r.height / 2, devicePixelRatio] : null; }, q); if (!k) return yaz('YOK', q); sh(`shell input tap ${Math.round(k[0] * k[2])} ${Math.round(k[1] * k[2] + webUst)}`); await bekle(1300); };
  const reklamH = () => E(() => getComputedStyle(document.documentElement).getPropertyValue('--reklam').trim());
  const ustuste = (q) => E((q) => { const b = innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--reklam')) || 0); return [...document.querySelectorAll(q)].filter((e) => e.offsetParent !== null || getComputedStyle(e).position === 'fixed').filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.bottom > b + 1; }).map((e) => e.id || e.className); }, q);
  for (let i = 0; i < 15 && !(parseFloat(await reklamH()) > 0); i++) await bekle(2000);
  await cek('ana_reklamli'); yaz('banner yüksekliği', await reklamH(), 'reklamın altında kalan düğme', await ustuste('#ana .btn'), 'ödüllü hazır', await E(() => odulluHazir()));
  // ayarlar ve diğer uygulamalar
  await dokun('#ayarBtn'); await cek('ayarlar'); yaz('ayarlarda reklamın altında kalan', await ustuste('#ayarOrtu .btn'));
  await dokun('#digerBtn'); await cek('diger'); yaz('diğerlerinde reklamın altında kalan', await ustuste('#digerOrtu .btn'));
  await dokun('#digerListe a'); await bekle(5000); yaz('bağlantı açılınca', ustte()); await cek('baglanti'); sh(`shell am start -n ${PKG}/.MainActivity`); await bekle(2500);
  sh('shell input keyevent 4'); await bekle(3000); yaz('geri 1: açık pencere', await E(() => [...document.querySelectorAll('.ortu.acik')].map((x) => x.id))); sh('shell input keyevent 4'); await bekle(3000); yaz('geri 2: açık pencere', await E(() => [...document.querySelectorAll('.ortu.acik')].map((x) => x.id)));
  yaz('titreşim', await E(() => navigator.vibrate(60))); await bekle(500); yaz('titreşim kaydı', (sh('shell dumpsys vibrator_manager').split('\n').filter((l) => l.includes(PKG)).slice(0, 2)).map((x) => x.trim().slice(0, 200)));
  // koleksiyon / raf / albüm
  const KB = { 'koi-escape': ['#koleksiyonBtn', '#koleksiyonGeri'], 'spice-bazaar': ['#rafBtn', '#rafGeri'], 'word-mosaic': ['#albumBtn', '#albumGeri'] }[OYUN]; await dokun(KB[0]); await bekle(1500); await cek('koleksiyon'); await dokun(KB[1]);
  // oyun
  await dokun('#oynaBtn'); await bekle(1500); await cek('bolum1'); yaz('oyunda reklamın altında kalan', await ustuste('#altbar .aracbtn'));
  for (const b of [10, 24, 45]) { await E((b) => { kayit.seviye = b; bolumBaslat(b); }, b); await bekle(1800); await cek('bolum' + b); yaz('bölüm', b, 'reklamın altında kalan', await ustuste('#altbar .aracbtn')); }
  // ödüllü video
  if (OYUN !== 'word-mosaic') {
    for (let i = 0; i < 20 && !(await E(() => odulluHazir())); i++) await bekle(3000); yaz('ödüllü hazır', await E(() => odulluHazir()));
    if (OYUN === 'koi-escape') { await E(() => { kayit.altin = 0; canlar = 0; bitti = true; kaybet(); }); await bekle(900); await cek('kaybet'); await dokun('#devamBtn'); }
    else { await E(() => { kayit.altin = 0; hudGuncelle(); window.__kav = durumKav(); function durumKav() { return __sb.durum().kav.length; } }); await bekle(500); await cek('kavanoz_once'); await dokun('#kavanozBtn'); }
    await bekle(6000); yaz('ödüllü açıldı', ustte()); await cek('odullu'); await bekle(33000); await cek('odullu_son'); await kapat('ödüllü'); await bekle(2000); await cek('odul_sonrasi');
    yaz('ödül verildi', await E((o) => o === 'koi-escape' ? [canlar, oyunda, document.querySelectorAll('.ortu.acik').length] : [window.__kav, __sb.durum().kav.length], OYUN));
  }
  // tam ekran: ilk 6 bölümde çıkmamalı, sonra 4 bölümde bir
  yaz('erken bölümde', await E(() => { const g = Date.now; window.__g = g; Date.now = () => g() + 400000; window.__gecti = 0; kayit.seviye = 5; for (let i = 0; i < 6; i++) reklamGecis(() => __gecti++); return __gecti; })); await bekle(2500); yaz('üstte', ustte());
  await E(() => { kayit.seviye = 20; window.__gecti = 0; reklamGecis(() => __gecti++); }); await bekle(6000); yaz('tam ekran açıldı', ustte(), 'devam', await E(() => __gecti).catch((e) => 'okunamadı')); await cek('tam_ekran'); await bekle(6000); await kapat('tam ekran'); await bekle(1500); yaz('devam sayısı', await E(() => __gecti)); await cek('tam_ekran_sonrasi');
  await E(() => { kayit.seviye = 24; bolumBaslat(24); }); await bekle(1200); await E(() => { kazan(); }); await bekle(2200); await cek('kazandi'); await dokun('#sonrakiBtn'); await bekle(1500); await cek('sonraki_bolum'); yaz('sonraki', await E(() => [kayit.seviye, document.querySelectorAll('.ortu.acik').length]));
  // arka plan, dönüş, geri tuşu, yeniden açılışta kayıt
  sh(`shell am start -n ${PKG}/.MainActivity`); await bekle(1500); sh('shell input keyevent 3'); await bekle(2500); sh(`shell am start -n ${PKG}/.MainActivity`); await bekle(2500); await cek('geri_donus');
  sh('shell input keyevent 4'); await bekle(900); yaz('geri tuşu: ana ekran', await E(() => document.querySelector('#ana').classList.contains('acik')));
  const l = sh('logcat -d'); fs.writeFileSync(C + '/logcat.txt', l); yaz('çökme', (l.match(/FATAL EXCEPTION[\s\S]{0,400}?Process: [^\n]*/g) || []).map((x) => x.split('Process: ').pop().slice(0, 80)).join(' ; ') || 0, (l.match(/ANR in[^\n]*/g) || []).map((x) => x.slice(0, 140)).join(' ; ') || 0); yaz('konsol', (l.match(/Capacitor\/Console[^\n]*(?:Error|error)[^\n]*/g) || []).slice(0, 12)); yaz('reklam hatası', (l.match(/[^\n]*(?:Ad failed to load|onAdFailedToLoad|INVALID_REQUEST|No fill)[^\n]*/g) || []).slice(0, 6).map((x) => x.slice(0, 220))); yaz('süre', Date.now() - t0);
  await d.close(); process.exit(0);
})().catch(async (e) => { yaz('TEST HATASI', e.stack.slice(0, 800)); try { await cek('hata'); fs.writeFileSync(C + '/logcat.txt', sh('logcat -d')); } catch (x) {} process.exit(1); });
