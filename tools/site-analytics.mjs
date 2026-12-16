/* GA + Clarity + Meta Pixel: çerez onayına bağlı yükleme ve CTA dönüşüm olayları.
   Yükleme tamamen js/consent.js'te: onay yoksa hiçbir ölçüm script'i inmez.
   Ana sayfa (build-v2), fiyatlandırma (build-pricing), SEO, şirket ve blog
   sayfaları aynı kodu basar. */
export const ANALYTICS_SNIPPET = `
<!-- Analytics: js/consent.js — çerez onayı gelmeden GA4, Clarity ve Meta Pixel yüklenmez. -->
<script src="/js/consent.js?v=1"></script>
<script>
(function () {
  /* CTA tıklaması = iletişim dönüşümü; Calendly ve WhatsApp ayrı kanal olarak etiketlenir.
     Buton davranışı değişmez: link yeni sekmede açılır. Olay, ilgili izin yoksa
     consent.js kuyruğunda kalır ve hiçbir yere gönderilmez. */
  var ctaFired = {};
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="calendly.com"], a[href*="wa.me"]') : null;
    if (!a) return;
    var ch = a.href.indexOf('wa.me') > -1 ? 'whatsapp' : 'calendly-booking';
    if (ctaFired[ch]) return;
    ctaFired[ch] = true;
    var label = (a.textContent || '').trim().slice(0, 80);
    if (window.fbq)  fbq('track', 'Lead', { content_name: label, content_category: ch });
    if (window.gtag) gtag('event', 'generate_lead', { link_text: label, link_url: a.href, channel: ch });
  });
})();
</script>`;
