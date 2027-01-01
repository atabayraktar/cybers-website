# Kalan işler

Yeni oturumda önce burayı oku. Biten işi sil. Son güncelleme: 1 Ocak 2027

- Site: https://cybers.studio, panel: https://admin.cybers.studio (mailine kod gelir)
- Ziyaretçi sayıları: Cloudflare > Observability > Analytics > Web analytics

**Neredeyiz:** Site, panel ve kargo canlıda. Shopier ürün izni geldi, eşitlemenin kodu hazır ve testli ama henüz yayında değil (bölüm 0). Ondan sonra sıradaki adım Ata'nın iyzico başvurusu.

## 0. Shopier eşitlemesini yayınla

- [ ] (Claude) Sırayla: `npm run db:live`, `npm run deploy`, sonra `SHOPIER_TOKEN`'ı Cloudflare'e gizli değişken olarak gir
- [ ] (Claude) İlk çalışmayı izle: 18 parça (Shopier'de satılmış) ve 16 parça (Shopier'den silinmiş) sitede tükendi olacak, 21 yeni charm beşer beşer gelecek. Sonra bu bölümü sil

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
- Shopier (`lib/server/shopier.ts`): 5 dakikada bir bakılır, stok iki yönlü eşitlenir, yeni ürün siteye gelir. Fiyat, ad ve yazı eşitlenmez; panelde eklenen ürün Shopier'e gitmez. Shopier'den silinen parça sitede bir kez tükendi olur, panelden geri açılabilir. Panelden silinen ürün geri gelmez
- Takip linki (`lib/shipping.ts`): PTT hariç. Basit Kargo da alıcıya WhatsApp mesajı atar
