/* ═══════════════════════════════════════════════════════════════════
   STOAIX — fiyatlandırma sayfası (/pricing): veri + çizim + davranış
   Kaynak: Ata'nın fiyatlandırma artifact'i; metin ve fiyatlar birebir.

   Fiyatların tek kaynağı burası. tools/build-pricing.mjs bu modülü Node'da
   içe aktarıp pricing.html + pricing-en.html'i aylık başlangıç durumuyla
   statik basar, ana sayfadaki üç kart da buradan üretilir (tools/build-v2.mjs).
   Tarayıcıda JS yalnızca etkileşimde yeniden çizer. Değiştirince HTML'lerdeki
   ?v= numarasını artır: /js/* bir yıl immutable sunuluyor.

   Dil: rakamlar ve yapı *_TR verisinde; EN yalnızca metinleri çevirir
   (EN_TEXT), böylece fiyat iki yerde tutulmaz. Dil setLang() ile seçilir;
   tarayıcıda <html lang> belirler.
   ═══════════════════════════════════════════════════════════════════ */

const ANNUAL_DISCOUNT = 0.2;
const TRIO = ['rec', 'fol', 'conf'];
const TRIO_DISCOUNT = { text: 50, voice: 100 };
// Pazarlamanın üç asistanı birlikte: 3 × $200 yerine $500.
const MKT_TEAM = ['mkt1', 'mktG', 'mktS'];
const MKT_TEAM_DISCOUNT = 100;
const INCLUDED_MESSAGES = 1000;
const INCLUDED_MINUTES = 1000;
// Destek modeli tüm fiyatları değiştirir: liste fiyatı standart destektir, birebir destek üstüne eklenir.
const SUPPORT_UPLIFT = { std: 0, direct: 0.3 };
// Ek şube (ayrı adres, telefon numarası, WhatsApp ya da Instagram hesabı): ilk şube fiyatının yarısı. Kaçıncı şube olursa olsun aynı.
const BRANCH_DISCOUNT = 0.5;

const BLOCKS_TR = [
  { id: 'mkt', title: 'Pazarlama', tag: 'Doğru hastayı kliniğinize getirir; reklam bütçeniz boşa gitmez.', color: 'var(--c-mkt)' },
  { id: 'sales', title: 'Satış', tag: 'Gelen hiçbir hasta adayı cevapsız ya da takipsiz kalmaz.', color: 'var(--c-sales)', open: true },
  { id: 'loyal', title: 'Hasta Sadakati', tag: 'Tedavi biter, ilişki sürer: takip ve yorum.', color: 'var(--c-loyal)' }
];

// proof: kart altındaki sonuç satırı. sample: true olanlar gerçek veriyle değiştirilecek örnek rakamlar.
// retired: fiyat sayfasında görünmez; SEO sayfaları (tools/seo/products) kaldırılana kadar fiyatı buradan okur.
const AGENTS_TR = [
  { id: 'mkt1', block: 'mkt', name: 'Meta Reklam Yöneticisi', icon: 'mega', tilt: -3, pain: 'Reklama para gidiyor, hasta gelmiyor mu?',
    proof: { v: '−%32', t: 'hasta adayı başına maliyet', sample: true },
    opts: [{ k: 'a', label: 'Meta', price: 200, ln: 'Instagram ve Facebook reklamlarınızı kurar, her gün iyileştirir, ayda bir sade bir raporla sonucu gösterir.' }] },
  { id: 'mktG', block: 'mkt', name: 'Google Reklam Yöneticisi', icon: 'chart', tilt: 3, pain: 'Hasta sizi Google’da arayınca bulsun.',
    proof: { v: '3×', t: 'Google’dan gelen hasta adayı', sample: true },
    opts: [{ k: 'a', label: 'Google', price: 200, ln: 'Google arama reklamlarınızı kurar, bütçeyi doğru aramalara yönlendirir, ayda bir sade bir raporla sonucu gösterir.' }] },
  { id: 'mktS', block: 'mkt', name: 'SEO / GEO Uzmanı', icon: 'search', tilt: -2, pain: 'Hasta sizi ChatGPT’ye sorunca da bulsun.',
    proof: { v: '+%60', t: 'aramada görünürlük', sample: true },
    opts: [{ k: 'a', label: 'SEO / GEO', price: 200, ln: 'Web sitenizi Google aramasında ve ChatGPT gibi yapay zekâ cevaplarında öne çıkarır, her ay içerik ve teknik iyileştirme yapar.' }] },
  { id: 'mkt2', block: 'mkt', retired: true, name: 'Büyüme Yöneticisi', icon: 'chart', tilt: 3, pain: 'Hasta sizi Google’da ve ChatGPT’de bulsun.',
    proof: { v: '3×', t: 'Google’dan gelen hasta adayı', sample: true },
    opts: [{ k: 'a', label: 'Meta + Google + SEO/GEO', price: 500, ln: 'Meta ve Google reklamlarını yönetir; web sitenizi Google aramasında ve yapay zekâ cevaplarında öne çıkarır.' }] },

  { id: 'rec', block: 'sales', name: 'Resepsiyonist', icon: 'chat', tilt: -2, pain: 'Gece gelen mesaj sabaha soğumasın.',
    proof: { v: '15.000+', t: 'hastaya gece gündüz cevap verdi', sample: true },
    opts: [{ k: 'text', label: 'Yazılı', price: 200, ln: 'WhatsApp, Instagram ve web sitenizden gelen her mesaja saniyeler içinde, kliniğinizin diliyle cevap verir.' },
           { k: 'voice', label: 'Sesli', price: 300, ln: 'Kliniğinize gelen her aramayı 7/24 açar, soruları yanıtlar, randevuyu takvime yazar.' }] },
  { id: 'fol', block: 'sales', name: 'Takip Uzmanı', icon: 'loop', tilt: 2, pain: 'Cevap vermeyen aday kaybolmasın.',
    proof: { v: '+%27', t: 'satışa dönüşüm, Ekim ayında', sample: true },
    opts: [{ k: 'text', label: 'Yazılı', price: 200, ln: 'Fiyat sorup kaybolan adaya doğru zamanda yeniden yazar, kararsızlığı sorularla çözer.' },
           { k: 'voice', label: 'Sesli', price: 300, ln: 'Dönüş yapmayan adayı arar, sorularını yanıtlar, randevuya bağlar.' }] },
  { id: 'conf', block: 'sales', name: 'Randevu Asistanı', icon: 'cal', tilt: -1, pain: 'Koltuk boş kalmasın.',
    proof: { v: '%90 → %1', t: 'cevapsız kalan hasta oranı', sample: true },
    opts: [{ k: 'text', label: 'Yazılı', price: 100, ln: 'Randevuyu teyit eder, bir gün önce hatırlatır, iptal edeni yeni saate taşır.' },
           { k: 'voice', label: 'Sesli', price: 150, ln: 'Hastayı arayarak randevuyu teyit eder, değişiklikleri takvime işler.' }] },
  { id: 'react', block: 'sales', name: 'Canlandırma Uzmanı', icon: 'bolt', tilt: 3, pain: 'Eski listeniz hâlâ hasta demek.',
    proof: { v: '%18', t: 'eski adaydan yeniden görüşme', sample: true },
    opts: [{ k: 'text', label: 'Yazılı', price: 500, ln: 'Geçmişte ilgilenmiş ama gelmemiş adaylarınıza yeniden yazar, ilgilenenleri randevuya taşır.' },
           { k: 'voice', label: 'Sesli', price: 500, ln: 'Geçmişte ilgilenmiş ama gelmemiş adaylarınızı arar, ilgilenenleri randevuya taşır.' },
           { k: 'mix', label: 'Çok kanallı', price: 1000, ln: 'Telefon, WhatsApp ve e-postayla birlikte ulaşır; ilgilenenleri randevuya taşır.' }] },

  { id: 'rev', block: 'loyal', name: 'Yorum Asistanı', icon: 'star', tilt: -2, pain: 'Memnun hasta sessiz kalmasın.',
    proof: { v: '4×', t: 'aylık Google yorumu', sample: true },
    opts: [{ k: 'text', label: 'Yazılı', price: 100, ln: 'Tedavi sonrası memnuniyeti sorar; memnun hastayı Google yorumuna, şikâyeti size yönlendirir.' },
           { k: 'voice', label: 'Sesli', price: 150, ln: 'Hastayı arayıp memnuniyeti sorar, memnun olanı yoruma davet eder.' }] },
  { id: 'pre', block: 'loyal', retired: true, name: 'Hazırlık Asistanı', icon: 'clip', tilt: 2, pain: 'Hasta tedaviye hazır ve sakin gelsin.',
    proof: { v: '−%40', t: 'son dakika iptali', sample: true },
    opts: [{ k: 'text', label: 'Yazılı', price: 150, ln: 'Tedavi öncesi talimatları adım adım iletir, hastanın sorularını yanıtlar, kaygısını azaltır.' },
           { k: 'voice', label: 'Sesli', price: 250, ln: 'Tedavi öncesi hastayı arar, hazırlığı birlikte kontrol eder.' }] },
  { id: 'post', block: 'loyal', name: 'Tedavi Sonrası Takip Asistanı', icon: 'heart', tilt: -3, pain: 'Tedaviden sonra da hastanın yanında olun.',
    proof: { v: '%96', t: 'kontrole gelen hasta', sample: true },
    opts: [{ k: 'text', label: 'Yazılı', price: 150, ln: 'İyileşme sürecini gün gün takip eder, bakımı ve kontrol randevusunu hatırlatır.' },
           { k: 'voice', label: 'Sesli', price: 250, ln: 'Tedavi sonrası hastayı arar, iyileşmeyi sorar, sorun varsa ekibinize iletir.' }] }
];

let locale = 'tr-TR';
const fmt = n => n.toLocaleString(locale);
// Tablonun "dahil olanlar" bölümü. t/v: yazılı ve sesli sütunları (true = dahil, false = yok, metin = değer); both: iki sütunu kaplar; hl: vurgulu satır.
const INCLUDED_TR = [
  { group: 'Her asistana dahil', rows: [
    { n: 'Aylık kullanım', d: 'Her asistan için ayrı ayrı', t: `${fmt(INCLUDED_MESSAGES)} mesaj`, v: `${fmt(INCLUDED_MINUTES)} dakika`, hl: true },
    { n: 'WhatsApp, Instagram, Facebook Messenger, web sohbet', d: 'Tüm mesaj kanalları tek asistanda', t: true, v: false },
    { n: 'Telefon hattı', d: 'Gelen ve giden aramalar', t: false, v: true },
    { n: 'STOAIX CRM', d: 'Tüm hasta adayları ve konuşmalar tek ekranda', t: true, v: true },
    { n: 'Mevcut CRM ve klinik yazılımınızla bağlantı', d: 'Kullandığınız sistemi değiştirmeniz gerekmez', t: true, v: true },
    { n: 'Takvim entegrasyonu', d: 'Randevu doğrudan takviminize yazılır', t: true, v: true },
    { n: 'Ekibinize devir', d: 'Gereken konuşmayı anında bir insana aktarır', t: true, v: true },
    { n: 'Raporlama paneli', d: 'Kaç hasta yazdı, kaçı randevu aldı', t: true, v: true },
    { n: 'Türkçe, İngilizce ve diğer diller', d: 'Hasta hangi dilde yazarsa o dilde cevap', t: true, v: true }
  ] },
  { group: 'Hizmet ve güvence', rows: [
    { n: 'Kurulum ve kliniğinize özel konuşma senaryosu', d: 'Fiyatlarınız, tedavileriniz, üslubunuz', t: true, v: true },
    { n: 'KVKK ve GDPR uyumlu veri işleme sözleşmesi', d: 'Hasta verisi sizindir', t: true, v: true },
    { n: '30 gün para iade garantisi', d: 'Başarı kriteri kurulumda birlikte belirlenir', t: true, v: true }
  ] },
  // support: satır destek seçicisidir; seçili olan vurgulanır, tıklanınca tüm fiyatlar o modele geçer.
  { group: 'Destek modeli: tüm fiyatları belirler', rows: [
    { n: 'Standart destek', d: 'Panel ve e-posta üzerinden, iş saatlerinde', support: 'std', both: 'Liste fiyatı' },
    { n: 'Birebir destek', d: 'WhatsApp grubu ve telefonla ekibimize doğrudan ulaşım', support: 'direct', both: '+%30' }
  ] },
  { group: 'Ek ücretli ve dahil olmayanlar', rows: [
    { n: 'Her ek şube', d: 'Ayrı adres, telefon numarası, WhatsApp ya da Instagram hesabı', both: `İlk şube fiyatının %${BRANCH_DISCOUNT * 100}’si` },
    { n: 'Dahil kullanımın aşılması', d: 'Yalnızca aşan kısım ücretlendirilir', t: '$0,04 / mesaj', v: '$0,15 / dk' },
    { n: 'Reklam bütçesi', d: 'Meta ve Google’a doğrudan siz ödersiniz', both: 'Dahil değil', dim: true }
  ] }
];

const FAQ_TR = [
  ['Yapay zekâ asistanlarının fiyatı neye göre değişir?', 'Her asistanın sabit bir aylık fiyatı vardır. Fiyatı belirleyen iki şey var: asistanın yaptığı iş ve yazılı mı sesli mi çalıştığı. Kliniğinize gerekmeyen hiçbir asistan için ödeme yapmazsınız.'],
  ['Yazılı ve sesli asistan arasındaki fark nedir?', 'Yazılı asistan WhatsApp, Instagram, Facebook Messenger ve web sitenizden gelen mesajlara cevap verir. Sesli asistan telefonla arar ya da gelen aramayı açar. İkisi de aynı CRM’i ve aynı hasta geçmişini kullanır.'],
  ['Aylık kullanıma ne dahil?', `Her yazılı asistana ayda ${fmt(INCLUDED_MESSAGES)} mesaj, her sesli asistana ayda ${fmt(INCLUDED_MINUTES)} dakika dahildir. Aşan kısım mesaj başına $0,04, dakika başına $0,15 olarak ücretlendirilir.`],
  ['Takım indirimi nasıl uygulanır?', 'Meta Reklam Yöneticisi, Google Reklam Yöneticisi ve SEO / GEO Uzmanı birlikte alındığında üçü ayda $600 yerine $500 olur. Resepsiyonist, Takip Uzmanı ve Randevu Asistanı birlikte seçildiğinde yazılıda ayda $50, seslide ayda $100 indirim kendiliğinden uygulanır. Yıllık taahhütte tüm aylık ücretlerden ayrıca %20 daha az ödersiniz.'],
  ['Standart destek ile birebir destek arasındaki fark nedir?', 'Standart destekte bize panel ve e-posta üzerinden, iş saatlerinde ulaşırsınız; liste fiyatı budur. Birebir destekte WhatsApp grubu ve telefonla ekibimize doğrudan ulaşırsınız; tüm fiyatlar %30 artar. Yazılımı binlerce kliniğe aynı anda verebiliriz, ama ekibimizin zamanı sınırlıdır. Bu yüzden zamanımızı daha az kullanan klinik daha az öder.'],
  ['Birden fazla şubem var, fiyat nasıl olur?', 'Her ek şube, ilk şubenin ödediği fiyatın yarısını öder. Ayrı bir adres, ayrı bir telefon numarası ya da ayrı bir WhatsApp veya Instagram hesabı ek şube sayılır, çünkü asistanlar her biri için ayrı çalışır. Örneğin ilk şube üç asistan için ayda $1.000 ödüyorsa ikinci şube aynı üç asistan için $500 öder. Üçüncü ve sonraki her şube de $500 öder.'],
  ['Yıllık ve aylık taahhüt arasındaki fark nedir?', 'İkisinde de ödemeyi her ay yaparsınız, peşin ödeme yoktur. Fark taahhüt süresindedir. Yıllık taahhütte 12 ay birlikte çalışmayı taahhüt edersiniz, fiyatlar %20 daha düşüktür. Aylık taahhütte istediğiniz ay bırakabilirsiniz.'],
  ['Mevcut CRM’imi ve klinik yazılımımı kullanmaya devam edebilir miyim?', 'Evet. STOAIX CRM her asistanla birlikte gelir, ancak kullandığınız CRM, takvim ya da klinik yazılımıyla da bağlantı kurarız. Entegrasyon için ek ücret alınmaz.'],
  ['Para iade garantisi nasıl işliyor?', 'Başarı kriterini kurulumda birlikte yazılı olarak belirleriz. İlk 30 gün içinde bu kriter karşılanmazsa ödediğiniz ücreti iade ederiz.'],
  ['Hasta verileri güvende mi?', 'Hasta verisi kliniğinize aittir. KVKK ve GDPR kapsamında veri işleme sözleşmesi imzalarız; veriler yalnızca hizmet için kullanılır.'],
  ['Fiyatlara reklam bütçesi dahil mi?', 'Hayır. Pazarlama asistanlarının fiyatı reklam yönetimi içindir. Reklam bütçesini Meta ve Google’a doğrudan siz ödersiniz.']
];

/* ─── İngilizce metinler ─── Rakamlar burada tekrarlanmaz, fiyatlar AGENTS_TR'den gelir.
   TL karşılığı gösterilmez: fiyatlar zaten USD. */
const fmtEn = n => n.toLocaleString('en-GB');
const EN_TEXT = {
  blocks: {
    mkt: { title: 'Marketing', tag: 'Brings the right patients to your clinic, so your ad budget isn’t wasted.' },
    sales: { title: 'Sales', tag: 'No enquiry goes unanswered or without follow-up.' },
    loyal: { title: 'Patient Loyalty', tag: 'Treatment ends, the relationship continues: follow-up and reviews.' }
  },
  agents: {
    mkt1: { name: 'Meta Ads Manager', pain: 'Spending on ads but patients aren’t coming?', v: '−32%', t: 'cost per lead',
      opts: { a: ['Meta', 'Sets up your Instagram and Facebook ads, improves them every day and shows the results in a simple monthly report.'] } },
    mktG: { name: 'Google Ads Manager', pain: 'Let patients find you when they search on Google.', v: '3×', t: 'leads from Google',
      opts: { a: ['Google', 'Sets up your Google search ads, steers the budget to the right searches and shows the results in a simple monthly report.'] } },
    mktS: { name: 'SEO / GEO Specialist', pain: 'Let patients find you when they ask ChatGPT too.', v: '+60%', t: 'search visibility',
      opts: { a: ['SEO / GEO', 'Makes your website stand out in Google search and in AI answers such as ChatGPT, with content and technical improvements every month.'] } },
    rec: { name: 'Receptionist', pain: 'Don’t let a late-night message go cold by morning.', v: '15,000+', t: 'patients answered, day and night',
      opts: { text: ['Written', 'Replies to every message from WhatsApp, Instagram and your website within seconds, in your clinic’s voice.'],
              voice: ['Voice', 'Answers every call to your clinic 24/7, handles questions and writes the appointment into your calendar.'] } },
    fol: { name: 'Follow-up Specialist', pain: 'Don’t lose leads who stop replying.', v: '+27%', t: 'sales conversion, in October',
      opts: { text: ['Written', 'Writes again at the right moment to leads who asked for a price and disappeared, and resolves hesitation with questions.'],
              voice: ['Voice', 'Calls leads who haven’t replied, answers their questions and gets them booked.'] } },
    conf: { name: 'Appointment Agent', pain: 'Keep every chair filled.', v: '90% → 1%', t: 'patients left unanswered',
      opts: { text: ['Written', 'Confirms appointments, reminds patients the day before and moves cancellations to a new slot.'],
              voice: ['Voice', 'Calls patients to confirm appointments and records changes in the calendar.'] } },
    react: { name: 'Reactivation Specialist', pain: 'Your old list still means patients.', v: '18%', t: 'old leads back in conversation',
      opts: { text: ['Written', 'Writes again to past leads who showed interest but never came, and moves those interested to an appointment.'],
              voice: ['Voice', 'Calls past leads who showed interest but never came, and moves those interested to an appointment.'],
              mix: ['Multichannel', 'Reaches out by phone, WhatsApp and email together, and moves those interested to an appointment.'] } },
    rev: { name: 'Review Agent', pain: 'Don’t let happy patients stay silent.', v: '4×', t: 'Google reviews per month',
      opts: { text: ['Written', 'Asks about satisfaction after treatment; sends happy patients to Google reviews and complaints to you.'],
              voice: ['Voice', 'Calls patients to ask about satisfaction and invites happy ones to leave a review.'] } },
    post: { name: 'Post-Treatment Follow-up Agent', pain: 'Stay with your patients after treatment too.', v: '96%', t: 'patients returning for check-ups',
      opts: { text: ['Written', 'Tracks recovery day by day and reminds patients about care and check-up appointments.'],
              voice: ['Voice', 'Calls patients after treatment, asks about recovery and alerts your team to any problem.'] } }
  },
  included: [
    { group: 'Included with every agent', rows: [
      { n: 'Monthly usage', d: 'For each agent separately', t: `${fmtEn(INCLUDED_MESSAGES)} messages`, v: `${fmtEn(INCLUDED_MINUTES)} minutes`, hl: true },
      { n: 'WhatsApp, Instagram, Facebook Messenger, web chat', d: 'All message channels in one agent', t: true, v: false },
      { n: 'Phone line', d: 'Inbound and outbound calls', t: false, v: true },
      { n: 'STOAIX CRM', d: 'All leads and conversations on one screen', t: true, v: true },
      { n: 'Connection to your existing CRM and clinic software', d: 'No need to change the system you use', t: true, v: true },
      { n: 'Calendar integration', d: 'Appointments are written straight into your calendar', t: true, v: true },
      { n: 'Handover to your team', d: 'Passes the right conversation to a person instantly', t: true, v: true },
      { n: 'Reporting dashboard', d: 'How many patients wrote, how many booked', t: true, v: true },
      { n: 'Turkish, English and other languages', d: 'Replies in whatever language the patient writes', t: true, v: true }
    ] },
    { group: 'Service and assurance', rows: [
      { n: 'Setup and a conversation script tailored to your clinic', d: 'Your prices, treatments and tone', t: true, v: true },
      { n: 'KVKK and GDPR-compliant data processing agreement', d: 'Patient data is yours', t: true, v: true },
      { n: '30-day money-back guarantee', d: 'Success criteria are agreed together at setup', t: true, v: true }
    ] },
    { group: 'Support model: sets every price', rows: [
      { n: 'Standard support', d: 'Through the dashboard and email, in business hours', support: 'std', both: 'List price' },
      { n: 'Direct support', d: 'Direct access to our team by WhatsApp group and phone', support: 'direct', both: '+30%' }
    ] },
    { group: 'Paid extras and exclusions', rows: [
      { n: 'Each additional location', d: 'A separate address, phone number, WhatsApp or Instagram account', both: `${BRANCH_DISCOUNT * 100}% of the first location’s price` },
      { n: 'Usage above the included amount', d: 'Only the excess is charged', t: '$0.04 / message', v: '$0.15 / min' },
      { n: 'Ad budget', d: 'You pay Meta and Google directly', both: 'Not included', dim: true }
    ] }
  ],
  faq: [
    ['What determines the price of the AI agents?', 'Each agent has a fixed monthly price. Two things set it: the work the agent does, and whether it works in writing or by voice. You never pay for an agent your clinic doesn’t need.'],
    ['What is the difference between a written and a voice agent?', 'A written agent replies to messages from WhatsApp, Instagram, Facebook Messenger and your website. A voice agent makes calls or answers incoming ones. Both use the same CRM and the same patient history.'],
    ['What monthly usage is included?', `Each written agent includes ${fmtEn(INCLUDED_MESSAGES)} messages a month, each voice agent ${fmtEn(INCLUDED_MINUTES)} minutes a month. Anything above that is charged at $0.04 per message and $0.15 per minute.`],
    ['How does the team discount work?', 'The Meta Ads Manager, Google Ads Manager and SEO / GEO Specialist together cost $500 a month instead of $600. When the Receptionist, Follow-up Specialist and Appointment Agent are selected together, a discount of $50 a month on written or $100 a month on voice is applied automatically. With an annual commitment you also pay 20% less on all monthly fees.'],
    ['What is the difference between standard and direct support?', 'With standard support you reach us through the dashboard and email, in business hours; that is the list price. With direct support you reach our team directly by WhatsApp group and phone, and every price is 30% higher. We can give the software to thousands of clinics at once, but our team’s time is limited, so a clinic that uses less of it pays less.'],
    ['I have more than one location. How is it priced?', 'Each additional location pays half of what the first location pays. A separate address, phone number, WhatsApp or Instagram account counts as an additional location, because the agents work separately for each one. For example, if the first location pays $1,000 a month for three agents, the second pays $500 for the same three agents. The third and every further location also pays $500.'],
    ['What is the difference between an annual and a monthly commitment?', 'You pay every month in both cases; there is no upfront payment. The difference is the commitment. With an annual commitment you agree to work together for 12 months and prices are 20% lower. With a monthly commitment you can stop in any month.'],
    ['Can I keep using my existing CRM and clinic software?', 'Yes. STOAIX CRM comes with every agent, but we also connect to the CRM, calendar or clinic software you already use. There is no extra charge for integration.'],
    ['How does the money-back guarantee work?', 'We agree the success criteria together in writing at setup. If they aren’t met within the first 30 days, we refund what you paid.'],
    ['Is patient data safe?', 'Patient data belongs to your clinic. We sign a data processing agreement under KVKK and GDPR; the data is used only to deliver the service.'],
    ['Do the prices include ad budget?', 'No. The price of the marketing agents covers ad management. You pay the ad budget directly to Meta and Google.']
  ]
};

const UI = {
  tr: {
    locale: 'tr-TR', per: '/ay', written: 'Yazılı', voice: 'Sesli', price: 'Fiyat', from: 'başlangıç fiyatı', sample: 'örnek veri',
    agent: 'Asistan', included: 'Dahil', notIncluded: 'Yok', both: '✓ Yazılı ve sesli', inTeam: '✓ Takımda', addTeam: '+ Takıma ekle',
    metaAds: 'Meta Reklam Yöneticisi', receptionist: 'Resepsiyonist',
    trio: 'Satış takımı indirimi', trioWho: 'Resepsiyonist, Takip Uzmanı ve Randevu Asistanı birlikte', annualDeal: 'yıllık taahhüt', monthlyDeal: 'aylık taahhüt',
    mktTeam: 'Pazarlama takımı indirimi', mktTeamWho: 'Üç pazarlama asistanı birlikte: $600 yerine $500',
    writtenSub: 'WhatsApp, Instagram ve web mesajları', voiceSub: 'Telefon aramaları',
    billing: 'Taahhüt', monthly: 'Aylık', yearly: 'Yıllık', yearlyOff: '−%20',
    support: 'Destek modeli', supStd: 'Standart destek', supStdSub: 'Panel ve e-posta', supDirect: 'Birebir destek', supDirectSub: 'WhatsApp ve telefon',
    chosen: 'Seçili', choose: 'Bununla göster',
    optLabel: n => `${n} seçeneği`,
    blockMeta: (n, p) => `${n} asistan · <b class="num">${p}</b>/ay’dan başlayan`,
    trioApplied: p => `Takım indirimi uygulandı: −${p}/ay`,
    trioHint: (n, p) => `${n} eklenirse −${p}/ay indirim`,
    count: n => `${n} asistan`,
    note: (y, d) => `${y ? 'Yıllık taahhüt fiyatları (aylık taahhütten %20 daha ucuz)' : 'Aylık taahhüt fiyatları (yıllık taahhütte %20 daha ucuz)'}, ${d ? 'birebir destekle (+%30)' : 'standart destekle'}. Peşin ödeme yok, ödemeler her ay yapılır.`,
    pickHint: 'Bir fiyata dokunun, takımınıza eklensin. Toplamınız ekranın altında görünür.',
    branches: 'Şube', clear: 'Temizle', perBranch: n => n > 1 ? `${n} şube` : '1 şube',
    picked: n => `${n} asistan seçildi`, addLabel: n => `${n} takıma ekle`,
    ldName: 'STOAIX yapay zekâ asistanları', ldType: 'Klinikler için yapay zekâ hasta iletişimi ve pazarlama asistanları', ldCatalog: 'Asistan fiyatları'
  },
  en: {
    locale: 'en-GB', per: '/mo', written: 'Written', voice: 'Voice', price: 'Price', from: 'starting price', sample: 'sample data',
    agent: 'Agent', included: 'Included', notIncluded: 'Not included', both: '✓ Written and voice', inTeam: '✓ In your team', addTeam: '+ Add to team',
    metaAds: 'Meta Ads Manager', receptionist: 'Receptionist',
    trio: 'Sales team discount', trioWho: 'Receptionist, Follow-up Specialist and Appointment Agent together', annualDeal: 'annual commitment', monthlyDeal: 'monthly commitment',
    mktTeam: 'Marketing team discount', mktTeamWho: 'All three marketing agents together: $500 instead of $600',
    writtenSub: 'WhatsApp, Instagram and web messages', voiceSub: 'Phone calls',
    billing: 'Commitment', monthly: 'Monthly', yearly: 'Annual', yearlyOff: '−20%',
    support: 'Support model', supStd: 'Standard support', supStdSub: 'Dashboard and email', supDirect: 'Direct support', supDirectSub: 'WhatsApp and phone',
    chosen: 'Selected', choose: 'Show prices with this',
    optLabel: n => `${n} option`,
    blockMeta: (n, p) => `${n} agents · from <b class="num">${p}</b>/mo`,
    trioApplied: p => `Team discount applied: −${p}/mo`,
    trioHint: (n, p) => `Add ${n} for −${p}/mo`,
    count: n => `${n} ${n === 1 ? 'agent' : 'agents'}`,
    note: (y, d) => `${y ? 'Annual commitment prices (20% less than monthly)' : 'Monthly commitment prices (20% less with an annual commitment)'}, ${d ? 'with direct support (+30%)' : 'with standard support'}. No upfront payment; you pay every month.`,
    pickHint: 'Tap a price to add it to your team. Your total appears at the bottom of the screen.',
    branches: 'Locations', clear: 'Clear', perBranch: n => n > 1 ? `${n} locations` : '1 location',
    picked: n => `${n} ${n === 1 ? 'agent' : 'agents'} selected`, addLabel: n => `Add ${n} to team`,
    ldName: 'STOAIX AI agents', ldType: 'AI patient communication and marketing agents for clinics', ldCatalog: 'Agent prices'
  }
};

let L, U, BLOCKS, AGENTS, byId, INCLUDED, FAQ;

export function setLang(lang) {
  L = lang === 'en' ? 'en' : 'tr';
  U = UI[L];
  locale = U.locale;
  const en = L === 'en';
  BLOCKS = en ? BLOCKS_TR.map(b => ({ ...b, ...EN_TEXT.blocks[b.id] })) : BLOCKS_TR;
  const live = AGENTS_TR.filter(a => !a.retired);
  AGENTS = en ? live.map(a => {
    const e = EN_TEXT.agents[a.id];
    return { ...a, name: e.name, pain: e.pain, proof: { ...a.proof, v: e.v, t: e.t },
      opts: a.opts.map(o => ({ ...o, label: e.opts[o.k][0], ln: e.opts[o.k][1] })) };
  }) : live;
  byId = Object.fromEntries(AGENTS.map(a => [a.id, a]));
  INCLUDED = en ? EN_TEXT.included : INCLUDED_TR;
  FAQ = en ? EN_TEXT.faq : FAQ_TR;
}
setLang('tr');

const ICONS = {
  chat: 'M5 6h14v9H10l-5 4z', loop: 'M19 12a7 7 0 1 1-2-4.9M19 5v4h-4', cal: 'M5 7h14v12H5zM5 11h14M9 15l2 2 4-4',
  star: 'M12 4l2.4 5 5.4.7-4 3.8 1 5.4L12 16.3 7.2 18.9l1-5.4-4-3.8 5.4-.7z', clip: 'M9 4h6v3H9zM7 6h10v14H7zM10 12h4M10 16h3',
  search: 'M10.5 5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM15 15l4.5 4.5',
  heart: 'M12 19s-6.5-4-6.5-9a3.6 3.6 0 0 1 6.5-2.2A3.6 3.6 0 0 1 18.5 10c0 5-6.5 9-6.5 9z',
  mega: 'M5 10v4h3l7 4V6l-7 4zM18 9.5a3.5 3.5 0 0 1 0 5', chart: 'M5 19V12M10 19V6M15 19v-5M20 19V9', bolt: 'M13 3L5 14h6l-1 7 8-11h-6z'
};

const HEAD = 'M100 30 C129 30 139 54 139 82 C139 110 124 132 100 134 C76 132 61 110 61 82 C61 54 71 30 100 30Z';

// Kategori rengindeki ışık gradyanları (gradyan içinde currentColor çalışmadığı için her blok için ayrı tanım).
export function categoryDefs() {
  const stop = (c, off, op) => `<stop offset="${off}" style="stop-color:${c}" stop-opacity="${op}"/>`;
  return BLOCKS.map(b => `
    <radialGradient id="rim-${b.id}" cx="1" cy=".42" r=".95">${stop(b.color, 0, .85)}${stop(b.color, .5, .14)}${stop(b.color, 1, 0)}</radialGradient>
    <linearGradient id="band-${b.id}" x1="0" y1="0" x2="1" y2="0">${stop(b.color, 0, 0)}${stop(b.color, .5, 1)}${stop(b.color, 1, 0)}</linearGradient>`).join('');
}

// Yüzsüz büst: koyu cam baş, kategori renginde kenar ışığı, yüzde parlayan bant, arkada dönen yörünge.
// Sesli seçenekte kulaklık, yazılıda mesaj balonu, çok kanallıda ikisi birden belirir.
function avatar(a, mode) {
  const id = a.block;
  const voice = mode === 'voice' || mode === 'mix';
  const text = mode === 'text' || mode === 'mix';
  const set = voice ? `
    <path d="M59 84 C59 32 141 32 141 84" fill="none" style="stroke:var(--set)" stroke-width="4" stroke-linecap="round"/>
    <rect x="51" y="73" width="14" height="27" rx="7" style="fill:var(--set)"/>
    <rect x="135" y="73" width="14" height="27" rx="7" style="fill:var(--set)"/>
    <rect x="49" y="80" width="3" height="13" rx="1.5" fill="currentColor" class="glow"/>
    <path d="M57 99 Q61 121 87 120" fill="none" style="stroke:var(--set)" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="89" cy="120" r="4" fill="currentColor" class="glow"/>` : '';
  const bubble = text ? `
    <g class="glow"><rect x="142" y="22" width="44" height="28" rx="10" fill="currentColor" opacity=".92"/><path d="M150 48 L146 58 L160 49z" fill="currentColor" opacity=".92"/>
    <circle cx="154" cy="36" r="2.8" fill="#fff"/><circle cx="164" cy="36" r="2.8" fill="#fff"/><circle cx="174" cy="36" r="2.8" fill="#fff"/></g>` : '';
  return `<svg viewBox="0 0 200 200" aria-hidden="true">
    <g class="orbit">
      <circle cx="100" cy="88" r="66" fill="none" stroke="currentColor" stroke-opacity=".22"/>
      <circle cx="100" cy="88" r="86" fill="none" stroke="currentColor" stroke-opacity=".16" stroke-dasharray="1 6" stroke-linecap="round"/>
      <circle cx="166" cy="88" r="3" fill="currentColor"/><circle cx="39" cy="53" r="2" fill="currentColor" opacity=".6"/>
    </g>
    <path d="M18 200 C22 170 54 152 86 147 L114 147 C146 152 178 170 182 200Z" fill="url(#bodyFill)"/>
    <path d="M24 196 C30 172 58 155 88 149 M112 149 C142 155 170 172 176 196" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1.2"/>
    <g class="head"><g transform="rotate(${a.tilt} 100 140)">
      <path d="M88 118 L88 150 Q100 156 112 150 L112 118Z" fill="url(#headFill)"/>
      <path d="${HEAD}" fill="url(#headFill)"/>
      <path d="${HEAD}" fill="url(#rim-${id})"/>
      <g clip-path="url(#headClip)" fill="none" stroke="currentColor" stroke-width="1">
        <path d="M56 56 Q100 46 144 56" stroke-opacity=".22"/><path d="M56 68 Q100 60 144 68" stroke-opacity=".12"/>
        <path d="M56 108 Q100 116 144 108" stroke-opacity=".14"/><path d="M56 121 Q100 131 144 121" stroke-opacity=".22"/>
      </g>
      <path d="${HEAD}" fill="none" stroke="currentColor" stroke-opacity=".4" stroke-width="1"/>
      <ellipse cx="85" cy="56" rx="11" ry="17" fill="#fff" opacity=".13"/>
      <rect x="66" y="79" width="68" height="10" rx="5" fill="url(#band-${id})" filter="url(#soft)" class="glow"/>
      <rect x="70" y="82.5" width="60" height="3" rx="1.5" fill="url(#band-${id})"/>
      ${set}
    </g></g>
    ${bubble}
    <g transform="translate(160 176) scale(.72)"><circle r="14" style="fill:var(--panel-2)" stroke="currentColor" stroke-width="1.4"/>
      <path d="${ICONS[a.icon]}" transform="translate(-12 -12)" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></g>
  </svg>`;
}

// Durum her değişimde yeni nesne olarak kurulur; mevcut nesneler değiştirilmez.
const initialModes = Object.fromEntries(AGENTS.map(a => [a.id, a.opts[0].k]));
let state = Object.freeze({ billing: 'yearly', support: 'std', branches: 1, modes: Object.freeze(initialModes), picks: Object.freeze([]), open: Object.freeze(BLOCKS.filter(b => b.open).map(b => b.id)) });
const setState = patch => { state = Object.freeze({ ...state, ...patch }); render(); };

const usd = n => '$' + fmt(Math.round(n));
const optOf = (a, k) => a.opts.find(o => o.k === k);
const picked = id => state.picks.find(p => p.id === id);
const isYearly = () => state.billing === 'yearly';
const isDirect = () => state.support === 'direct';
// listed: seçili destek modelinde aylık ödeme fiyatı; shown: ekranda görünen (yıllıksa indirimli).
const listed = n => n * (1 + SUPPORT_UPLIFT[state.support]);
const shown = n => isYearly() ? listed(n) * (1 - ANNUAL_DISCOUNT) : listed(n);
const firstClause = s => s.split(/[.;]/)[0];
const colorOf = a => BLOCKS.find(b => b.id === a.block).color;

function cardHtml(a) {
  const mode = state.modes[a.id];
  const o = optOf(a, mode);
  const p = picked(a.id);
  const on = Boolean(p && p.k === mode);
  const strike = isYearly() ? `<s class="num">${usd(listed(o.price))}</s>` : '';
  const opts = a.opts.length > 1 ? `<div class="opts" role="group" aria-label="${U.optLabel(a.name)}">${a.opts.map(x =>
    `<button type="button" id="opt-${a.id}-${x.k}" data-opt="${a.id}" data-k="${x.k}" aria-pressed="${x.k === mode}">${x.label}<small class="num">${usd(shown(x.price))}</small></button>`).join('')}</div>` : '';
  return `<article class="agent${on ? ' sel' : ''}" style="--cat:${colorOf(a)}">
    <div class="portrait">${avatar(a, mode)}</div>
    <div class="info">
      <span class="chip">${o.label}</span>
      <h4>${a.name}</h4>
      <p class="pain">${a.pain}</p>
      <div class="proof"><b class="num">${a.proof.v}</b><span>${a.proof.t}</span>${a.proof.sample ? `<span class="ex">${U.sample}</span>` : ''}</div>
      ${opts}
      <div class="pr"><span class="v num">${usd(shown(o.price))}</span><span class="per">${U.per}</span>${strike}</div>
      <button type="button" class="add" id="add-${a.id}" data-add="${a.id}" aria-pressed="${on}">${on ? U.inTeam : U.addTeam}</button>
    </div>
  </article>`;
}

export function blocksHtml() {
  return BLOCKS.map(b => {
    const all = AGENTS.filter(a => a.block === b.id);
    const from = Math.min(...all.flatMap(a => a.opts.map(o => shown(o.price))));
    const faces = all.map(a => `<span class="face">${avatar(a, null)}</span>`).join('');
    return `<details class="blk" id="blk-${b.id}" data-block="${b.id}" style="--cat:${b.color}"${state.open.includes(b.id) ? ' open' : ''}>
      <summary>
        <span class="faces" style="color:${b.color}">${faces}</span>
        <h3 class="bt">${b.title}</h3>
        <span class="tag">${b.tag}</span>
        <span class="meta">${U.blockMeta(all.length, usd(from))}</span>
        <span class="chev" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 6l5 5 5-5"/></svg></span>
      </summary>
      <div class="body"><div class="team">${all.map(cardHtml).join('')}</div></div>
    </details>`;
  }).join('');
}

// Yeniden çizimde mobildeki yatay kaydırma konumu korunur; yoksa karta dokununca liste başa döner.
function renderBlocks() {
  const host = document.getElementById('blocks');
  if (!host) return; // "Takımınızı kurun" bölümü kapalı (build-pricing.mjs → SHOW_TEAM)
  const scrolled = [...host.querySelectorAll('[data-block]')].map(b => [b.dataset.block, b.querySelector('.team').scrollLeft]);
  host.innerHTML = blocksHtml();
  scrolled.forEach(([id, left]) => { host.querySelector(`[data-block="${id}"] .team`).scrollLeft = left; });
}

// Tablo hücreleri: mobilde her hücrenin üstünde sütun etiketi görünür.
const ICON_TEXT = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z"/></svg>';
const ICON_VOICE = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M4 2.5l2 .5.8 3-1.5 1a7 7 0 0 0 3.7 3.7l1-1.5 3 .8.5 2c-.3 1-1.3 1.5-2.5 1.5A10 10 0 0 1 2.5 5c0-1.2.5-2.2 1.5-2.5z"/></svg>';
const kindIcon = label => label === U.written ? ICON_TEXT : label === U.voice ? ICON_VOICE : '';
const kindLabel = label => kindIcon(label) ? `<span class="kd">${kindIcon(label)}${label}</span>` : label;
// Sütun sınıfı: yazılı ve sesli sütunları ayrı renkte, göz satır boyunca sütunu kaybetmesin.
const colCls = label => label === U.written ? 'tx' : label === U.voice ? 'vc' : '';
const cell = (label, html, cls = '') => `<div class="c num ${colCls(label)} ${cls}" role="cell"><span class="lbl">${kindLabel(label)}</span>${html}</div>`;
// Fiyat hücresi aynı zamanda hesaplayıcının seçicisi: dokununca o asistan (o seçenekle) takıma girer ya da çıkar.
const isPicked = (id, k) => state.picks.some(p => p.id === id && p.k === k);
const priceCell = (a, o, label) => {
  const on = isPicked(a.id, o.k);
  const inner = `<b>${usd(shown(o.price))}</b><span class="per-s">${U.per}</span>${isYearly() ? `<span class="was">${usd(listed(o.price))}</span>` : ''}`;
  return cell(label, `<button type="button" class="pk" data-pick="${a.id}" data-k="${o.k}" aria-pressed="${on}" aria-label="${U.addLabel(a.name + (a.opts.length > 1 ? ' · ' + o.label : ''))}">${inner}<i aria-hidden="true">${on ? '✓' : '+'}</i></button>`,
    `${label === U.price ? 'pc span' : 'pc'}${on ? ' on' : ''}`);
};
const markCell = (label, v) => v === true ? cell(label, `<span class="yes" aria-label="${U.included}">✓</span>`)
  : v === false ? cell(label, `<span aria-label="${U.notIncluded}">—</span>`, 'no') : cell(label, v);
const nameCell = (n, d) => `<div class="nm" role="rowheader">${n}<small>${d}</small></div>`;
const group = (title, color, first) => `<div class="pt-g${first ? ' first' : ''}" role="row"><span class="dot" style="background:${color}"></span><span role="cell">${title}</span></div>`;
const row = (inner, cls = '') => `<div class="pt-row ${cls}" role="row">${inner}</div>`;
// Mobilde iki sütunda da dahil olan satır tek "✓ Yazılı ve sesli" hücresine iner.
const bothYes = r => r.t === true && r.v === true;
const mobCell = () => `<div class="c mob" role="cell"><span class="yes" style="font-size:15px">${U.both}</span></div>`;
const off = n => `<span class="yes">−${usd(shown(n))}<span class="per-s">${U.per}</span></span>`;

function agentRows(a) {
  const t = optOf(a, 'text'), v = optOf(a, 'voice');
  const pair = t && v ? row(nameCell(a.name, firstClause(t.ln)) + priceCell(a, t, U.written) + priceCell(a, v, U.voice)) : '';
  const rest = a.opts.filter(o => !(t && v) || (o !== t && o !== v));
  const label = o => a.opts.length > 1 ? `${a.name} · ${o.label}` : a.name;
  return pair + rest.map(o => row(nameCell(label(o), firstClause(o.ln)) + priceCell(a, o, U.price))).join('');
}

// Takım indirimleri kendi bloklarının sonunda durur.
const teamRow = {
  mkt: () => row(nameCell(U.mktTeam, U.mktTeamWho) + cell(U.price, off(MKT_TEAM_DISCOUNT), 'span'), 'deal'),
  sales: () => row(nameCell(U.trio, U.trioWho) + cell(U.written, off(TRIO_DISCOUNT.text)) + cell(U.voice, off(TRIO_DISCOUNT.voice)), 'deal')
};

function supportRow(r) {
  const on = r.support === state.support;
  const btn = `<button type="button" class="sup-pick" data-support="${r.support}" aria-pressed="${on}"><b>${r.both}</b><span>${on ? U.chosen : U.choose}</span></button>`;
  return row(nameCell(r.n, r.d) + cell(U.price, btn, 'span'), `sup${on ? ' hl' : ''}`);
}

function includedRow(r) {
  if (r.support) return supportRow(r);
  const cells = r.both ? cell(U.price, r.dim ? `<span class="muted">${r.both}</span>` : r.both, 'span')
    : markCell(U.written, r.t) + markCell(U.voice, r.v) + (bothYes(r) ? mobCell() : '');
  return row(nameCell(r.n, r.d) + cells, [bothYes(r) ? 'both' : '', r.hl ? 'hl' : ''].join(' '));
}

const headCol = (label, sub) => `<div class="c ${colCls(label)}" role="columnheader">${kindLabel(label)}<small>${sub}</small></div>`;

export function tableHtml() {
  const ctx = `${isYearly() ? U.annualDeal : U.monthlyDeal} · ${(isDirect() ? U.supDirect : U.supStd).toLowerCase()}`;
  const head = `<div class="pt-row pt-head" role="row"><div role="columnheader">${U.agent}<small class="ctx">${ctx}</small></div>${headCol(U.written, U.writtenSub)}${headCol(U.voice, U.voiceSub)}</div>`;
  const priced = BLOCKS.map((b, i) => group(b.title, b.color, i === 0)
    + AGENTS.filter(a => a.block === b.id).map(agentRows).join('') + (teamRow[b.id] ? teamRow[b.id]() : '')).join('');
  const incl = INCLUDED.map(g => group(g.group, 'var(--dim)', false) + g.rows.map(includedRow).join('')).join('');
  return head + priced + incl;
}

// Ödeme dönemi ve destek modeli seçicileri: hero'da ve tablonun üstünde aynı işaretleme.
const segBtn = (attr, val, cur, html) => `<button type="button" data-${attr}="${val}" aria-pressed="${val === cur}">${html}</button>`;
export function billingSeg() {
  return `<div class="seg" role="group" aria-label="${U.billing}">${segBtn('billing', 'yearly', state.billing, `${U.yearly}<span class="off">${U.yearlyOff}</span>`)}${segBtn('billing', 'monthly', state.billing, U.monthly)}</div>`;
}
export function supportSeg() {
  const two = (n, sub) => `${n}<small>${sub}</small>`;
  return `<div class="seg seg-sup" role="group" aria-label="${U.support}">${segBtn('support', 'std', state.support, two(U.supStd, U.supStdSub))}${segBtn('support', 'direct', state.support, two(U.supDirect, U.supDirectSub))}</div>`;
}
export function controlsHtml() {
  return `<div class="ctl"><span class="ctl-l">${U.billing}</span>${billingSeg()}</div><div class="ctl"><span class="ctl-l">${U.support}</span>${supportSeg()}</div>`;
}

export function noteText() {
  return U.note(isYearly(), isDirect());
}

function renderTable() {
  document.getElementById('priceTable').innerHTML = tableHtml();
  document.getElementById('ptNote').textContent = noteText();
}

// Hesaplayıcı çubuğu: seçilen asistanlar, şube sayısı ve aylık toplam.
// Toplam = (seçilenler − takım indirimleri) × (1 + ek şube başına %50), seçili taahhüt ve destek modeliyle.
export function quoteOf(picks, branches) {
  const items = picks.map(p => ({ a: byId[p.id], o: optOf(byId[p.id], p.k) }));
  const has = (id, k) => picks.some(p => p.id === id && (k === undefined || p.k === k));
  const trios = ['text', 'voice'].filter(ch => TRIO.every(id => has(id, ch)));
  const off = trios.reduce((n, ch) => n + TRIO_DISCOUNT[ch], 0) + (MKT_TEAM.every(id => has(id)) ? MKT_TEAM_DISCOUNT : 0);
  const one = shown(items.reduce((n, x) => n + x.o.price, 0) - off);
  return { items, off, total: one * (1 + BRANCH_DISCOUNT * (branches - 1)) };
}

function renderBar() {
  const bar = document.getElementById('tbar');
  if (!bar) return;
  const has = state.picks.length > 0;
  bar.hidden = !has;
  document.body.classList.toggle('has-team', has);
  if (!has) return;
  const { items, off, total } = quoteOf(state.picks, state.branches);
  document.getElementById('tbarNames').textContent = items.map(x => x.a.opts.length > 1 ? `${x.a.name} (${x.o.label.toLowerCase()})` : x.a.name).join(', ');
  document.getElementById('tbarNote').innerHTML = `${U.picked(items.length)}${off ? ` · <b>${U.trioApplied(usd(shown(off)))}</b>` : ''}`;
  document.getElementById('tbarBranches').textContent = state.branches;
  document.getElementById('tbarTotal').textContent = usd(total) + U.per;
  document.getElementById('tbarSub').textContent = `${isYearly() ? U.annualDeal : U.monthlyDeal} · ${U.perBranch(state.branches)}`;
}

export function faqHtml() {
  return FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
}

// Arama motorları ve yapay zekâ cevapları için yapılandırılmış veri (SSS + hizmet kataloğu).
export function structuredData() {
  const offers = AGENTS.flatMap(a => a.opts.map(o => ({
    '@type': 'Offer', name: a.opts.length > 1 ? `${a.name} (${o.label})` : a.name, description: o.ln,
    price: o.price, priceCurrency: 'USD',
    priceSpecification: { '@type': 'UnitPriceSpecification', price: o.price, priceCurrency: 'USD', unitCode: 'MON' }
  })));
  return [
    { '@context': 'https://schema.org', '@type': 'Service', name: U.ldName,
      provider: { '@type': 'Organization', name: 'STOAIX', url: 'https://stoaix.com' },
      serviceType: U.ldType, areaServed: ['TR', 'GB'],
      hasOfferCatalog: { '@type': 'OfferCatalog', name: U.ldCatalog, itemListElement: offers } },
    { '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ];
}

// Girişte gösterilen en temel üç başlangıç fiyatı
const starters = () => [
  { id: 'mkt1', k: 'a', name: U.metaAds, kind: null },
  { id: 'rec', k: 'text', name: U.receptionist, kind: U.written },
  { id: 'rec', k: 'voice', name: U.receptionist, kind: U.voice },
];

// home: ana sayfada kartların gideceği fiyat sayfası; iki fiyat da basılır, JS seçime göre gösterir.
export function startsHtml({ home = null } = {}) {
  return starters().map(x => {
    const a = AGENTS.find(g => g.id === x.id);
    const b = BLOCKS.find(g => g.id === a.block);
    const kind = x.kind ? `<span class="kd">${kindIcon(x.kind)}${x.kind}</span>` : '';
    const price = optOf(a, x.k).price;
    const both = home ? ` data-monthly="${usd(price)}" data-yearly="${usd(price * (1 - ANNUAL_DISCOUNT))}"` : '';
    return `<a class="st" href="${home ? home + '#h-prices' : '#h-prices'}" style="--cat:${b.color}"${home ? ` data-pricing-link="${home}"` : ''}>
      <span class="cat"><i></i>${b.title}</span>
      <span class="nm">${kind}${x.name}</span>
      <span class="from">${U.from}</span>
      <span class="v num"${both}>${usd(home ? price : shown(price))}<small>${U.per}</small></span>
    </a>`;
  }).join('');
}

// Bir butona basınca kart yeniden çizilir; klavye odağı aynı butonda kalsın.
function render() {
  const focused = document.activeElement && document.activeElement.id;
  document.querySelectorAll('[data-billing]').forEach(b => b.setAttribute('aria-pressed', b.dataset.billing === state.billing));
  document.querySelectorAll('.seg [data-support]').forEach(b => b.setAttribute('aria-pressed', b.dataset.support === state.support));
  const starts = document.getElementById('starts');
  if (starts) starts.innerHTML = startsHtml();
  renderTable();
  renderBlocks();
  renderBar();
  const back = focused && document.getElementById(focused);
  if (back && back !== document.activeElement) back.focus({ preventScroll: true });
}

function togglePick(id) {
  const k = state.modes[id];
  const cur = picked(id);
  const rest = state.picks.filter(p => p.id !== id);
  setState({ picks: Object.freeze(cur && cur.k === k ? rest : [...rest, { id, k }]) });
}

function chooseOpt(id, k) {
  const cur = picked(id);
  // Takımdaki asistanın seçeneği değişirse takımdaki kaydı da yeni seçeneğe taşınır.
  const picks = cur ? state.picks.map(p => p.id === id ? { id, k } : p) : state.picks;
  setState({ modes: Object.freeze({ ...state.modes, [id]: k }), picks: Object.freeze(picks) });
}

// Tema anahtarı ana sayfayla ortak: bir yerde seçilen tema öbüründe de geçerli.
function paintTheme() {
  const theme = document.documentElement.className.includes('bone') ? 'bone' : 'ink';
  document.querySelectorAll('[data-set-theme]').forEach(b => b.setAttribute('aria-pressed', b.dataset.setTheme === theme));
}

// Ana sayfadaki mobil menüyle aynı davranış (js/v2.js).
function mobileNav() {
  const menu = document.getElementById('mnav');
  const openBtn = document.querySelector('.nav-burger[aria-controls]');
  const close = () => {
    menu.classList.remove('open');
    menu.hidden = true;
    document.body.classList.remove('menu-open');
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn.focus();
  };
  openBtn.addEventListener('click', () => {
    menu.hidden = false;
    menu.classList.add('open');
    document.body.classList.add('menu-open');
    openBtn.setAttribute('aria-expanded', 'true');
    menu.querySelector('a, button').focus();
  });
  menu.addEventListener('click', e => {
    if (e.target.closest('[data-close]') || e.target.closest('a')) close();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) close();
  });
}

function init() {
  mobileNav();
  document.addEventListener('click', e => {
    const t = e.target;
    const add = t.closest('[data-add]'); if (add) return togglePick(add.dataset.add);
    const opt = t.closest('[data-opt]'); if (opt) return chooseOpt(opt.dataset.opt, opt.dataset.k);
    const bl = t.closest('[data-billing]'); if (bl) return setState({ billing: bl.dataset.billing });
    const sp = t.closest('[data-support]'); if (sp) return setState({ support: sp.dataset.support });
    const pk = t.closest('[data-pick]');
    if (pk) {
      const { pick: id, k } = pk.dataset;
      const picks = isPicked(id, k) ? state.picks.filter(p => !(p.id === id && p.k === k)) : [...state.picks, { id, k }];
      return setState({ picks: Object.freeze(picks) });
    }
    const br = t.closest('[data-branch]');
    if (br) return setState({ branches: Math.max(1, Math.min(20, state.branches + Number(br.dataset.branch))) });
    if (t.closest('[data-clear]')) return setState({ picks: Object.freeze([]), branches: 1 });
    const th = t.closest('[data-set-theme]');
    if (th) {
      document.documentElement.className = 'pal-' + th.dataset.setTheme;
      try { localStorage.setItem('stoaix.theme', th.dataset.setTheme); } catch (err) { /* yok say */ }
      paintTheme();
    }
    const lang = t.closest('[hreflang]');
    if (lang) {
      try {
        localStorage.setItem('stoaix-lang', lang.getAttribute('hreflang'));
        sessionStorage.setItem('stoaix-home-redirected', '1');
      } catch (err) { /* yok say */ }
    }
  });
  // Açık/kapalı blokları hatırla ki yeniden çizimde kapanmasın.
  document.addEventListener('toggle', e => {
    const blk = e.target.closest && e.target.closest('[data-block]');
    if (!blk) return;
    const id = blk.dataset.block;
    const open = blk.open ? [...new Set([...state.open, id])] : state.open.filter(x => x !== id);
    state = Object.freeze({ ...state, open: Object.freeze(open) });
  }, true);

  paintTheme();
  // Sayfa yıllıkla açılır; ana sayfada aylık seçildiyse aynı seçimle gelinir.
  if (new URLSearchParams(location.search).get('billing') === 'monthly') setState({ billing: 'monthly' });
}

/* SEO ürün sayfaları (tools/build-seo.mjs) fiyatı buradan okur; fiyat tek yerde kalır. */
export const PRICE_DATA = Object.freeze({
  agents: AGENTS_TR, trio: TRIO, trioDiscount: TRIO_DISCOUNT, annualDiscount: ANNUAL_DISCOUNT,
  includedMessages: INCLUDED_MESSAGES, includedMinutes: INCLUDED_MINUTES,
  branchDiscount: BRANCH_DISCOUNT, mktTeam: MKT_TEAM, mktTeamDiscount: MKT_TEAM_DISCOUNT, supportUplift: SUPPORT_UPLIFT,
  overage: { message: 0.04, minute: 0.15 },
});

if (typeof document !== 'undefined') {
  setLang(document.documentElement.lang);
  init();
}
