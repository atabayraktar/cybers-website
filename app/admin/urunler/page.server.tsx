import { Products } from "@/components/admin/Products";

export const metadata = { title: "ürünler" };

export default function Page() {
  return (
    <>
      <h1 className="sr-only">ürünler</h1>
      <Products />
    </>
  );
}
