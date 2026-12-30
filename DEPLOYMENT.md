# Projeyi Yayınlama Rehberi (Deployment Guide)

Bu projeyi internette yayınlamak ve herkesle paylaşmak için en kolay ve hızlı yöntem **Vercel** kullanmaktır. Vercel, Next.js'in yaratıcıları tarafından geliştirilmiştir ve bu proje için en uygun platformdur.

## 1. Hazırlık

Öncelikle projenizin çalışması için gerekli olan API anahtarını ayarlamamız gerekiyor.

### Güvenlik Uyarısı
API anahtarı kodda ya da bu belgede **asla** yazılmaz. Anahtar yalnızca sunucuda okunan `GEMINI_API_KEY` ortam değişkeninde durur. Adı `NEXT_PUBLIC_` ile başlamaz, çünkü o önek değeri tarayıcıya gönderir ve siteyi açan herkes anahtarı görebilir. Yapay zekâ çağrıları `src/app/api/*` altındaki sunucu route'larından yapılır.

## 2. Vercel ile Yayınlama (Adım Adım)

### Adım 1: GitHub'a Yükleme
Eğer projeniz henüz GitHub'a yüklü değilse:
1. GitHub'da yeni bir "Repository" oluşturun.
2. Kodlarınızı bu repository'ye gönderin.

### Adım 2: Vercel Hesabı
1. [vercel.com](https://vercel.com) adresine gidin.
2. "Sign Up" diyerek GitHub hesabınızla giriş yapın.

### Adım 3: Projeyi İçe Aktarma (Import)
1. Vercel panosunda "Add New..." -> "Project" butonuna tıklayın.
2. GitHub listenizden `okuma-arkadasim` projesini seçin ve "Import" butonuna basın.

### Adım 4: Ayarlar ve API Anahtarı
Bu adım **ÇOK ÖNEMLİDİR**. Daha önce `NEXT_PUBLIC_GEMINI_API_KEY` tanımladıysanız onu silin.

1. "Configure Project" ekranında **Environment Variables** bölümünü açın.
2. Aşağıdaki bilgileri girin:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: Google AI Studio'dan aldığınız anahtar (buraya, belgeye değil, sadece Vercel'e yazın)
3. "Add" butonuna basın.

### Adım 5: Deploy
1. "Deploy" butonuna basın.
2. Vercel, projenizi otomatik olarak derleyecek ve yayınlayacaktır.
3. İşlem bittiğinde size `.vercel.app` uzantılı bir link verecektir. Bu linki herkesle paylaşabilirsiniz! 🚀

## 3. Yerel Çalışma (Local Development)

Kendi bilgisayarınızda çalışmaya devam etmek için:
1. Proje ana dizininde `.env.local` adında bir dosya oluşturun.
2. İçine şunu yazın:
   ```
   GEMINI_API_KEY=anahtariniz_buraya
   ```
3. Dosyayı kaydedin. Artık `npm run dev` komutuyla sorunsuz çalışabilirsiniz.
