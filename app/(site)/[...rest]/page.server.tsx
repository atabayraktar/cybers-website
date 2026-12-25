import { notFound } from "next/navigation";

/** Unmatched URLs land here so the branded not-found renders inside the site layout. */
export default function CatchAll() {
  notFound();
}
