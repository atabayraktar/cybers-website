import { Categories } from "@/components/admin/Categories";

export const metadata = { title: "kategoriler" };

export default function Page() {
  return (
    <>
      <h1 className="sr-only">kategoriler</h1>
      <Categories />
    </>
  );
}
