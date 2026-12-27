# Kalan işler

Yeni oturumda önce burayı oku. Biten işi buradan sil, `PLAN.md` içinde işaretle (kararlar ve bitenler orada).
Son güncelleme: 27 Aralık 2026

- Site: https://cybers.studio
- Panel: https://admin.cybers.studio (mailine kod gelir)
- Ziyaretçi sayıları: Cloudflare > Observability > Analytics > Web analytics > cybers.studio

**Neredeyiz:** Site ve panel canlıda, yarım kalan iş yok. Dışarıdan beklenenler: Shopier'in izin cevabı, kargo başvurusu, muhasebecinin ETBİS cevabı. Sıradaki adım kargo.

## ETBİS

- [ ] (Ata) Muhasebeciye sor: basit usulde ETBİS kaydı gerekiyor mu? Gerekiyorsa e-Devlet'ten kaydol

## Kargo

Ata:

- [ ] Basit Kargo'ya (ya da seçilecek firmaya) başvur, API erişimi iste
- [ ] Şu bilgileri Claude'a ver:
  - gerçek kargo ücreti (sitede şu an geçici olarak 90 TL yazıyor)
  - iade adresi
  - iade kargo firması ve anlaşma kodu
  - 2.500 TL üzeri ücretsiz kargo kalsın mı

Claude:

- [ ] Teslimat ve iade sayfalarındaki boşlukları doldur
- [ ] Kargo API'sini bağla: gönderi, etiket, takip no, müşteriye otomatik takip maili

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
