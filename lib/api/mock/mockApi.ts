import type { Api } from "../types";
import { categories } from "./categories";
import { content } from "./content";
import { events } from "./events";
import { orders } from "./orders";
import { products } from "./products";

export const MIN_DELAY = 150;
export const MAX_DELAY = 400;

export const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) =>
    setTimeout(
      () => resolve(structuredClone(value)),
      MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY),
    ),
  );

export const mockApi: Api = {
  getProducts: () => delay(products.filter((p) => p.published)),
  getProduct: (slug) => delay(products.find((p) => p.slug === slug) ?? null),
  getCategories: () => delay([...categories].sort((a, b) => a.order - b.order)),
  getEvents: () => delay(events),
  getOrders: () => delay(orders),
  getContent: () => delay(content),
};
