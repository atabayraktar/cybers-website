# Kalan işler

Yeni oturumda önce burayı oku. Biten işi buradan sil, `PLAN.md` içinde işaretle (kararlar ve bitenler orada).
Son güncelleme: 28 Aralık 2026

- Site: https://cybers.studio
- Panel: https://admin.cybers.studio (mailine kod gelir)
- Ziyaretçi sayıları: Cloudflare > Observability > Analytics > Web analytics > cybers.studio

**Neredeyiz:** Site ve panel canlıda, yarım kalan iş yok. Dışarıdan beklenenler: Shopier'in izin cevabı, Basit Kargo anahtarı ve bakiyesi, muhasebecinin ETBİS cevabı. Kargo yayına alınınca sıradaki adım iyzico başvurusu.

## ETBİS

- [ ] (Ata) Muhasebeciye sor: basit usulde ETBİS kaydı gerekiyor mu? Gerekiyorsa e-Devlet'ten kaydol

## Kargo

Basit Kargo kodu hazır (`lib/server/cargo.ts`): panelde siparişten fiyat, kargo kodu, etiket, iptal. Durum yarım saatte bir sorulur; yola çıkınca müşteriye mail gider, teslim edilince sipariş kapanır, paket geri dönerse atölyeye mail gelir.

Ata:

- [ ] Basit Kargo > Entegrasyonlar > API > Yeni Token Üret; sonra proje klasöründe `npx wrangler secret put BASITKARGO_TOKEN` (token sohbete yazılmaz)
- [ ] Basit Kargo'ya bakiye yükle, kod üretince ücret oradan düşer

Claude:

- [ ] Yayına al: `npm run db:live`, canlı içerikte kargo ve iade bilgileri, `npm run deploy`
- [ ] Anahtar girilince gerçek yanıtla dene: fiyat listesi, ilk gerçek gönderi, etiket. Takip linki yanıtta varsa maile ve hesabım sayfasına ekle (dokümanda bulunamadı)

Cayma iadesinde iade kodu Basit Kargo panelinden alınır (İade / Değişim, Sürat Kargo) ve müşteriye maille gönderilir.

## iyzico

Önce kargo ve iade bilgileri dolsun, iyzico siteyi inceliyor.

Ata:

- [ ] iyzico'ya başvur: şahıs şirketi, kaydın sahibi adına (ad ve vergi no sitenin satıcı bilgilerinde)
- [ ] Onay gelince Claude'a haber ver, anahtarların nereye girileceğini söylesin (sohbete ya da depoya değil, Cloudflare'e gizli değişken olarak)

Claude:

- [ ] Önce test anahtarlarıyla dene: başarılı, başarısız, yarıda kalan ödeme, iade
- [ ] Müşteri ödeyip sayfayı kapatırsa siparişin kaybolmamasını sağla
- [ ] Siparişleri sitede aç, Shopier yönlendirmesini kaldır (sipariş notu alanı hazır, son kontrol adımında; o zaman görünür)

Birlikte:

- [ ] Küçük tutarlı gerçek bir alışveriş ve iade yap

## Shopier

Ürün API'si 403 veriyor. Ata destek mailini attı, cevap bekleniyor. O zamana kadar Shopier'de satılan ürünün stoğu panelden elle düşülür.

İzin gelince (Claude):

- [ ] Stok eşitleme: birinde satılınca diğerinde de düşsün
- [ ] Shopier'e eklenen yeni ürün siteye de gelsin
