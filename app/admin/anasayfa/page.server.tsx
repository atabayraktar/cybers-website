import { HomeEditor } from "@/components/admin/HomeEditor";

export const metadata = { title: "ana sayfa" };

export default function Page() {
  return (
    <>
      <h1 className="sr-only">ana sayfa</h1>
      <HomeEditor />
    </>
  );
}
