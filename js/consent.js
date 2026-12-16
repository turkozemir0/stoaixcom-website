/* Çerez onayı (KVKK / UK PECR) — bağımlılıksız, tüm sayfalarda ortak.
   Varsayılan: analitik ve pazarlama KAPALI. Onay gelmeden GA4, Clarity ve
   Meta Pixel'in hiçbir dosyası indirilmez, hiçbir istek gitmez.
   - Analitik  → GA4 + Microsoft Clarity
   - Pazarlama → Meta Pixel (+ /api/auth/capi sunucu olayları)
   Google Consent Mode v2: default 'denied', onayda 'update'.
   Tercih localStorage'da {v, date, analytics, marketing} olarak durur;
   12 ay sonra yeniden sorulur. Footer'daki "Çerez tercihleri" linki
   (ya da [data-cookie-settings] / #cookie-settings) paneli yeniden açar.
   Sayfa içi kod window.gtag / window.fbq / window.clarity'yi her zaman
   güvenle çağırabilir: onaya kadar çağrılar yerel kuyrukta bekler. */
(function () {
  'use strict';
  if (window.stoaixConsent) return;

  var GA_ID = 'G-53TMTQML2Q';
  var CLARITY_ID = 'wnyyri0jrz';
  var PIXEL_ID = '1426016022664547';
  var KEY = 'stoaix_consent';
  var VERSION = 1;
  var MAX_AGE = 365 * 24 * 3600 * 1000;
  var W = window, D = document;

  /* ── Kuyruk stub'ları: ağ isteği yok, sadece bekletir ─────────── */
  W.dataLayer = W.dataLayer || [];
  W.gtag = W.gtag || function () { W.dataLayer.push(arguments); };
  W.gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    analytics_storage: 'denied', functionality_storage: 'granted',
    security_storage: 'granted', wait_for_update: 500
  });
  W.gtag('set', 'ads_data_redaction', true);
  W.gtag('js', new Date());
  W.gtag('config', GA_ID);
  W.clarity = W.clarity || function () { (W.clarity.q = W.clarity.q || []).push(arguments); };
  if (!W.fbq) {
    var n = W.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!W._fbq) W._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  }
  W.fbq('init', PIXEL_ID);
  W.fbq('track', 'PageView');

  /* ── Dil ──────────────────────────────────────────────────────── */
  var lang = (D.documentElement.getAttribute('lang') || 'en').slice(0, 2).toLowerCase();
  if (lang !== 'tr' && lang !== 'de') lang = 'en';
  var T = {
    tr: {
      title: 'Çerez tercihleriniz',
      text: 'Siteyi çalıştırmak için gerekli çerezleri her zaman kullanırız. Ziyaretleri ölçmek (Google Analytics, Microsoft Clarity) ve reklamlarımızı ölçmek (Meta Pixel) için ise izninizi isteriz. İzin vermezseniz bu araçlar hiç yüklenmez.',
      policy: 'Çerez politikası', accept: 'Tümünü kabul et', reject: 'Reddet',
      settings: 'Ayarlar', save: 'Seçimimi kaydet', close: 'Kapat',
      necessary: 'Zorunlu', necessaryDesc: 'Sitenin çalışması ve bu tercihin hatırlanması için. Kapatılamaz.',
      analytics: 'Analitik', analyticsDesc: 'Google Analytics ve Microsoft Clarity: hangi sayfaların okunduğunu ve sitenin nasıl kullanıldığını ölçer. Clarity, sayfa içi tıklama ve kaydırmaları kaydeder.',
      marketing: 'Pazarlama', marketingDesc: 'Meta Pixel: Facebook ve Instagram reklamlarımızın sonucunu ölçer, siteyi ziyaret edenlere reklam gösterebilir.',
      always: 'Her zaman açık', link: 'Çerez tercihleri'
    },
    en: {
      title: 'Your cookie choices',
      text: 'We always use the cookies needed to run this site. We ask your permission to measure visits (Google Analytics, Microsoft Clarity) and our advertising (Meta Pixel). If you say no, these tools are not loaded at all.',
      policy: 'Cookie policy', accept: 'Accept all', reject: 'Reject',
      settings: 'Settings', save: 'Save my choices', close: 'Close',
      necessary: 'Strictly necessary', necessaryDesc: 'Needed for the site to work and to remember this choice. Always on.',
      analytics: 'Analytics', analyticsDesc: 'Google Analytics and Microsoft Clarity: measure which pages are read and how the site is used. Clarity records clicks and scrolling on the page.',
      marketing: 'Marketing', marketingDesc: 'Meta Pixel: measures our Facebook and Instagram ads and may show ads to people who visited this site.',
      always: 'Always on', link: 'Cookie preferences'
    },
    de: {
      title: 'Ihre Cookie-Einstellungen',
      text: 'Für den Betrieb der Website verwenden wir immer notwendige Cookies. Für die Messung von Besuchen (Google Analytics, Microsoft Clarity) und unserer Werbung (Meta Pixel) bitten wir um Ihre Einwilligung. Ohne Einwilligung werden diese Tools gar nicht geladen.',
      policy: 'Cookie-Richtlinie', accept: 'Alle akzeptieren', reject: 'Ablehnen',
      settings: 'Einstellungen', save: 'Auswahl speichern', close: 'Schließen',
      necessary: 'Notwendig', necessaryDesc: 'Für den Betrieb der Website und um diese Auswahl zu speichern. Immer aktiv.',
      analytics: 'Analyse', analyticsDesc: 'Google Analytics und Microsoft Clarity: messen, welche Seiten gelesen und wie die Website genutzt wird. Clarity zeichnet Klicks und Scrollen auf.',
      marketing: 'Marketing', marketingDesc: 'Meta Pixel: misst unsere Facebook- und Instagram-Werbung und kann Besuchern dieser Website Werbung anzeigen.',
      always: 'Immer aktiv', link: 'Cookie-Einstellungen'
    }
  }[lang];

  /* ── Kayıt ────────────────────────────────────────────────────── */
  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!c || c.v !== VERSION || !c.date) return null;
      if (Date.now() - new Date(c.date).getTime() > MAX_AGE) return null;
      return c;
    } catch (e) { return null; }
  }
  function write(c) {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
  }
  var state = read();

  /* ── Yükleyiciler: sadece onayla çağrılır ─────────────────────── */
  var loaded = {};
  function addScript(src) {
    var s = D.createElement('script'); s.async = true; s.src = src;
    (D.head || D.documentElement).appendChild(s);
  }
  function apply(c) {
    W.gtag('consent', 'update', {
      analytics_storage: c.analytics ? 'granted' : 'denied',
      ad_storage: c.marketing ? 'granted' : 'denied',
      ad_user_data: c.marketing ? 'granted' : 'denied',
      ad_personalization: c.marketing ? 'granted' : 'denied'
    });
    if (c.analytics && !loaded.analytics) {
      loaded.analytics = true;
      addScript('https://www.googletagmanager.com/gtag/js?id=' + GA_ID);
      addScript('https://www.clarity.ms/tag/' + CLARITY_ID);
    }
    if (c.analytics) {
      W.clarity('consentv2', { analytics_Storage: 'granted', ad_Storage: c.marketing ? 'granted' : 'denied' });
    }
    if (c.marketing && !loaded.marketing) {
      loaded.marketing = true;
      addScript('https://connect.facebook.net/en_US/fbevents.js');
    }
  }

  /* Daha önce verilen izin geri alınırsa: çerezleri sil, sayfayı yenile
     (yüklenmiş script bellekten ancak böyle çıkar). */
  var TRACK_COOKIES = /^(_ga|_gid|_gat|_clck|_clsk|CLID|ANONCHK|MR|MUID|SM|_fbp|_fbc)/;
  function clearCookies() {
    var host = location.hostname, parts = host.split('.');
    var domains = ['', host, '.' + host];
    if (parts.length > 1) domains.push('.' + parts.slice(-2).join('.'));
    D.cookie.split(';').forEach(function (kv) {
      var name = kv.split('=')[0].trim();
      if (!TRACK_COOKIES.test(name)) return;
      domains.forEach(function (d) {
        D.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function save(analytics, marketing) {
    var prev = state;
    state = { v: VERSION, date: new Date().toISOString(), analytics: !!analytics, marketing: !!marketing };
    write(state);
    hide();
    var revoked = prev && ((prev.analytics && !state.analytics) || (prev.marketing && !state.marketing));
    if (revoked || (!state.analytics && loaded.analytics) || (!state.marketing && loaded.marketing)) {
      clearCookies();
      location.reload();
      return;
    }
    if (!state.analytics || !state.marketing) clearCookies();
    apply(state);
  }

  /* ── Arayüz ───────────────────────────────────────────────────── */
  var root = null;
  function ensureCss() {
    if (D.getElementById('stx-cc-css')) return;
    var l = D.createElement('link');
    l.id = 'stx-cc-css'; l.rel = 'stylesheet'; l.href = '/css/consent.css?v=1';
    D.head.appendChild(l);
  }
  function el(tag, attrs, text) {
    var e = D.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text) e.textContent = text;
    return e;
  }
  function btn(label, onClick, extra) {
    var b = el('button', { type: 'button', 'class': 'stx-cc-btn' + (extra ? ' ' + extra : '') }, label);
    b.addEventListener('click', onClick);
    return b;
  }
  function toggleRow(id, title, desc, checked, locked) {
    var row = el('div', { 'class': 'stx-cc-row' });
    var head = el('label', { 'class': 'stx-cc-row-head', 'for': 'stx-cc-' + id });
    head.appendChild(el('span', { 'class': 'stx-cc-row-title' }, title));
    var input = el('input', { type: 'checkbox', id: 'stx-cc-' + id, role: 'switch' });
    input.checked = !!checked;
    if (locked) { input.disabled = true; head.appendChild(el('span', { 'class': 'stx-cc-always' }, T.always)); }
    head.appendChild(input);
    row.appendChild(head);
    row.appendChild(el('p', { 'class': 'stx-cc-row-desc' }, desc));
    return row;
  }

  function render(showPanel) {
    ensureCss();
    hide();
    root = el('div', { 'class': 'stx-cc' + (showPanel ? ' stx-cc--panel' : ''), role: 'dialog',
      'aria-modal': showPanel ? 'true' : 'false', 'aria-labelledby': 'stx-cc-title' });
    var box = el('div', { 'class': 'stx-cc-box' });
    box.appendChild(el('h2', { id: 'stx-cc-title', 'class': 'stx-cc-title' }, T.title));
    var p = el('p', { 'class': 'stx-cc-text' }, T.text + ' ');
    p.appendChild(el('a', { href: '/cookie-policy' }, T.policy));
    box.appendChild(p);

    var actions = el('div', { 'class': 'stx-cc-actions' });
    if (showPanel) {
      var c = state || { analytics: false, marketing: false };
      var rows = el('div', { 'class': 'stx-cc-rows' });
      rows.appendChild(toggleRow('necessary', T.necessary, T.necessaryDesc, true, true));
      rows.appendChild(toggleRow('analytics', T.analytics, T.analyticsDesc, c.analytics));
      rows.appendChild(toggleRow('marketing', T.marketing, T.marketingDesc, c.marketing));
      box.appendChild(rows);
      actions.appendChild(btn(T.reject, function () { save(false, false); }));
      actions.appendChild(btn(T.save, function () {
        save(D.getElementById('stx-cc-analytics').checked, D.getElementById('stx-cc-marketing').checked);
      }, 'stx-cc-btn--ghost'));
      actions.appendChild(btn(T.accept, function () { save(true, true); }));
    } else {
      actions.appendChild(btn(T.reject, function () { save(false, false); }));
      actions.appendChild(btn(T.settings, function () { render(true); }, 'stx-cc-btn--ghost'));
      actions.appendChild(btn(T.accept, function () { save(true, true); }));
    }
    box.appendChild(actions);
    if (showPanel && state) {
      var x = btn('×', hide, 'stx-cc-x');
      x.setAttribute('aria-label', T.close);
      box.appendChild(x);
    }
    root.appendChild(box);
    D.body.appendChild(root);
    var first = root.querySelector('button');
    if (showPanel && first) try { first.focus({ preventScroll: true }); } catch (e) {}
  }
  function hide() {
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null;
  }

  /* Footer linki: /cookie-policy linkinin yanına "Çerez tercihleri" ekler. */
  function addFooterLink() {
    if (D.querySelector('footer [data-cookie-settings]')) return;
    var ref = D.querySelector('footer a[href*="cookie-policy"]') || D.querySelector('a[href*="cookie-policy"]');
    var footer = D.querySelector('footer');
    if (!ref && !footer) return;
    var a = el('a', { href: '#cookie-settings', 'data-cookie-settings': '' }, T.link);
    if (ref) {
      if (ref.className) a.className = ref.className;
      if (ref.getAttribute('style')) a.setAttribute('style', ref.getAttribute('style'));
      var host = ref.parentNode;
      if (host.tagName === 'LI') {
        var li = host.cloneNode(false); li.appendChild(a);
        host.parentNode.insertBefore(li, host.nextSibling);
      } else {
        /* Linkler arasında " · " gibi bir ayırıcı varsa aynısını kullan. */
        var prev = ref.previousSibling;
        var sep = prev && prev.nodeType === 3 && /\S/.test(prev.nodeValue) ? prev.nodeValue : ' ';
        host.insertBefore(a, ref.nextSibling);
        host.insertBefore(D.createTextNode(sep), a);
      }
    } else {
      footer.appendChild(a);
    }
  }

  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-cookie-settings], a[href="#cookie-settings"]') : null;
    if (!t) return;
    e.preventDefault();
    render(true);
  });
  D.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root && state) hide();
  });

  W.stoaixConsent = {
    open: function () { render(true); },
    has: function (cat) { return !!(state && state[cat]); },
    get: function () { return state; }
  };

  if (state) apply(state);
  function boot() {
    addFooterLink();
    if (!state) render(false);
    if (location.hash === '#cookie-settings') render(true);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
