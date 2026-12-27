import { Members } from "@/components/admin/Members";

export const metadata = { title: "üyeler" };

export default function Page() {
  return (
    <>
      <h1 className="sr-only">üyeler</h1>
      <Members />
    </>
  );
}
