# Yol haritası

Bu dosya kaldığımız yeri tutar. Yeni oturumda önce burayı oku, biten işi işaretle.
Son güncelleme: 27 Aralık 2026

**Şu an neredeyiz:** Site https://cybers.studio adresinde. Gerçek üyelik yayında (D1 + mail kodu). Sipariş ve stok kodu hazır (`lib/server/orders.ts`), yayına alınmadan önce `npm run db:live` ve `npm run db:seed -- --remote` çalışmalı. Sırada: sayfaları ve paneli veritabanına bağlamak, sonra `admin.cybers.studio`.

## Kararlar

- Hosting: **Cloudflare Workers Paid**, aylık en az 5 $. Domain `cybers.studio` (ad sunucuları zaten Cloudflare'de).
- Mağaza `cybers.studio`, panel `admin.cybers.studio`.
- Next.js, `@opennextjs/cloudflare` ile çalışacak.
- Veritabanı D1, görseller R2, mail Cloudflare Email Service.
- "KDV dahil" yazısı kalıyor. GitHub deposu herkese açık kalıyor: şifre, anahtar ve müşteri verisi depoya girmez.
- iyzico bağlanana kadar canlıda gerçekmiş gibi görünen sipariş alınmaz.

## 1. Hosting ve domain

- [x] (Ata) Cloudflare'de Workers Paid paketini aç
- [x] (Ata) Bilgisayarda `npx wrangler login` ile giriş yap
- [x] Next 16.5.3
- [x] OpenNext ve wrangler kurulumu; yayınlama `npm run deploy`
- [ ] 2. aşamada, panelle birlikte: Workers'ta çalışmayanları değiştir: `sharp`, dosyaya yazma (`lib/admin/files.ts`), `child_process` (yayınla düğmesi)
- [ ] 2. aşamada: panel dosyaları (`*.local.ts`) giriş sistemi gelene kadar sadece `npm run dev`de var. Adaptörde Next 16 `proxy` desteği deneysel, admin yönlendirmesini gerçek ortamda dene
- [x] Hız ayarlarını koru: hazır boyutlu görseller, paylaşım görselleri, önbellek başlıkları
- [x] Geçici `workers.dev` adresinde dene
- [x] `cybers.studio` bağlı, `www` ve `http` oraya yönleniyor
- [x] Ödeme açılana kadar ödeme sayfası Shopier'e yönlendiriyor (`NEXT_PUBLIC_ORDERS_OPEN`)
- [x] Site adresi her yerde `cybers.studio`; Firebase projesi silindi
- [x] Lighthouse yeniden ölçüldü

## 2. Gerçek arka taraf

- [ ] D1 tabloları: üye, oturum, adres, ürün, kategori, etkinlik, site ayarı, sipariş, sipariş kalemi, stok hareketi
- [ ] `content/*.json` içeriğini veritabanına, ürün görsellerini R2'ye taşı
- [x] Üyelik: kayıt, giriş, mail kodu, şifremi unuttum, adresler, hesabı silme; şifreler sadece hash olarak; deneme sınırı (`lib/server/account.ts`, tablo değişikliği `migrations/`, uygulama `npm run db:live`)
- [x] Örnek siparişler, sahte giriş ve kart kaydetme kaldırıldı
- [x] Sipariş: fiyat ve stok sunucuda hesaplanır, üyesiz sipariş de olur
- [ ] Shopier API'si ürünlere 403 veriyor; Shopier'den erişim istenmeli
- [x] Stok: ödeme sırasında 30 dakika ayırma, aynı tek parça iki kişiye satılamaz
- [ ] Shopier ile stok eşitleme (sitede satılınca Shopier'de, orada satılınca sitede düşer); önce Shopier API'sinin buna izin verdiğini doğrula
- [x] Mail: üyelik doğrulama, sipariş alındı, kargoya verildi; atölyeye "yeni sipariş" ve "iade gerekiyor"
- [ ] `admin.cybers.studio`: Cloudflare Access ile sadece izinli mailler girer, sunucu da ayrıca kontrol eder
- [ ] Panel: ürün, stok, sipariş durumu, üyeler, etkinlik, yazılar, görsel yükleme; telefondan kullanılır; kaydedince canlıya geçer
- [x] KVKK ve gizlilik metinleri üyeliğe göre güncellendi (siparişler gelince tekrar bak)
- [ ] Haftalık yedek (D1 ayrıca 30 gün geriye dönebiliyor)
- [ ] Testler: aynı ürünü aynı anda alma, başkasının siparişini görememe, panelin dışarıya kapalı olması

## 3. Kargo

- [ ] (Ata) Kargo başvurusu; iade adresi, iade kargosu ve anlaşma kodu, kargo ücreti (şu an 90 TL geçici)
- [ ] API: gönderi oluşturma, etiket, takip no, müşteriye takip maili
- [ ] Teslimat ve iade metinlerindeki boşlukları doldur

## 4. iyzico

- [ ] (Ata) Başvuru: site kendi domaininde ve yasal sayfalar dolu olunca. Şirket, kaydın sahibi adına
- [ ] Önce test (sandbox) anahtarlarıyla dene: başarılı, başarısız, yarıda kalan ödeme, iade
- [ ] Müşteri ödeyip sayfayı kapatırsa: süresi dolan siparişi bırakmadan önce iyzico'ya sor ya da iyzico bildirimi (webhook) kullan
- [ ] Gerçek anahtarları Cloudflare'de gizli değişken olarak gir, küçük tutarlı gerçek bir alışveriş ve iade yap

## 5. Açılış

- [ ] (Ata) ETBİS: basit usulde gerekli mi, muhasebeciye sor; gerekiyorsa kaydol
- [ ] Google Search Console: `cybers.studio` ekle, sitemap gönder
- [ ] İsteğe bağlı: çerezsiz ziyaretçi istatistiği (Cloudflare Web Analytics)
