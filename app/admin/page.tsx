import { Dashboard } from "@/components/admin/Dashboard";

export const metadata = { title: "özet" };

export default function Page() {
  return (
    <>
      <h1 className="sr-only">özet</h1>
      <Dashboard />
    </>
  );
}
