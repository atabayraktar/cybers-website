# Kalan işler

Yeni oturumda önce burayı oku. Biten işi sil. Son güncelleme: 1 Ocak 2027

- Site: https://cybers.studio, panel: https://admin.cybers.studio (mailine kod gelir)
- Ziyaretçi sayıları: Cloudflare > Observability > Analytics > Web analytics

**Neredeyiz:** Site, panel, kargo ve Shopier eşitlemesi canlıda, Claude'da bekleyen iş yok. Sıradaki adım Ata'nın iyzico başvurusu; onay gelince buradan devam.

## 1. iyzico

- [ ] (Ata) Başvur: şahıs şirketi, kaydın sahibi adına (ad ve vergi no sitenin satıcı bilgilerinde). Onay gelince Claude'a haber ver
- [ ] (Ata) Anahtarları Cloudflare'e gizli değişken olarak gir (sohbete ya da depoya değil)
- [ ] (Claude) Önce test anahtarlarıyla dene: başarılı, başarısız, yarıda kalan ödeme, iade
- [ ] (Claude) Müşteri ödeyip sayfayı kapatırsa sipariş kaybolmasın: süresi dolan siparişi bırakmadan önce iyzico'ya sor ya da bildirimini (webhook) kullan
- [ ] (Claude) Siparişleri sitede aç, Shopier yönlendirmesini kaldır (`NEXT_PUBLIC_ORDERS_OPEN`)
- [ ] (Claude) KVKK ve gizlilik metinlerine siparişler açılınca tekrar bak

## 2. Test siparişi (birlikte)

iyzico canlı anahtarlarla bağlanınca yapılır, ETBİS'i beklemez. Kargo gerçek gönderiyle hiç denenmedi, ilk deneme bu.

- [ ] (Ata) Siteden ucuz bir ürünü gerçek kartla al
- [ ] (Ata) Basit Kargo'ya bakiye yükle (HepsiJET yaklaşık 108 TL), panelden kargo kodu ve etiket al, paketi kendine ya da bir arkadaşına yolla
- [ ] (Claude) İzle: sipariş ve stok, fiyat listesi, etiket, takip no, takip linki, mailler, "teslim edildi"ye geçiş, "Cybers Studio" markası
- [ ] (Ata) Paketi alana WhatsApp mesajı geldi mi, hangi adla geldi, bak
- [ ] (Birlikte) İade kodunu ve iyzico'dan para iadesini dene

## 3. Cevap beklenenler

- [ ] (Ata) ETBİS: muhasebeciye sor, basit usulde kayıt gerekiyor mu? Gerekiyorsa e-Devlet'ten kaydol
- [ ] (Ata) Panelden ilk yeni ürünü ekleyince 1-2 dakika sonra Shopier'de görünüyor mu, bak (canlıda henüz denenmedi)
- [ ] (Ata) Instagram, TikTok, Gmail ve Shopier adreslerindeki "atelier" değişince haber ver, Claude linkleri güncellesin

## Bilmek gerekenler

- Hosting Cloudflare Workers Paid (OpenNext, D1, KV), aylık en az 5 $. Yayın: `npm run deploy`, tablo değişikliği: `npm run db:live`
- `content/*.json` canlı veritabanının kopyası, her yayında üstüne yazılır: elle düzenleme
- GitHub deposu herkese açık: şifre, anahtar ve müşteri verisi girmez
- Panele girebilen mailler Cloudflare'deki `ADMIN_EMAILS` gizli değişkeninde
- iyzico bağlanana kadar canlıda gerçekmiş gibi görünen sipariş alınmaz
- "KDV dahil" yazısı kalıyor. 3 ve üzeri üründe %15 indirim (`lib/cart/calc.ts`), ücretsiz kargo sınırı indirimsiz tutara bakar
- Yedek her pazartesi 06:00, 60 gün saklanır; geri yükleme `npm run db:restore`
- DNS'teki google-site-verification kaydı silinmemeli
- Kargo (`lib/server/cargo.ts`): gönderim HepsiJET, iade Sürat, kutu 30x20x20. Durum yarım saatte bir sorulur, webhook imzasız olduğu için kullanılmıyor. Basit Kargo'daki "Cybers Studio" markası silinirse kod alınamaz
- Shopier (`lib/server/shopier.ts`): dakikada bir bakılır, iki mağaza aynı tutulur: stok, fiyat, ad, ölçü, açıklama, fotoğraf, kategori, eklenen ve silinen ürün. İki sınır: Shopier'in API'si fotoğraf sildirmiyor (panelden çıkarılan fotoğraf orada kalır), panelde açılan yeni kategori Shopier'de de elle açılmalı. Shopier mağazası kapatılacaksa önce Cloudflare'deki `SHOPIER_TOKEN` silinmeli, yoksa ürünler siteden de silinebilir
- Takip linki (`lib/shipping.ts`): PTT hariç. Basit Kargo da alıcıya WhatsApp mesajı atar
