# Kalan işler

Yeni oturumda önce burayı oku. Biten işi sil. Son güncelleme: 28 Aralık 2026

- Site: https://cybers.studio, panel: https://admin.cybers.studio (mailine kod gelir)
- Ziyaretçi sayıları: Cloudflare > Observability > Analytics > Web analytics

**Neredeyiz:** Site, panel ve kargo canlıda. Sıradaki adım iyzico başvurusu.

## 1. iyzico

- [ ] (Ata) Başvur: şahıs şirketi, kaydın sahibi adına (ad ve vergi no sitenin satıcı bilgilerinde). Onay gelince Claude'a haber ver
- [ ] (Ata) Anahtarları Cloudflare'e gizli değişken olarak gir (sohbete ya da depoya değil)
- [ ] (Claude) Önce test anahtarlarıyla dene: başarılı, başarısız, yarıda kalan ödeme, iade
- [ ] (Claude) Müşteri ödeyip sayfayı kapatırsa sipariş kaybolmasın: süresi dolan siparişi bırakmadan önce iyzico'ya sor ya da bildirimini (webhook) kullan
- [ ] (Claude) Siparişleri sitede aç, Shopier yönlendirmesini kaldır (`NEXT_PUBLIC_ORDERS_OPEN`)
- [ ] (Claude) KVKK ve gizlilik metinlerine siparişler açılınca tekrar bak
- [ ] (Birlikte) Küçük tutarlı gerçek bir alışveriş ve iade

## 2. İlk sipariş gelince

- [ ] (Ata) Basit Kargo'ya bakiye yükle, kod üretince ücret oradan düşer
- [ ] (Claude) İlk gerçek gönderiyi izle: fiyat, etiket, takip no, takip linki, "Cybers Studio" markası

## 3. Cevap beklenenler

- [ ] (Ata) ETBİS: muhasebeciye sor, basit usulde kayıt gerekiyor mu? Gerekiyorsa e-Devlet'ten kaydol
- [ ] (Ata) Shopier'in ürün izni: API 403 veriyor, destek maili atıldı. O zamana kadar Shopier'de satılanın stoğu panelden elle düşülür
- [ ] (Claude) İzin gelince: stok iki yönlü eşitlensin, Shopier'e eklenen ürün siteye de gelsin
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
- Takip linki (`lib/shipping.ts`): PTT hariç. Basit Kargo da alıcıya WhatsApp mesajı atar
