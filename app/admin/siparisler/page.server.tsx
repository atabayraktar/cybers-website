import { Orders } from "@/components/admin/Orders";

export const metadata = { title: "siparişler" };

export default function Page() {
  return (
    <>
      <h1 className="sr-only">siparişler</h1>
      <Orders />
    </>
  );
}
