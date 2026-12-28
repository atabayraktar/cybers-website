import type { SiteData } from "@/lib/api/types";
import { sellerRows } from "@/lib/seller";

export type LegalDoc = {
  slug: string;
  title: string;
  /** Line breaks in `body` are kept. */
  sections: { heading: string; body: string }[];
};

// Drafts written against the Mesafeli Sözleşmeler Yönetmeliği as in force since 01.01.2026.
// Seller and delivery details come from the panel (ayarlar). Have a lawyer read them before the shop goes live.
export function legalDocs({ seller: SELLER, delivery: DELIVERY }: SiteData): LegalDoc[] {
  const seller = sellerRows(SELLER)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");

  const shipping = `Siparişler ${DELIVERY.dispatch} içinde ${DELIVERY.carrier} ile kargoya verilir. Kargoya verildikten sonra tahmini teslim süresi ${DELIVERY.standard}. Teslimat her durumda siparişten itibaren en geç 30 gün içinde yapılır.`;
  const fees =
    "Kargo ücreti ve varsa ücretsiz kargo koşulu, ödemeden önce teslimat adımında ve sipariş özetinde gösterilir.";
  const withdrawal =
    "Alıcı, ürünü teslim aldığı günden itibaren 14 gün içinde gerekçe göstermeden ve cezai şart ödemeden sözleşmeden cayabilir. Cayma hakkı teslimattan önce de kullanılabilir.";
  const howToWithdraw = `Süre dolmadan ${SELLER.email} adresine ad soyad, sipariş numarası ve cayma isteğini içeren bir e-posta göndermek yeterlidir. Ürün, bildirimden itibaren 14 gün içinde şu adrese geri gönderilir: ${SELLER.returnAddress}.`;
  const returnCost = `İade için öngörülen taşıyıcı: ${DELIVERY.returnCarrier}. Bu taşıyıcıyla yapılan cayma iadelerinde kargo ücretini satıcı karşılar.`;
  const refund =
    "Teslimat ücreti dahil tahsil edilen tüm tutar, ürünün öngörülen taşıyıcıya teslim edildiği tarihten itibaren 14 gün içinde, ödemede kullanılan karta tek seferde iade edilir. Başka bir taşıyıcı kullanılırsa süre ürünün satıcıya ulaştığı gün başlar. Teslimattan önce cayılırsa süre bildirimin satıcıya ulaştığı gün başlar. Tutarın karta yansıma süresi bankaya göre değişebilir.";
  const exceptions =
    "Alıcının isteğine veya kişisel ihtiyacına göre özel olarak hazırlanan ürünlerde cayma hakkı kullanılamaz.";
  const damaged = `Satıcı, ürün alıcıya teslim edilene kadar oluşan kayıp ve hasardan sorumludur. Kırık veya hasarlı gelen ürün için fotoğrafla birlikte ${SELLER.email} adresine yazılması süreci hızlandırır. Mümkünse kargo görevlisine tutanak tutturulmalıdır; tutanak olmaması yasal hakları ortadan kaldırmaz.`;
  const disputes =
    "Şikâyetler önce satıcının yukarıdaki iletişim bilgilerine iletilebilir. Uyuşmazlıklarda alıcı, yasal parasal sınırlara göre yerleşim yerindeki veya alışverişin yapıldığı yerdeki tüketici hakem heyetine ya da dava açmadan önce arabulucuya başvurmak şartıyla tüketici mahkemesine başvurabilir.";
  const payment =
    "Ödeme, iyzico'nun güvenli ödeme formu üzerinden banka veya kredi kartıyla tek çekim olarak alınır. Kart bilgileri satıcıya ulaşmaz ve satıcı tarafından saklanmaz.";

  return [
    {
      slug: "mesafeli-satis-sozlesmesi",
      title: "Mesafeli Satış Sözleşmesi",
      sections: [
        {
          heading: "Taraflar",
          body: `${seller}\n\nAlıcı: Sipariş sırasında adı, adresi, telefonu ve e-postası bildirilen kişi.`,
        },
        {
          heading: "Konu",
          body: "Bu sözleşme, alıcının satıcıya ait internet sitesinden elektronik ortamda sipariş verdiği ürünün satışı ve teslimi için 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği uyarınca tarafların hak ve yükümlülüklerini düzenler. Ön bilgilendirme formu bu sözleşmenin ayrılmaz parçasıdır.",
        },
        {
          heading: "Ürün ve fiyat",
          body: `Ürünün adı, ölçüleri ve temel nitelikleri ürün sayfasında; adedi, vergiler dahil fiyatı, kargo ücreti ve toplam tutar sipariş özetinde yer alır. Ürünler el yapımıdır.\n\n${fees}`,
        },
        { heading: "Ödeme", body: payment },
        {
          heading: "Teslimat",
          body: `${shipping} Ürün, alıcının sipariş sırasında bildirdiği adrese teslim edilir. Süresinde teslim edilmezse alıcı sözleşmeyi feshedebilir.\n\nTeslimat imkânsızlaşırsa satıcı bunu öğrendiği tarihten itibaren 3 gün içinde alıcıya bildirir ve tahsil edilen tüm tutarı en geç 14 gün içinde iade eder.`,
        },
        { heading: "Hasarlı ürün", body: damaged },
        { heading: "Cayma hakkı", body: `${withdrawal}\n\n${howToWithdraw}\n\n${returnCost}` },
        { heading: "Bedel iadesi", body: refund },
        { heading: "Cayma hakkının istisnası", body: exceptions },
        { heading: "Uyuşmazlıkların çözümü", body: disputes },
        {
          heading: "Yürürlük",
          body: "Alıcı, ödemeden önce ön bilgilendirme formunu ve bu sözleşmeyi elektronik ortamda onaylar. Sözleşme siparişin tamamlanmasıyla yürürlüğe girer.",
        },
      ],
    },
    {
      slug: "on-bilgilendirme-formu",
      title: "Ön Bilgilendirme Formu",
      sections: [
        { heading: "Satıcı bilgileri", body: seller },
        {
          heading: "Ürün ve fiyat bilgisi",
          body: `Ürünün temel nitelikleri ürün sayfasında, vergiler dahil fiyatı ve toplam tutar sipariş özetinde gösterilir.\n\n${fees}`,
        },
        { heading: "Ödeme", body: payment },
        { heading: "Teslimat", body: shipping },
        {
          heading: "Cayma hakkı",
          body: `${withdrawal}\n\n${howToWithdraw}\n\n${returnCost}\n\n${exceptions}`,
        },
        { heading: "Bedel iadesi", body: refund },
        { heading: "Şikâyet ve başvuru", body: disputes },
      ],
    },
    {
      slug: "iade-ve-cayma",
      title: "Teslimat ve İade",
      sections: [
        { heading: "Teslimat süresi", body: shipping },
        { heading: "Kargo ücreti", body: fees },
        { heading: "Hasarlı ürün", body: damaged },
        { heading: "Cayma hakkı", body: `${withdrawal}\n\n${exceptions}` },
        { heading: "Nasıl iade edilir", body: `${howToWithdraw}\n\n${returnCost}` },
        { heading: "Para iadesi", body: refund },
        {
          heading: "İletişim",
          body: `${SELLER.name}\n${SELLER.phone}\n${SELLER.email}`,
        },
      ],
    },
    {
      slug: "gizlilik-politikasi",
      title: "Gizlilik Politikası",
      sections: [
        {
          heading: "Hangi bilgileri alıyoruz",
          body: "Üye olursan ad soyad, e-posta, şifrenin geri çevrilemeyen özeti ve eklersen telefon ile adreslerin hesabında tutulur. Hesabını, hesabım bölümünden istediğin zaman kalıcı olarak silebilirsin.\n\nSipariş verirken ad soyad, e-posta, telefon ve teslimat adresi; ödeme güvenliği için IP adresi alınır. Bu bilgiler siparişi hazırlamak, teslim etmek ve seninle iletişim kurmak için kullanılır.",
        },
        {
          heading: "Kart bilgileri",
          body: "Kart bilgileri doğrudan iyzico'nun güvenli ödeme formuna girilir. Kart numarasını görmeyiz ve saklamayız; ödeme sonucunda bize yalnızca kart markası ve son dört hane iletilir.",
        },
        {
          heading: "Kimlerle paylaşıyoruz",
          body: `Bilgiler yalnızca gerektiği kadar ödeme kuruluşu iyzico, kargo hizmeti sağlayıcıları (${DELIVERY.carrier}), barındırma hizmeti sağlayıcımız ve yasal olarak yetkili kurumlarla paylaşılır. Satılmaz ve reklam amacıyla üçüncü kişilere verilmez.`,
        },
        {
          heading: "Tarayıcıda saklananlar",
          body: "Sepet ve favoriler gibi bilgiler sitenin çalışması için kendi tarayıcında saklanır. Giriş yaptığında oturumunu açık tutan, 30 gün geçerli zorunlu bir çerez kullanılır. Tarayıcı ayarlarından silebilirsin. Site reklam veya analiz çerezi kullanmaz. Hangi sayfaların kaç kez açıldığını Cloudflare Web Analytics ile, çerez kullanmadan ve kimseyi tek tek izlemeden sayarız. Ödeme adımında iyzico kendi zorunlu çerezlerini kullanabilir.",
        },
        {
          heading: "Güvenlik",
          body: "Site ile tarayıcın arasındaki bağlantı SSL ile şifrelenir.",
        },
        {
          heading: "Haklarınız ve iletişim",
          body: `Kişisel verilerle ilgili haklar KVKK Aydınlatma Metni'nde açıklanır. Sorular için: ${SELLER.email}`,
        },
      ],
    },
    {
      slug: "kvkk-aydinlatma-metni",
      title: "KVKK Aydınlatma Metni",
      sections: [
        { heading: "Veri sorumlusu", body: seller },
        {
          heading: "İşlenen veriler",
          body: "Kimlik (ad soyad), iletişim (e-posta, telefon, adres), üyelik (hesap bilgileri), müşteri işlem (sipariş, iade ve ödeme sonucu) ve işlem güvenliği (IP adresi) verileri.",
        },
        {
          heading: "Amaçlar ve hukuki sebepler",
          body: "Veriler; üyelik hesabının açılması ve yürütülmesi ile siparişin alınması, ödenmesi, teslimi ve iadesi için sözleşmenin kurulması veya ifası, fatura ve saklama yükümlülükleri için hukuki yükümlülüğün yerine getirilmesi, uyuşmazlıklar için bir hakkın tesisi, kullanılması veya korunması sebeplerine dayanarak 6698 sayılı Kanun'un 5. maddesi kapsamında işlenir.",
        },
        {
          heading: "Toplama yöntemi",
          body: "Veriler internet sitesindeki formlar, ödeme adımı ve e-posta yazışmaları aracılığıyla elektronik ortamda toplanır.",
        },
        {
          heading: "Aktarım",
          body: "Veriler, yukarıdaki amaçlarla sınırlı olarak ödeme kuruluşuna (iyzico), kargo hizmeti sağlayıcılarına (Basit Kargo ve gönderiyi taşıyan kargo firması), barındırma ve e-posta hizmeti sağlayıcılarına ve yetkili kamu kurumlarına aktarılabilir. Barındırma ve e-posta hizmeti sağlayıcılarının sunucuları yurt dışında bulunabilir.",
        },
        {
          heading: "Saklama süresi",
          body: "Veriler, ilgili mevzuatta öngörülen veya işleme amacı için gereken süre boyunca saklanır; süre sonunda silinir, yok edilir veya anonim hale getirilir. Güvenlik amacıyla haftalık yedek alınır; silinen veriler yedeklerden en geç 60 gün içinde çıkar.",
        },
        {
          heading: "Haklarınız",
          body: `Kanun'un 11. maddesi uyarınca verilerinizin işlenip işlenmediğini öğrenme, bilgi isteme, amacına uygun kullanılıp kullanılmadığını öğrenme, aktarıldığı kişileri bilme, düzeltilmesini, silinmesini veya yok edilmesini ve bunun aktarılan kişilere bildirilmesini isteme, otomatik analiz sonucu aleyhinize çıkan sonuca itiraz etme ve zararınızın giderilmesini talep etme haklarına sahipsiniz.\n\nBaşvurular ${SELLER.email} adresine veya şu adrese yapılabilir: ${SELLER.address}. Başvurular en geç 30 gün içinde yanıtlanır.`,
        },
      ],
    },
  ];
}

export const getLegalDoc = (slug: string, site: SiteData) =>
  legalDocs(site).find((d) => d.slug === slug);
