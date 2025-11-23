## Amaç
Git push işlemlerini güvenli şekilde çalıştırmak için GitHub Personal Access Token (PAT) giriş noktasını hazırlamak ve ardından push’u doğrulamak.

## Yöntemler
- macOS Anahtar Zinciri (osxkeychain) ile etkileşimli giriş: İlk push’ta terminal kullanıcı adı/parola ister; parola alanına PAT girilir.
- Kalıcı kimlik bilgisi dosyası (credential store): `~/.git-credentials` dosyasına URL formatında PAT kaydedilir.
- GitHub CLI (gh): Tarayıcı üzerinden yetkilendirme veya PAT ile giriş.

## Uygulama Adımları (Önerilen: osxkeychain veya credential store)
### Seçenek A — osxkeychain (kolay ve güvenli)
1. Yardımcıyı etkinleştir: `git config --global credential.helper osxkeychain`
2. Push tetikle: `git push -u origin main`
3. İstendiğinde:
   - Username: GitHub kullanıcı adın
   - Password: PAT (token değerini parola alanına gir)

### Seçenek B — credential store (manuel dosya düzenleme)
1. Yardımcıyı etkinleştir: `git config --global credential.helper store`
2. Dosyayı oluştur/aç: `~/.git-credentials`
3. Şu satırı ekle (token’ı chat’e yazma, dosyaya kendin gir):
   - `https://<github-username>:<PAT>@github.com`
4. Doğrula: `git push -u origin main`

### Seçenek C — GitHub CLI
1. `gh auth login`
2. Host: GitHub.com → Protocol: HTTPS → Authenticate: paste PAT
3. Doğrula: `git push -u origin main`

## Notlar ve Güvenlik
- PAT’i hiçbir zaman sohbet penceresine yazma;
- Dosyaya yazacaksanız `~/.git-credentials` yalnızca yerel makinede saklanır.
- SSH alternatifini isterseniz anahtar kurup `git@github.com:...` kullanabiliriz.

## Doğrulama
- `git remote -v` ile origin doğrulama
- `git push -u origin main` başarı; ardından `git log -n 3` ile son commitler

Onayla: Hangi yöntemi kullanmak istiyorsun? Onaya göre gerekli yapılandırmayı hızlıca uygulayıp senin PAT’i yerel ortamda girmeni sağlayacağım ve push’u doğrulayacağım.