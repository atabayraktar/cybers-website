"use client";
import { usePathname } from "next/navigation";
import { ProductForm } from "./ProductForm";

/**
 * Reads the id from the URL, not from route params: on static hosting, products added in the panel
 * have no page of their own and are served the "new" page's HTML through a rewrite.
 */
export function ProductEditor() {
  const id = decodeURIComponent(usePathname().split("/").filter(Boolean).at(-1) ?? "new");
  return <ProductForm key={id} id={id} />;
}
