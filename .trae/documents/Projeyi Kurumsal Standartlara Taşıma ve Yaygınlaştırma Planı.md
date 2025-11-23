## Amaç
Talimat Platformu’nu görsel tutarlılık, erişilebilirlik, performans ve bakım kolaylığı açısından kurumsal standarda taşımak; mevcut iyileştirmeleri tüm sayfalara yaygınlaştırmak ve teknik borçları azaltmak.

## UI Standardizasyonu
- PageHeader: Başlık, alt başlık, birincil CTA
- SearchBar: Full-width arama, ikon, focus görünürlüğü
- List/Kart: Border, rounded-xl, hover/focus; tutarlı spacing ve tipografi
- EmptyState: Anlamlı mesaj + yönlendirici CTA
- Skeleton: Yüklenme esnasında iskelet ekranlar

## Tasarım Token’ları
- Spacing: `gap-4/6`, container `px-6 py-4`
- Tipografi: `text-base`, `text-lg`, `font-semibold`
- Görsel: `border`, `rounded-xl`, `shadow-sm`, `hover:bg-gray-50`
- Renkler: `text-slate-*`, `bg-slate-*`

## Sayfa Bazlı Uygulama
### Dashboard (`src/app/dashboard/page.tsx`)
- Header’ı PageHeader ile hizala
- CTA butonlarını sadeleştir; gereksiz sınıfları azalt
- Grafik alanları için EmptyState/Skeleton ekle

### Employees
- Liste sayfası (`src/app/dashboard/employees/page.tsx`): PageHeader, grid/tablo tutarlılığı, EmptyState
- Yeni çalışan (`src/app/dashboard/employees/new/page.tsx`): Form layout `grid gap-4`, tutarlı Label/Input

### Bulk Upload (`src/app/dashboard/bulk-upload/page.tsx`)
- PageHeader tam entegrasyon
- Progress steps görsel standarda çekme (token’lar ile)
- Özet/uyarı kutuları: `bg-*`, `border-*`, `rounded-lg` tutarlılığı

### Readlogs / Stats / Login / Signup
- PageHeader + EmptyState/Skeleton entegrasyonu
- Tablo/listelerde hover, tipografi ve spacing standardı

## Erişilebilirlik ve Mobil
- Focus state’leri görünür hale getir
- Mobil grid responsivity: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`
- Uzun başlık/metinlerde `line-clamp` kullanımı

## Lint ve Tip İyileştirmeleri
- `no-explicit-any`: `instruction-formatter.ts`, `instruction-parser.ts` için uygun tipler
- `no-empty-object-type`: `ui/input.tsx` interface düzeltmesi
- Test dosyalarında `require` → ES module `import` dönüşümü (veya test özel ESLint override)
- `react/no-unescaped-entities`: kalan apostrof ve özel karakterlerin entity’e çevrilmesi

## Performans ve Repo Hijyeni
- Büyük dosyalar: `public/uploads/**` versiyon kontrolü dışında tutulmalı
- `.gitignore` güncellemesi ve mevcut yüklü içeriklerin temizlenmesi (gerekiyorsa Git LFS değerlendirmesi)

## Next.js Teknik İyileştirmeler
- Middleware → Proxy uyarısını ele al: Next 16’daki yeni `proxy` yaklaşımına geçiş
- Ortam değişkenleri ve logging’i prod modunda sadeleştirme

## Git Push Çözümü
- SSH anahtar kurulum: Key oluştur, GitHub’a ekle, remote’u `git@github.com:...` yap, `git push -u origin main`
- Alternatif HTTPS + PAT: Repo scope’lu token ile remote’u güncelle ve push
- Gerekirse büyük dosyalar için Git LFS değerlendirmesi

## Doğrulama
- Dev sunucuda tüm sayfaları açarak görsel/etkileşim testleri
- Derlenen CSS’te Tailwind utility varlığı
- Lint çalıştırma ve raporların temizlenmesi

## Çıktılar
- Sayfa bazlı JSX patch’leri (drop-in)
- Ortak bileşenlerin yaygın kullanımı
- Erişilebilir ve mobil uyumlu kurumsal arayüzler

Onay verdiğinde bu planı adım adım uygulayıp her adımdan sonra dev’de doğrulayacağım ve ilerlemeyi raporlayacağım.