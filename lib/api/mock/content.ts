import type { SiteContent } from "../types";
import { products } from "./products";

// Info bar texts are placeholders except the brand line. See .pipeline/TODO_ASSETS.md.
export const content: SiteContent = {
  infoBar: [
    "ceramic.exe — unique pieces — handbuilt",
    "[kampanya metni]",
    "[workshop duyurusu]",
    "tüm ürünler tek parça, el yapımı",
  ],
  // Product photos from instagram.com/cybers.atelier (Dec 2026); editable from the admin panel.
  heroImages: [
    { src: "/instagram/DguSzxutCyK.webp", alt: "Jellyfish Fields bardak, mercanlarla" },
    { src: "/instagram/DgkSxkqNaLj.webp", alt: "Mor çiçekli bardak" },
    { src: "/instagram/DgaP3E7oiJn.webp", alt: "Mor buruşuk bardak" },
    { src: "/instagram/DgNv3MbiMiJ.webp", alt: "Elde iki smiley bardak" },
    { src: "/instagram/DgIPo-dIRDi.webp", alt: "Domatesli bardak" },
    { src: "/instagram/Df4NAtOI8vT.webp", alt: "Renkli slug figürleri" },
    { src: "/instagram/Dfm9EC7IZ7V.webp", alt: "Balıklı bardak, elde" },
    { src: "/instagram/DfW4rCaiMfI.webp", alt: "Kurbağalı kupa, elde" },
    { src: "/instagram/DejjrpZCHkn.webp", alt: "Mavi yıldızlı kupa" },
    { src: "/instagram/DcdHaqbiA4e.webp", alt: "Pembe benekli slug" },
    { src: "/instagram/Dblhtm_DPK6.webp", alt: "Renkli benekli bardak" },
    { src: "/instagram/DbOgTTqjI70.webp", alt: "Mavi dikenli slug" },
    { src: "/instagram/Da8ISFPjEcV.webp", alt: "Pembe sırlı iki kupa" },
    { src: "/instagram/DXypAq7DHxg.webp", alt: "Kırmızı kil, sırlı kupa" },
    { src: "/instagram/DWRSXbfjBrq.webp", alt: "Sarı siyah kupa" },
    { src: "/instagram/DWAHPAkDEnc.webp", alt: "No Face kupa" },
  ],
  showcaseProductIds: ["jellyfish-fields-bardak", "ayna-bardak", "totoro-kupa", "huuge-slug"].map(
    (slug) => products.find((p) => p.slug === slug)!.id,
  ),
  aboutNotes: [
    { who: "Ata", text: "[not metni]" },
    { who: "Ekin", text: "[not metni]" },
    { who: "Ata & Ekin", text: "[ortak not metni]" },
  ],
};
