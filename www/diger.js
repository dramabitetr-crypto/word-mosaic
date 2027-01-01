/* Diğer uygulamalarımız
   Dükkan TV'nin Play Store'daki öbür uygulamalarını listeler; açık olan uygulama kendini listeden çıkarır.
   Yeni uygulama YAYINA GİRİNCE aşağıya bir satır, uygulama/ klasörüne bir simge ekle. (Kapalı testteki uygulama eklenmez.)
   "yalniz: [...]" olan uygulama sadece o dillerde açılan telefonlarda görünür.
   "Tümünü gör" geliştirici sayfasını açar; orada yeni uygulamalar kendiliğinden çıkar.
   İnternetten hiçbir şey indirmez, hiçbir bilgi toplamaz. */
(function () {
  "use strict";
  const LISTE = [
    { id: "tv.dukkan.dolmusduragi", simge: "uygulama/dolmus-duragi.png", ad: { en: "Dolmus Jam: Bus Puzzle 3D", tr: "Dolmuş Durağı" }, not: { en: "Fill the cars, clear the stop", tr: "Yolcuları doğru dolmuşa bindir, durağı boşalt" } },
    { id: "tv.dukkan.akilvarmi", simge: "uygulama/akil-var-mi.png", ad: { en: "Got Brains? Tricky Stories", tr: "Akıl Var Mı?" }, not: { en: "Funny puzzles with a twist", tr: "Ters köşe hikâyeli zekâ bulmacaları" } },
    { id: "tv.dukkan.borckaza", simge: "uygulama/ezan-defteri.png", yalniz: ["tr", "en", "ar", "id", "fr", "ru", "hi"], ad: { tr: "Ezan Vakti, Kaza, Borç Defteri", en: "Prayer Times, Qibla & Qada", ar: "مواقيت الصلاة والقبلة والقضاء", id: "Jadwal Sholat, Kiblat & Qada", fr: "Heures de Prière, Qibla, Qada", ru: "Время намаза, Кибла, Каза" }, not: { tr: "Ezan vakitleri, zikirmatik, kaza ve borç takibi", en: "Prayer countdown on your home screen", ar: "عدّ تنازلي للصلاة على شاشتك الرئيسية", id: "Hitung mundur sholat di layar utama", fr: "Compte à rebours sur l'écran d'accueil", ru: "Отсчёт до намаза на главном экране" } }
  ];
  const MAGAZA = "https://play.google.com/store/apps/details?id=", TUMU = "https://play.google.com/store/apps/developer?id=D%C3%BCkkan+TV";
  const AC = { tr: "Aç", en: "Get", es: "Ver", pt: "Ver", fr: "Voir", de: "Öffnen", it: "Apri", ru: "Открыть", ar: "فتح", id: "Buka", vi: "Mở", hi: "खोलें", ja: "開く", ko: "열기" };
  const HEPSI = { tr: "Tümünü Play Store'da gör", en: "See all on Google Play", es: "Ver todo en Google Play", pt: "Ver tudo no Google Play", fr: "Tout voir sur Google Play", de: "Alle bei Google Play ansehen", it: "Vedi tutto su Google Play", ru: "Все игры в Google Play", ar: "عرض الكل على Google Play", id: "Lihat semua di Google Play", vi: "Xem tất cả trên Google Play", hi: "Google Play पर सभी देखें", ja: "Google Play ですべて見る", ko: "Google Play에서 모두 보기" };
  const stil = document.createElement("style");
  stil.textContent = `
    .du-liste{text-align:start;margin:4px 0}
    .du-satir{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:2px solid #eef2fb;color:inherit;text-decoration:none}
    .du-satir img{width:54px;height:54px;border-radius:14px;flex:none}
    .du-yazi{flex:1;min-width:0}
    .du-yazi b{display:block;font-size:16px;line-height:1.15;color:#26324f}
    .du-yazi span{display:block;font-size:13.5px;line-height:1.25;color:#6b7690;margin-top:2px}
    .du-git{flex:none;background:#36c558;box-shadow:0 3px 0 #1f8f3b;color:#fff;font-weight:800;font-size:14.5px;border-radius:12px;padding:7px 13px}
    .du-tumu{display:block;text-align:center;margin:16px 0 4px;padding:13px;border-radius:16px;background:#eef2fb;font-size:16px;font-weight:800;color:#2f78ea;text-decoration:none}`;
  document.head.appendChild(stil);
  // buId: içinde bulunduğumuz uygulamanın kimliği (listede gösterilmez)
  window.digerUygulamalar = function (buId, dil) {
    const d = dil || "en";
    return `<div class="du-liste">${LISTE.filter((u) => u.id !== buId && (!u.yalniz || u.yalniz.includes(d))).map((u) =>
      `<a class="du-satir" href="${MAGAZA}${u.id}" target="_blank" rel="noopener"><img src="${u.simge}" alt=""><div class="du-yazi"><b>${u.ad[d] || u.ad.en}</b><span>${u.not[d] || u.not.en}</span></div><div class="du-git">${AC[d] || AC.en}</div></a>`
    ).join("")}<a class="du-tumu" href="${TUMU}" target="_blank" rel="noopener">${HEPSI[d] || HEPSI.en} ›</a></div>`;
  };
})();
