import { expect, it } from "vitest";
import { trackingUrl } from "./shipping";

it("links to the carrier's page, however the carrier's name is written", () => {
  expect(trackingUrl("HepsiJET", "123")).toBe("https://www.hepsijet.com/gonderi-takibi/123");
  expect(trackingUrl("HEPSİJET", "123")).toContain("hepsijet.com");
  expect(trackingUrl("HEPSIJET", "123")).toContain("hepsijet.com");
  expect(trackingUrl("KOLAY_GELSIN", "1")).toContain("kolaygelsin");
  expect(trackingUrl("Sürat Kargo", "1 2")).toMatch(/suratkargo.*=1%202$/);
  expect(trackingUrl("YURTİÇİ KARGO", "1")).toContain("yurticikargo");
  expect(trackingUrl("Aras Kargo", "1")).toContain("araskargo");
  expect(trackingUrl("Kolay Gelsin", "1")).toContain("kolaygelsin");
});
it("gives no link without a number or for a carrier that has no such page", () => {
  expect(trackingUrl("HepsiJET", "")).toBeUndefined();
  expect(trackingUrl("PTT Kargo", "1")).toBeUndefined();
  expect(trackingUrl("", "1")).toBeUndefined();
});
