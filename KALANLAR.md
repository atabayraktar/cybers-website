# Kalan işler

Yeni oturumda önce burayı oku. Biten işi buradan sil, `PLAN.md` içinde işaretle (kararlar ve bitenler orada).
Son güncelleme: 28 Aralık 2026

- Site: https://cybers.studio
- Panel: https://admin.cybers.studio (mailine kod gelir)
- Ziyaretçi sayıları: Cloudflare > Observability > Analytics > Web analytics > cybers.studio

**Neredeyiz:** Site ve panel canlıda, yarım kalan iş yok. Dışarıdan beklenenler: Shopier'in izin cevabı, muhasebecinin ETBİS cevabı. Kargo canlıda, sıradaki adım iyzico başvurusu.

## ETBİS

- [ ] (Ata) Muhasebeciye sor: basit usulde ETBİS kaydı gerekiyor mu? Gerekiyorsa e-Devlet'ten kaydol

## Kargo

Basit Kargo canlıda (`lib/server/cargo.ts`): panelde siparişten fiyat, kargo kodu, etiket, iptal. Durum yarım saatte bir sorulur; yola çıkınca müşteriye mail gider, teslim edilince sipariş kapanır, paket geri dönerse atölyeye mail gelir.

Teslim edilen siparişte "iade kodu oluştur" Sürat Kargo kodu alır ve müşteriye mail atar. Anahtar Cloudflare'de (`BASITKARGO_TOKEN`).

Takip linki yola çıktı mailinde ve hesabım sayfasında (`lib/shipping.ts`): HepsiJET, Sürat, Yurtiçi, Aras, Kolay Gelsin. PTT'nin numarayla açılan sayfası yok, orada sadece numara yazar. Basit Kargo da paket yola çıkınca müşteriye WhatsApp'tan takip linki atıyor (SMS değil). Siparişler orada "Cybers Studio" markasıyla açılır (`BRAND_ID`, `lib/server/cargo.ts`); marka silinirse kod alınamaz.

Siteden ilk sipariş gelince:

- [ ] (Ata) Basit Kargo'ya bakiye yükle, kod üretince ücret oradan düşer
- [ ] (Claude) İlk gerçek gönderiyi izle: fiyat listesi, etiket, takip no, takip linki gerçek numarayla açılıyor mu

## iyzico

Kargo ve iade bilgileri dolu, başvurulabilir; iyzico siteyi inceliyor.

Ata:

- [ ] iyzico'ya başvur: şahıs şirketi, kaydın sahibi adına (ad ve vergi no sitenin satıcı bilgilerinde)
- [ ] Onay gelince Claude'a haber ver, anahtarların nereye girileceğini söylesin (sohbete ya da depoya değil, Cloudflare'e gizli değişken olarak)

Claude:

- [ ] Önce test anahtarlarıyla dene: başarılı, başarısız, yarıda kalan ödeme, iade
- [ ] Müşteri ödeyip sayfayı kapatırsa siparişin kaybolmamasını sağla
- [ ] Siparişleri sitede aç, Shopier yönlendirmesini kaldır (sipariş notu alanı hazır, son kontrol adımında; o zaman görünür)

Birlikte:

- [ ] Küçük tutarlı gerçek bir alışveriş ve iade yap

## İsim

- [ ] (Ata) Instagram, TikTok, Gmail ve Shopier adreslerindeki "atelier" değişince haber ver
- [ ] (Claude) O zaman linkleri panelden ve koddan güncelle

## Shopier

Ürün API'si 403 veriyor. Ata destek mailini attı, cevap bekleniyor. O zamana kadar Shopier'de satılan ürünün stoğu panelden elle düşülür.

İzin gelince (Claude):

- [ ] Stok eşitleme: birinde satılınca diğerinde de düşsün
- [ ] Shopier'e eklenen yeni ürün siteye de gelsin
