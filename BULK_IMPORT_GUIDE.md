# Toplu Talimat İçe Aktarma Kullanım Kılavuzu

## Desteklenen Dosya Formatları

### 1. Excel Dosyaları (.xlsx, .xls)
Excel dosyaları otomatik olarak alan eşleştirme ile işlenir. Aşağıdaki alan adlarını kullanabilirsiniz:

#### Türkçe Alan Adları:
- **Kod** / **Talimat Kodu** / **No** → Talimat kodu (TAL-001 formatında)
- **Başlık** / **Konu** / **Talimat Başlığı** → Talimat başlığı
- **İçerik** / **Açıklama** / **Detay** → Talimat içeriği
- **Departman** / **Bölüm** / **Birim** → Departman adı
- **Çalışan** / **Personel** / **Sorumlu** → Çalışan adı
- **Geçerlilik Tarihi** / **Bitiş Tarihi** → Geçerlilik tarihi (YYYY-AA-GG)
- **Öncelik** / **Önem** / **Aciliyet** → Öncelik (Yüksek/Orta/Düşük)
- **Durum** / **Statü** → Durum (active/draft/archived)
- **Etiketler** / **Tag** → Virgülle ayrılmış etiketler
- **Kategori** / **Sınıf** / **Tip** → Kategori adı

#### Örnek Excel Şablonu:
```
Kod      | Başlık            | İçerik                    | Departman | Öncelik
TAL-001  | Güvenlik Talimatı | Acil çıkışları kullan... | Üretim    | Yüksek
TAL-002  | Temizlik Talimatı | Çalışma alanını temiz... | Tümü      | Orta
```

### 2. Word Dosyaları (.docx)
Word dosyalarından yapılandırılmış metin çıkarımı yapılır.

#### Format Örneği:
```
TAL-001: Güvenlik Talimatı
İçerik: Tüm personel acil çıkışları kullanmalıdır.
Departman: Üretim
Çalışan: Ahmet Yılmaz
Geçerlilik Tarihi: 2024-12-31
Öncelik: Yüksek

TAL-002: Temizlik Talimatı
İçerik: Çalışma alanları her gün temizlenmelidir.
Departman: Tümü
Öncelik: Orta
```

### 3. PDF Dosyaları (.pdf)
PDF dosyalarından da yapılandırılmış metin çıkarımı yapılır. Word formatına benzer şekilde düzenlenmiş olmalıdır.

## İçe Aktarma Süreci

### 1. Dosya Seçimi
- Excel, Word veya PDF dosyası seçin
- Maksimum 1000 talimat desteklenir
- Dosya boyutu 10MB ile sınırlıdır

### 2. Alan Eşleştirme (Sadece Excel)
- Sistem otomatik olarak alan eşleştirmesi yapar
- Gerekirse eşleştirmeleri manuel olarak düzenleyebilirsiniz
- "Atla" seçeneği ile bazı alanları dışlayabilirsiniz

### 3. Veri Doğrulama
Sistem aşağıdaki doğrulamaları otomatik olarak yapar:
- **Zorunlu alanlar**: Kod ve Başlık
- **Kod formatı**: TAL-001 şeklinde olmalı
- **Tarih formatı**: YYYY-AA-GG
- **Öncelik değerleri**: Yüksek, Orta, Düşük
- **Uzunluk sınırları**: Başlık (200), İçerik (5000) karakter

### 4. Önizleme ve Onay
- Verileri yüklemeden önce önizleyebilirsiniz
- Hatalar ve uyarılar görüntülenir
- Başarılı, başarısız ve ek bilgi içeren kayıtlar gösterilir

### 5. İçe Aktarma ve Raporlama
- Toplu işlem 10'lu gruplar halinde yapılır
- İlerleme çubuğu ile durum takibi
- Detaylı içe aktarma raporu indirilebilir

## Örnek Dosyalar

### Örnek Excel Dosyası
Aşağıdaki içerikle bir Excel dosyası oluşturabilirsiniz:

```csv
Kod,Başlık,İçerik,Departman,Çalışan,Geçerlilik Tarihi,Öncelik
TAL-001,Güvenlik Talimatı,"Tüm personel acil çıkışları kullanmalıdır. Acil durumda sakin kalın ve yönlendirmelere uyun.",Üretim,Ahmet Yılmaz,2024-12-31,Yüksek
TAL-002,Temizlik Talimatı,"Çalışma alanları her gün temizlenmeli, ekipmanlar düzenli tutulmalıdır.",Tümü,,2024-12-31,Orta
TAL-003,Kalite Kontrol,"Ürünler paketleme öncesi kalite kontrolünden geçmelidir.",Kalite,Merve Demir,2024-12-31,Yüksek
```

### Örnek Word Dosyası
```
TAL-001: Güvenlik Talimatı
İçerik: Tüm personel acil çıkışları kullanmalıdır. Acil durumda sakin kalın ve yönlendirmelere uyun.
Departman: Üretim
Çalışan: Ahmet Yılmaz
Geçerlilik Tarihi: 2024-12-31
Öncelik: Yüksek
Durum: active
Etiketler: güvenlik, acil, prosedür

TAL-002: Temizlik Talimatı  
İçerik: Çalışma alanları her gün temizlenmeli, ekipmanlar düzenli tutulmalıdır.
Departman: Tümü
Öncelik: Orta
Durum: draft
```

## Hata Giderme

### Yaygın Hatalar ve Çözümleri

1. **"Kod formatı TAL-001 şeklinde olmalıdır"**
   - Kod alanını TAL-001, TAL-002 vb. formatında girin
   - Otomatik kod oluşturma için kod alanını boş bırakabilirsiniz

2. **"Geçerli bir tarih formatı girin"**
   - Tarihleri YYYY-AA-GG formatında girin
   - Örnek: 2024-12-31

3. **"Bu toplu yüklemede kod tekrar ediyor"**
   - Aynı Excel dosyasında tekrar eden kodlar olmamalı
   - Sistemde zaten var olan kodları kontrol edin

4. **"Departman bulunamadı"**
   - Önceden tanımlı departman adlarını kullanın
   - Yeni departmanlar sistem yöneticisi tarafından tanımlanmalı

### İpuçları

- Büyük miktarda veri içe aktarırken küçük test dosyalarıyla başlayın
- Alan adlarını Türkçe veya İngilizce kullanabilirsiniz
- Otomatik alan eşleştirme çoğu durumda doğru çalışır
- Hataları düzeltmek için Excel dosyasını düzenleyip tekrar yükleyebilirsiniz
- İçe aktarma raporunu saklayarak ileride referans olarak kullanabilirsiniz