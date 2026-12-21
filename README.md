# GoDiGo — Official Website
Tek sayfalı, framework ve harici script gerektirmeyen Türkçe butik seyahat sitesi. 
- **index.html**: HTML, CSS, JavaScript ve içerik ayarları tek dosyada.
- **assets/**: orijinal yüklenen logo, portre ve seyahat fotoğrafları; web için optimize edilmiş banner video ve lisanslı yerel fontlar. Tüm medya göreli yollarla yüklenir. Video orijinalinin optimize edilmiş sürümü 65 saniye, 960×540 H.264, yaklaşık 10 MB.
- Yerel önizleme: index.html dosyasını açın veya `python -m http.server 8000` çalıştırıp localhost:8000 adresine gidin.
- Siteyi GitHub Pages'e yayınlamak için Settings → Pages → Deploy from a branch → main → / (root) → Save. Bu işlem henüz yapılmadı.

## İçerik güncelleme (index.html)
Dosyanın sonundaki `site-config` JSON alanı gerçek içerikleri tutar. Metin ve verileri doğrudan buradan yönetin. `trips` boş bırakıldı; hiçbir gerçek olmayan gezi yayınlanmaz. Onaylı kayıtların alanları:
`slug, name, destination, dateStart, dateEnd, duration, capacity, price, description, cover, program:[{title,description}], experiences, included, excluded, gallery:[{src,alt}], approved:true`.
Tarih ISO YYYY-MM-DD, kapasite pozitif tamsayı, görsel alanları assets içindeki dosya adlarıdır. Geçerli ve onaylı kayıtlar kart, destinasyon filtresi ve gezi programı dialogunu oluşturur.
`founder.story`: tam, özgün hikâye paragrafları.
`testimonials`: paylaşım izni ve doğrulama sonrası `{name,trip,quote,approved:true,consent:true}`.

## Yayından önce eksik bilgiler
- Gerçek geziler ve koşulları; gezi programları, fiyat, kapasite, uygunluk.
- Tam kuruluş hikâyesi ve varsa kullanımı onaylı fotoğraf/katılımcı yorumları.
- WhatsApp, e-posta ve Instagram. `contact` altındaki alanlar onaylı adres girilene kadar gizlidir; hayalî bağlantılar kullanılmaz.
- Rezervasyon formu: doğrulanmış HTTPS backend endpoint ve gizlilik/aydınlatma URL'si olmadan kapalıdır. Backend gerçek talebi kaydetmeli, sunucu tarafı doğrulama, kötüye kullanım önleme, uygun veri saklama ve gerekiyorsa CORS sağlamalıdır. 2xx yanıt yalnızca başarılı alım sonrası dönmelidir. Ödeme bağlantısı ve gerçek rezervasyon işlemi dahil değildir.
- Alan adı belli olduğunda canonical, Open Graph mutlak görsel URL'si ve sitemap yapılandırılmalıdır.
- Tarayıcı/cihaz doğrulaması, erişilebilirlik ve performans denetimi yapılmalıdır. Statik HTML, bağlantı, varlık ve JS sözdizimi testleri yapıldı; Chromium bu ortamda çalışmadığından tarayıcı testi tamamlanamadı.
