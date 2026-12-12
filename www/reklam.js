/* Reklam (AdMob) katmanı
   - REKLAM_ACIK = false iken hiç reklam gösterilmez (kapalı test dönemi kuralı).
   - Yayına geçince: REKLAM_ACIK = true yapılır ve AdMob'dan alınan birim kimlikleri yazılır.
   Oyun bu iki fonksiyonu kullanır:
     reklamGecis(devam)            -> bölüm arası tam ekran reklam (seyrek), sonra devam()
     reklamOdul(odulVer, iptal)    -> oyuncunun kendi isteğiyle izlediği ödüllü video
     odulluHazir()                 -> ödüllü video gösterilebilir mi
   Tarayıcıda ya da reklam yüklenemezse oyun reklamsız devam eder. */
(function () {
  const REKLAM_ACIK = false;
  const BANNER_ID = "";
  const GECIS_ID = "";
  const ODUL_ID = "";
  const GECIS_ARALIK_BOLUM = 4;      // en az 4 bölümde bir
  const GECIS_ARALIK_MS = 150000;    // ve en az 2,5 dakika arayla
  const GECIS_ILK_BOLUM = 6;         // ilk 6 bölümde hiç tam ekran reklam yok

  const AdMob = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
  let hazir = false, gecisYuklu = false, odulYuklu = false, sonGecis = Date.now(), gecenBolum = 0, toplamBolum = 0;

  window.reklamGecis = function (devam) { devam(); };
  window.reklamOdul = function (odulVer, iptal) { iptal && iptal(); };
  window.odulluHazir = function () { return false; };
  if (!REKLAM_ACIK || !AdMob) return;

  function yukseklikAyarla(px) {
    const kok = document.documentElement;
    kok.style.setProperty("--reklam", (px || 0) + "px");
    window.dispatchEvent(new Event("resize"));
  }
  async function gecisHazirla() {
    if (!GECIS_ID) return;
    try { await AdMob.prepareInterstitial({ adId: GECIS_ID }); gecisYuklu = true; } catch (e) { gecisYuklu = false; }
  }
  async function odulHazirla() {
    if (!ODUL_ID) return;
    try { await AdMob.prepareRewardVideoAd({ adId: ODUL_ID }); odulYuklu = true; } catch (e) { odulYuklu = false; }
  }
  function dinle(olaylar, fn) {
    const l = olaylar.map((o) => AdMob.addListener(o, fn));
    return () => Promise.all(l).then((x) => x.forEach((d) => d && d.remove && d.remove()));
  }

  window.odulluHazir = function () { return hazir && odulYuklu; };

  window.reklamGecis = function (devam) {
    gecenBolum++; toplamBolum++;
    const zamani = hazir && gecisYuklu && toplamBolum >= GECIS_ILK_BOLUM &&
      gecenBolum >= GECIS_ARALIK_BOLUM && Date.now() - sonGecis >= GECIS_ARALIK_MS;
    if (!zamani) { devam(); return; }
    let bitti = false, temizle = () => {};
    const bitir = () => {
      if (bitti) return; bitti = true; temizle();
      gecenBolum = 0; sonGecis = Date.now(); gecisYuklu = false;
      devam(); gecisHazirla();
    };
    temizle = dinle(["interstitialAdDismissed", "interstitialAdFailedToShow"], bitir);
    AdMob.showInterstitial().catch(bitir);
  };

  window.reklamOdul = function (odulVer, iptal) {
    if (!window.odulluHazir()) { iptal && iptal(); return; }
    let kazandi = false, bitti = false, temizle = () => {};
    const odul = AdMob.addListener("onRewardedVideoAdReward", () => { kazandi = true; });
    const bitir = () => {
      if (bitti) return; bitti = true; temizle();
      odul.then((d) => d && d.remove && d.remove());
      odulYuklu = false; sonGecis = Date.now();
      if (kazandi) odulVer(); else iptal && iptal();
      odulHazirla();
    };
    temizle = dinle(["onRewardedVideoAdDismissed", "onRewardedVideoAdFailedToShow"], bitir);
    AdMob.showRewardVideoAd().catch(bitir);
  };

  async function baslat() {
    try {
      await AdMob.initialize({});
      hazir = true;
      if (BANNER_ID) {
        AdMob.addListener("bannerAdSizeChanged", (b) => yukseklikAyarla(b && b.height));
        AdMob.addListener("bannerAdFailedToLoad", () => yukseklikAyarla(0));
        await AdMob.showBanner({ adId: BANNER_ID, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0 });
      }
    } catch (e) { yukseklikAyarla(0); }
    if (hazir) { gecisHazirla(); odulHazirla(); }
  }
  if (document.readyState === "complete") baslat(); else window.addEventListener("load", baslat);
})();
