import { Settings } from "@/components/admin/Settings";

export const metadata = { title: "ayarlar" };

export default function Page() {
  return (
    <>
      <h1 className="sr-only">ayarlar</h1>
      <Settings />
    </>
  );
}
