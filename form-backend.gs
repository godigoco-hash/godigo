// GoDiGo — Google Apps Script e-posta altyapısı.
// Bu kodu godigo.co@gmail.com hesabına ait yeni Apps Script projesindeki Code.gs dosyasına yapıştırın.
// Web uygulaması olarak yayımlayın: çalıştıran = ben; erişim = herkes.

const RECIPIENT = 'godigo.co@gmail.com';
const MAX_PER_DAY = 40;
const TRIPS = Object.freeze({
  '': 'Genel bilgi',
  'milano-isvicre-torino-ocak-2027': 'Milano, Torino & İsviçre',
  'lapland-subat-2027': 'Lapland',
  'bali-mart-2027': 'Bali',
  'amalfi-mayis-2026': 'Amalfi Kıyıları (yeni tarih talebi)',
  'swiss-bernina-mayis-2026': 'Swiss Peaks · Bernina Express (yeni tarih talebi)',
  'japan-kasim-2026': 'Japonya (yeni tarih talebi)',
  'portekiz': 'Portekiz (tarih açıklanacak)',
  'izlanda': 'İzlanda (tarih açıklanacak)'
});

function reply_(ok, code) {
  return ContentService.createTextOutput(JSON.stringify({ok: ok, code: code}))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return reply_(true, 'ready');
}

function doPost(e) {
  const p = e && e.parameter || {};
  const clean = (key, max) => typeof p[key] === 'string' && p[key].length <= max ? p[key].trim() : null;
  if (p.website) return reply_(false, 'spam');
  const name = clean('name', 120);
  const email = clean('email', 200);
  const phone = clean('phone', 40);
  const trip = clean('gezi', 100);
  const participants = clean('participants', 3);
  const message = clean('message', 2000);
  if (!name || !email || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ||
      phone === null || message === null || trip === null ||
      !Object.prototype.hasOwnProperty.call(TRIPS, trip) ||
      !participants || !/^\d+$/.test(participants) ||
      Number(participants) < 1 || Number(participants) > 100) {
    return reply_(false, 'invalid');
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return reply_(false, 'busy');
  try {
    const cache = CacheService.getScriptCache();
    const digest = Utilities.base64EncodeWebSafe(Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256, email.toLowerCase(), Utilities.Charset.UTF_8));
    const key = 'recent_' + digest;
    if (cache.get(key)) return reply_(false, 'rate_limit');

    const props = PropertiesService.getScriptProperties();
    const day = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyy-MM-dd');
    const oldDay = props.getProperty('send_day');
    const count = oldDay === day ? Number(props.getProperty('send_count') || '0') : 0;
    if (count >= MAX_PER_DAY || MailApp.getRemainingDailyQuota() < 1) {
      return reply_(false, 'quota');
    }
    const date = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'dd.MM.yyyy HH:mm');
    const body = [
      'GoDiGo web sitesinden yeni bir gezi bilgi talebi.',
      '', 'Talep tarihi (Türkiye): ' + date,
      'Ad soyad: ' + name,
      'E-posta: ' + email,
      'Telefon: ' + (phone || 'Belirtilmedi'),
      'Gezi: ' + TRIPS[trip],
      'Katılımcı sayısı: ' + participants,
      'Mesaj: ' + (message || 'Belirtilmedi'),
      '', 'Bu bir bilgi talebidir; kesin rezervasyon değildir.'
    ].join('\n');
    MailApp.sendEmail({
      to: RECIPIENT,
      subject: 'GoDiGo | Yeni gezi talebi: ' + TRIPS[trip],
      body: body,
      replyTo: email,
      name: 'GoDiGo Web Sitesi'
    });
    props.setProperties({send_day: day, send_count: String(count + 1)});
    cache.put(key, '1', 120);
    return reply_(true, 'sent');
  } catch (_) {
    return reply_(false, 'send_failed');
  } finally {
    lock.releaseLock();
  }
}
