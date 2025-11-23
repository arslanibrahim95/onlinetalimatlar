import os
from docx import Document
from docx.shared import Inches

# Create a new Word document
doc = Document()

# Add title
doc.add_heading('İş Güvenliği Talimatı', 0)

# Add introduction
doc.add_paragraph('Bu talimat, çalışanların iş güvenliği kurallarına uygun hareket etmelerini sağlamak amacıyla hazırlanmıştır.')

# Add main sections
doc.add_heading('1. Genel Amaç', level=1)
doc.add_paragraph('İş sağlığı ve güvenliği kurallarının uygulanmasını sağlamak, kaza ve meslek hastalıklarını önlemektir.')

doc.add_heading('2. Kapsam', level=1)
doc.add_paragraph('Bu talimat tüm çalışanlar için geçerlidir.')

doc.add_heading('3. Sorumlular', level=1)
p = doc.add_paragraph()
p.add_run('• İş Güvenliği Uzmanı\n')
p.add_run('• Departman Müdürleri\n')
p.add_run('• Tüm Çalışanlar')

doc.add_heading('4. Uygulama Adımları', level=1)

doc.add_heading('4.1 Kişisel Koruyucu Donanım', level=2)
doc.add_paragraph('Tüm çalışanlar uygun kişisel koruyucu donanım (KKD) kullanmalıdır.')

doc.add_heading('4.2 Acil Durum Prosedürleri', level=2)
doc.add_paragraph('Acil durumlarda aşağıdaki adımlar izlenmelidir:')
p = doc.add_paragraph()
p.add_run('1. Hemen güvenli bir alana geçin\n')
p.add_run('2. Yetkilileri bilgilendirin\n')
p.add_run('3. Acil durum ekibini arayın')

doc.add_heading('5. Eğitim', level=1)
doc.add_paragraph('Tüm çalışanlar düzenli olarak iş güvenliği eğitimi almalıdır.')

doc.add_heading('6. Geçerlilik', level=1)
doc.add_paragraph('Bu talimat 31 Aralık 2024 tarihine kadar geçerlidir.')

# Save the document
doc.save('/Users/ibrahimarslan/Desktop/onlinetalimatlar/test-files/sample-instruction.docx')

print("Word document created successfully!")
print(f"File saved to: /Users/ibrahimarslan/Desktop/onlinetalimatlar/test-files/sample-instruction.docx")