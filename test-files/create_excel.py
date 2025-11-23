import pandas as pd

# Create sample instruction data
data = [
    {
        'Departman': 'İnsan Kaynakları',
        'Başlık': 'Personel Devam Takibi',
        'Açıklama': 'Çalışanların devam durumunun nasıl takip edileceği',
        'İçerik': '''Personel devam takibi için aşağıdaki adımlar izlenmelidir:

1) Her sabah 09:00'da devamsızlık listesi kontrol edilir
2) Devamsız personel için gerekli izin belgeleri talep edilir  
3) Aylık devam raporları hazırlanır''',
        'Geçerlilik Tarihi': '2024-12-31',
        'Etiketler': 'insan-kaynaklari,devam-takibi'
    },
    {
        'Departman': 'IT Departmanı',
        'Başlık': 'Veri Güvenliği',
        'Açıklama': 'Şirket verilerinin güvenliği için alınacak önlemler',
        'İçerik': '''Veri güvenliği için:
• Güçlü şifreler kullanılmalı
• Veri yedeklemeleri düzenli yapılmalı
• Güvenlik duvarları aktif tutulmalı
• Çalışanlar düzenli eğitim almalı''',
        'Geçerlilik Tarihi': '2024-12-31',
        'Etiketler': 'it,güvenlik,veri'
    },
    {
        'Departman': 'Muhasebe',
        'Başlık': 'Fatura İşlemleri',
        'Açıklama': 'Şirket fatura süreçlerinin yönetimi',
        'İçerik': '''Fatura işlemleri aşağıdaki şekilde yürütülür:

1. Gelen faturalar kontrol edilir
2. Fatura bilgileri sisteme girilir
3. Ödeme onayı alınır
4. Ödemeler yapılır''',
        'Geçerlilik Tarihi': '2024-12-31',
        'Etiketler': 'muhasebe,fatura,ödeme'
    }
]

# Create DataFrame
df = pd.DataFrame(data)

# Save to Excel file
df.to_excel('/Users/ibrahimarslan/Desktop/onlinetalimatlar/test-files/sample-instructions.xlsx', index=False)

print("Excel file created successfully!")
print(f"File saved to: /Users/ibrahimarslan/Desktop/onlinetalimatlar/test-files/sample-instructions.xlsx")