import { EventsEditor } from "@/components/admin/EventsEditor";

export const metadata = { title: "etkinlikler" };

export default function Page() {
  return (
    <>
      <h1 className="sr-only">etkinlikler</h1>
      <EventsEditor />
    </>
  );
}
