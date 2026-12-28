# Yol haritası

Kararlar ve bitenler burada. Sadece kalan işler: `KALANLAR.md`, yeni oturumda önce onu oku. Biten işi burada işaretle, oradan sil.
Son güncelleme: 27 Aralık 2026

**Şu an neredeyiz:** Site https://cybers.studio, panel https://admin.cybers.studio (mail koduyla giriş). Üyelik, ürünler, yazılar, siparişler ve stok veritabanında. Panelde kaydedilen değişiklik yeniden yayınlamadan siteye geçer. Sırada: Shopier stok eşitleme (403 çözülünce), sonra kargo.

## Kararlar

- Hosting: **Cloudflare Workers Paid**, aylık en az 5 $. Domain `cybers.studio` (ad sunucuları zaten Cloudflare'de).
- Mağaza `cybers.studio`, panel `admin.cybers.studio`.
- Next.js, `@opennextjs/cloudflare` ile çalışacak.
- Veritabanı D1, panelden eklenen fotoğraflar ve hazır sayfalar KV, fotoğraf boyutlandırma Cloudflare Images (ayda 5.000 ücretsiz), mail Cloudflare Email Service. `content/*.json` artık kopya: `npm run deploy` canlıdan çeker, elle düzenlenmez.
- "KDV dahil" yazısı kalıyor. GitHub deposu herkese açık kalıyor: şifre, anahtar ve müşteri verisi depoya girmez.
- 3 ve üzeri üründe %15 indirim (Shopier'deki gibi), panelden değişir. Hesap tek yerde: `cartTotal` (`lib/cart/calc.ts`). Ücretsiz kargo sınırı indirimsiz tutara bakar.
- iyzico bağlanana kadar canlıda gerçekmiş gibi görünen sipariş alınmaz.

## 1. Hosting ve domain

- [x] (Ata) Cloudflare'de Workers Paid paketini aç
- [x] (Ata) Bilgisayarda `npx wrangler login` ile giriş yap
- [x] Next 16.5.3
- [x] OpenNext ve wrangler kurulumu; yayınlama `npm run deploy`
- [x] Panel Workers'ta çalışıyor (`sharp`, dosyaya yazma ve yayınla düğmesi kalktı)
- [x] Hız ayarlarını koru: hazır boyutlu görseller, paylaşım görselleri, önbellek başlıkları
- [x] Geçici `workers.dev` adresinde dene
- [x] `cybers.studio` bağlı, `www` ve `http` oraya yönleniyor
- [x] Ödeme açılana kadar ödeme sayfası Shopier'e yönlendiriyor (`NEXT_PUBLIC_ORDERS_OPEN`)
- [x] Site adresi her yerde `cybers.studio`; Firebase projesi silindi
- [x] Lighthouse yeniden ölçüldü

## 2. Gerçek arka taraf

- [x] D1 tabloları (`migrations/`)
- [x] İçerik veritabanında; eski ürün görselleri projede, yeniler KV'de
- [x] Üyelik: kayıt, giriş, mail kodu, şifremi unuttum, adresler, hesabı silme; şifreler sadece hash olarak; deneme sınırı (`lib/server/account.ts`, tablo değişikliği `migrations/`, uygulama `npm run db:live`)
- [x] Örnek siparişler, sahte giriş ve kart kaydetme kaldırıldı
- [x] Sipariş: fiyat ve stok sunucuda hesaplanır, üyesiz sipariş de olur
- [ ] Shopier API'si ürünlere 403 veriyor; destek maili atıldı, cevap bekleniyor
- [x] Stok: ödeme sırasında 30 dakika ayırma, aynı tek parça iki kişiye satılamaz
- [ ] Shopier ile stok eşitleme (sitede satılınca Shopier'de, orada satılınca sitede düşer); önce Shopier API'sinin buna izin verdiğini doğrula
- [x] Mail: üyelik doğrulama, sipariş alındı, kargoya verildi; atölyeye "yeni sipariş" ve "iade gerekiyor"
- [x] `admin.cybers.studio`: sadece `ADMIN_EMAILS` gizli ayarındaki adreslere kod gider (`npx wrangler secret put ADMIN_EMAILS`)
- [x] Panel: ürün, stok, sipariş durumu, etkinlik, yazılar, fotoğraf yükleme; telefondan kullanılır
- [x] Panelde üye listesi
- [x] KVKK ve gizlilik metinleri üyeliğe göre güncellendi (siparişler gelince tekrar bak)
- [x] Haftalık yedek: pazartesi 06:00, 60 gün saklanır (`worker.mjs`, `lib/server/backup.ts`). Liste ve geri yükleme: `npm run db:restore`. D1 ayrıca 30 gün geriye dönebiliyor
- [x] Testler: aynı ürünü aynı anda alma, başkasının siparişini görememe, panelin dışarıya kapalı olması

## 3. Kargo

- [x] Kargo başvurusu (Basit Kargo). Gönderim HepsiJET (4 desiye kadar 107,91 TL), iade Sürat (HepsiJET iade almıyor), müşteriye 110 TL, 2.500 TL üzeri ücretsiz, iade adresi atölye, kutu 30x20x20
- [x] API kodu: gönderi oluşturma, etiket, takip no, müşteriye takip maili (`lib/server/cargo.ts`). Webhook imzasız olduğu için kullanılmıyor, durum yarım saatte bir sorulur
- [x] İade kodu panelden, müşteriye maille; siparişler sayfasında Basit Kargo bakiyesi
- [x] Takip linki yola çıktı mailinde ve hesabım sayfasında (PTT hariç)
- [ ] Bakiye (ilk siparişte) ve ilk gerçek gönderiyle deneme
- [x] Teslimat ve iade metinlerindeki boşlukları doldur

## 4. iyzico

- [ ] (Ata) Başvuru: site kendi domaininde ve yasal sayfalar dolu olunca. Şirket, kaydın sahibi adına
- [ ] Önce test (sandbox) anahtarlarıyla dene: başarılı, başarısız, yarıda kalan ödeme, iade
- [ ] Müşteri ödeyip sayfayı kapatırsa: süresi dolan siparişi bırakmadan önce iyzico'ya sor ya da iyzico bildirimi (webhook) kullan
- [ ] Gerçek anahtarları Cloudflare'de gizli değişken olarak gir, küçük tutarlı gerçek bir alışveriş ve iade yap

## 5. Açılış

- [ ] (Ata) ETBİS: basit usulde gerekli mi, muhasebeciye sor; gerekiyorsa kaydol
- [x] Google Search Console: `cybers.studio` eklendi, sitemap gönderildi (cyber's Google hesabı; DNS'teki google-site-verification kaydı silinmemeli)
- [x] Google İşletme Profili'nde site adresi `cybers.studio`
- [x] Çerezsiz ziyaretçi istatistiği: Cloudflare Web Analytics, kodu Cloudflare kendisi ekliyor (panelde Analytics > Web analytics)
