/** The carriers' own tracking pages that open on a number (tried by hand, 2026-12-28). PTT's does not. */
const PAGES: [RegExp, string][] = [
  [/hepsi[\s_]*jet/, "https://www.hepsijet.com/gonderi-takibi/"],
  [/s[uü]rat/, "https://suratkargo.com.tr/KargoTakip/?kargotakipno="],
  [/yurti[cç]i/, "https://www.yurticikargo.com/tr/online-servisler/gonderi-sorgula?code="],
  [/aras/, "https://kargotakip.araskargo.com.tr/mainpage.aspx?code="],
  [/kolay[\s_]*gelsin/, "https://kolaygelsin.com/tracking?q="],
];

/** Where the buyer can follow the parcel; nothing for a carrier without such a page. */
export function trackingUrl(carrier: string, no: string) {
  // codes such as HEPSIJET would get a dotless ı in Turkish lower case
  const name = carrier.toLocaleLowerCase("tr").replaceAll("ı", "i");
  const page = no && PAGES.find(([r]) => r.test(name))?.[1];
  return page ? page + encodeURIComponent(no) : undefined;
}
