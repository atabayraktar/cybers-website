"use client";
import {
  EventsEditor,
  HeroEditor,
  InfoBarEditor,
  NotesEditor,
  ShowcaseEditor,
} from "@/components/admin/ContentSections";

export default function Page() {
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <h1 className="text-xl font-semibold">İçerik</h1>
      <InfoBarEditor />
      <HeroEditor />
      <ShowcaseEditor />
      <NotesEditor />
      <EventsEditor />
    </div>
  );
}
