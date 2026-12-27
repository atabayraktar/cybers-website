import { getLegalDoc } from "@/lib/legal/docs";
import { json } from "@/lib/server/http";
import { getShop } from "@/lib/server/shop";

export const dynamic = "force-dynamic";

/** One legal document, for the window that opens during checkout. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const doc = getLegalDoc((await params).slug, (await getShop()).site);
  return doc ? json(doc) : json({ error: "Bulunamadı." }, 404);
}
