/* Reklam (AdMob) katmanı
   1) Alt banner: ekranın en altında durur; yüksekliği --reklam değişkenine yazılır, düğmeler o kadar yukarı kayar.
   2) Bölüm arası tam ekran reklam: ilk 6 bölümde hiç çıkmaz; sonra en az 4 bölümde bir ve en az 2,5 dakika arayla.
   3) Ödüllü video: yalnızca oyuncu isterse açılır (birimi olan oyunlarda).
   Avrupa, Birleşik Krallık ve İsviçre'de reklamdan önce Google'ın izin penceresi (UMP) gösterilir.
   Tarayıcıda ya da reklam yüklenemezse oyun reklamsız devam eder. */
(function () {
  "use strict";
  const KIMLIK = { banner: "ca-app-pub-5951496006096955/4618665457", gecis: "ca-app-pub-5951496006096955/1365816155", odullu: "" };
  const ILK_BOLUM = 6, BOLUM_ARASI = 4, SURE_MS = 150000;
  const AdMob = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
  let hazir = false, gecisYuklu = false, odulYuklu = false, sonTam = Date.now(), gecen = 0, acik = false, gecisBekle = 60000, odulBekle = 30000;

  window.reklamGecis = (devam) => devam();
  window.reklamOdul = (ver, iptal) => iptal && iptal();
  window.odulluHazir = () => odulYuklu;
  window.gizlilikSecenegi = { gerekli: false, ac() {} };
  if (!AdMob) return;

  function yukseklikAyarla(px) { document.documentElement.style.setProperty("--reklam", (px || 0) + "px"); window.dispatchEvent(new Event("resize")); }
  async function gecisHazirla() {
    if (!hazir || gecisYuklu || !KIMLIK.gecis) return;
    try { await AdMob.prepareInterstitial({ adId: KIMLIK.gecis, isTesting: false }); gecisYuklu = true; gecisBekle = 60000; }
    catch (e) { setTimeout(gecisHazirla, gecisBekle); gecisBekle = Math.min(gecisBekle * 2, 600000); }
  }
  async function odulHazirla() {
    if (!hazir || odulYuklu || !KIMLIK.odullu) return;
    try { await AdMob.prepareRewardVideoAd({ adId: KIMLIK.odullu, isTesting: false }); odulYuklu = true; odulBekle = 30000; }
    catch (e) { setTimeout(odulHazirla, odulBekle); odulBekle = Math.min(odulBekle * 2, 600000); }
  }
  // Bir reklam ekranını açar; kapanınca ya da açılamazsa "son" yalnızca bir kez çalışır
  function goster(olaylar, ac, son) {
    let bitti = false; const d = []; acik = true;
    const bitir = () => {
      if (bitti) return; bitti = true; acik = false; sonTam = Date.now(); gecen = 0;
      d.forEach((p) => Promise.resolve(p).then((h) => h && h.remove && h.remove()).catch(() => {}));
      son();
    };
    for (const [ad, f] of olaylar) d.push(AdMob.addListener(ad, () => { if (f) f(); else bitir(); }));
    try { const s = ac(); s && s.catch && s.catch(bitir); } catch (e) { bitir(); }
  }

  window.reklamGecis = function (devam) {
    const bolum = typeof kayit !== "undefined" && kayit.seviye ? kayit.seviye : 1;   // geçilen değil, sıradaki bölüm
    gecen++;
    if (acik || !hazir || !gecisYuklu || bolum - 1 <= ILK_BOLUM || gecen < BOLUM_ARASI || Date.now() - sonTam < SURE_MS) { devam(); return; }
    gecisYuklu = false;
    goster([["interstitialAdDismissed"], ["interstitialAdFailedToShow"]], () => AdMob.showInterstitial(), () => { devam(); gecisHazirla(); });
  };
  window.reklamOdul = function (ver, iptal) {
    if (!odulYuklu || acik) { iptal && iptal(); return; }
    let kazandi = false; odulYuklu = false;
    goster([["onRewardedVideoAdReward", () => { kazandi = true; }], ["onRewardedVideoAdDismissed"], ["onRewardedVideoAdFailedToShow"]],
      () => AdMob.showRewardVideoAd(),
      () => { setTimeout(() => { if (kazandi) ver(); else iptal && iptal(); }, 60); odulHazirla(); });
  };

  async function izinAl() {
    try {
      let b = await AdMob.requestConsentInfo();
      if (b.status === "REQUIRED" && b.isConsentFormAvailable) b = await AdMob.showConsentForm();
      if (b.privacyOptionsRequirementStatus === "REQUIRED") window.gizlilikSecenegi = { gerekli: true, ac: () => AdMob.showPrivacyOptionsForm().catch(() => {}) };
      return b.canRequestAds !== false;
    } catch (e) { return true; } // bağlantı yoksa Google zaten reklam göndermez
  }
  async function baslat() {
    if (!(await izinAl())) return;
    try {
      // Kumar, alkol, yetişkin içerikli reklamlar gelmesin diye üst sınır: "ebeveyn gözetimi"
      await AdMob.initialize({ initializeForTesting: false, maxAdContentRating: "ParentalGuidance" }); hazir = true;
      AdMob.addListener("bannerAdSizeChanged", (b) => yukseklikAyarla(b && b.height));
      AdMob.addListener("bannerAdFailedToLoad", () => yukseklikAyarla(0));
      AdMob.showBanner({ adId: KIMLIK.banner, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0, isTesting: false }).catch(() => yukseklikAyarla(0));
      gecisHazirla(); odulHazirla();
    } catch (e) { yukseklikAyarla(0); }
  }
  if (document.readyState === "complete") baslat(); else window.addEventListener("load", baslat);
})();
