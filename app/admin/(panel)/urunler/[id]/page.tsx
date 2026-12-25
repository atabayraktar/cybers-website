import { ProductEditor } from "@/components/admin/ProductEditor";
import { api } from "@/lib/api";

export async function generateStaticParams() {
  return [{ id: "new" }, ...(await api.getProducts()).map((p) => ({ id: p.id }))];
}

export default function Page() {
  return <ProductEditor />;
}
