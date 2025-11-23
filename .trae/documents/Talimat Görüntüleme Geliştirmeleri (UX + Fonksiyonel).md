## Amaç
Talimat görüntüleme deneyimini kurumsal seviyeye taşımak: okunabilirlik, eylemler, yazdırma, doğrulama ve performans.

## Mevcut Durum
- Detay sayfası: `src/app/dashboard/instructions/[id]/page.tsx` (header, geri, paylaş, yazdır; yükleme ve bulunamadı durumları)
- Okuma sayfası (kamuya açık): `src/app/read/[id]/page.tsx` (okuma/OTP doğrulama akışı; kartlar, badge’ler)
- Yazdırma stilleri: `src/app/globals.css` içinde `print:` sınıfları mevcut
- İçerik kaynakları: API `instruction` alanları (`code`, `title`, `htmlBody`, `contentHtml`, `departments`, `createdAt`)

## Geliştirme Planı
### İçerik Sunumu
- İçeriği `prose prose-slate` ile sarmalayarak tipografiyi kurumsal hale getir
- `htmlBody/contentHtml` güvenli render: mevcut `instruction-formatter`/sanitize yardımcılarını kullan
- Uzun içeriklerde `line-clamp` ve section başlıkları için tutarlı spacing

### Eylem Çubuğu
- Aksiyonlar: QR Kod, Paylaş, PDF İndir, Kopyala (kod/bağlantı)
- Erişilebilirlik: `aria-label`, klavye odak görünürlüğü; buton durumları

### Metadata ve Bilgi Bloğu
- Kod, departman(lar), oluşturulma tarihi, versiyon (varsa) ve kategori
- Görsel rozetler ve bilgi satırları

### Yazdırma Deneyimi
- Yazdırma modunda header gizleme (mevcut `print:hidden`), içerik konteynerini beyaz zemin ve kenarlıkla sunma
- Tablo ve başlıkların kesilmesini engelleyen sınıfların tutarlılığı

### Okuma/Doğrulama (Public Read)
- OTP doğrulama bileşeniyle sorunsuz akış
- “Okudum” onayı: başarılı/başarısız geri bildirim
- Progress/feedback göstergeleri (Alert, Progress, Skeleton)

### Yükleme/Boş Durumlar
- Skeleton loader’lar ekle (detay gövdesi ve metadata)
- Boş durum mesajları ve yönlendirici CTA

### Performans ve Prefetch
- Link prefetch ve hafif caching
- Görsellerde lazy-load

### Test ve Güvenlik
- Sanitization için test ekleri (örnek HTML) ve XSS koruması
- Erişilebilirlik kontrolleri (fokus halkaları, kontrast)

## Uygulama Adımları (Kod)
- `src/app/dashboard/instructions/[id]/page.tsx`: içerik gövdesini `prose` ile sarmala; eylem çubuğu ve metadata bloğunu düzenle; yazdırma sınıflarını tutarlı hale getir; skeleton ve hata yakalayıcı ekle
- `src/app/read/[id]/page.tsx`: OTP/okuma akışında geri bildirim ve yazdırma optimizasyonu; tipografi ve spacing iyileştirmeleri
- Gerekirse küçük, yeniden kullanılabilir bileşenler:
  - `src/components/instructions/InstructionContent.tsx` (sanitization + `prose`)
  - `src/components/instructions/InstructionActionBar.tsx` (QR/Paylaş/İndir/Kopyala)
  - `src/components/instructions/InstructionMeta.tsx` (kod/departman/tarih)

## Doğrulama
- Dev sunucuda `/dashboard/instructions/[id]` ve `/read/[id]` açarak görsel/etkileşim testleri
- Yazdırma önizlemesi ile kontrol
- Lint ve testleri çalıştırma; kritik uyarıları temizleme

## Çıktılar
- Drop-in JSX patch’leri, yeni küçük UI bileşenleri
- Erişilebilir, yazdırılabilir ve mobil uyumlu talimat görüntüleme

Onayla: Bu planla ilerleyip ilgili dosyalara patch’leri uygulayayım ve dev’de doğrulayım.