## Amaç
Platformun tüm ana sayfalarında (Dashboard, Talimatlar, Yeni Talimat, Çalışanlar, Toplu Yükleme, Tenants, Users, Settings) kurumsal, tutarlı ve modern bir UI standardı oluşturmak.

## Standart Bileşenler
- PageHeader: Sayfa başlığı, alt başlık, birincil CTA
- SearchBar: Full-width arama alanı, ikonlu, focus-ring
- InstructionCard / Generic ListCard: Kart temelli listeleme (border, rounded-xl, hover)
- EmptyState: Boş durum mesajı + CTA
- Skeleton: Yüklenme anı için iskelet ekranları

## Tasarım Token’ları
- Spacing: `gap-4/6`, `px-6 py-4`
- Tipografi: `text-base`, `text-lg`, `font-semibold`
- Görsel: `border`, `rounded-xl`, `shadow-sm`, `hover:bg-gray-50`
- Renkler: `text-slate-*`, `bg-slate-*`

## Teknik İlkeler
- Next.js App Router uyumlu JSX patch’leri
- Tailwind v3 sınıfları; yeni CSS dosyası yok
- Backend/API mantarına dokunmadan sadece UI refaktörü
- Erişilebilirlik: focus görünürlüğü, kontrast ve tıklanabilir alanlar
- İkonlar: `lucide-react`; inline SVG gerekirse `xmlns="http://www.w3.org/2000/svg"`

## Sayfa Bazlı Plan
### Talimatlar (src/app/dashboard/instructions/page.tsx)
- Mevcut düzen PageHeader + SearchBar + grid kart ile uyumlu (tamamlandı)
- Liste görünümü için List mode’da tablo header ve satır hover iyileştirmeleri (gerekirse)

### Talimat Detay (src/app/dashboard/instructions/[id]/page.tsx)
- Header butonları (Geri, Paylaş, Yazdır) görsel tutarlılık
- İçerik bölgesi: `prose` tipografi ve `print:` sınıfları ile uyum

### Yeni Talimat (src/app/dashboard/instructions/new/page.tsx)
- PageHeader + form alanlarında `grid gap-4` ve `Input/Label` hizalaması
- Form CTA: birincil buton + ikincil (iptal)

### Toplu Yükleme (src/app/dashboard/bulk-upload/page.tsx)
- PageHeader standart (kısmen mevcut)
- Adım göstergesi (progress steps) düzeni: `grid` ve token’larla sadeleştirme
- Özet ve uyarı kutuları: `bg-*`, `border-*`, `rounded-lg` tutarlılık

### Departmanlar (src/app/dashboard/departments/page.tsx)
- PageHeader (entegre edildi)
- Tablo satırları: hover ve tipografi tutarlılığı

### Çalışanlar (src/app/dashboard/employees/*)
- Listeleme: Generic ListCard veya tablo modunda tutarlılık
- Arama/filtre: SearchBar ve filter chip’ler

### Tenants / Users / Settings
- PageHeader + içeriğe uygun CTA
- Formlar: `grid gap-4`, tutarlı Input/Label/Helper

## Uygulama Adımları
1. Ortak bileşen kütüphanesini yerleştir (PageHeader, SearchBar, EmptyState, Skeleton)
2. Her sayfada başlık/CTA’yı PageHeader’a taşı
3. Arama alanlarını SearchBar’a geçir
4. Listeleyen bölümleri kart/tablo standartlarına çek
5. Boş durum ve yüklenme anı için EmptyState/Skeleton kullan
6. Mobil uyumluluk ve grid responsivity kontrol et

## Doğrulama
- Dev sunucuda her sayfayı açarak görsel ve davranış testleri
- Derlenen CSS’te utility sınıflarının varlığı
- Lint çalıştırma ve kritik hataları temizleme (ör. `react/no-unescaped-entities`)

## Çıktılar
- Sayfa bazlı JSX patch’leri (drop-in)
- Yeni/var olan UI bileşenlerinin kullanımıyla tutarlı görünüm
- Erişilebilir ve mobil uyumlu kurumsal arayüz

## Notlar
- Veri alanları ve backend rotaları değişmeyecek
- Tasarım minimal ve enterprise-grade kalacak
- Gerekli yerlerde inline ikon yerine `lucide-react` tercih edilecek