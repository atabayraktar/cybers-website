import { json } from "@/lib/server/http";
import { panel } from "@/lib/server/panel";
import { prepare, savePhoto } from "@/lib/server/photos";

/** Body: the photo itself. With ?ad=<name> it is stored; without, it only comes back readable. */
export const POST = panel(async (req, { env }) => {
  const name = new URL(req.url).searchParams.get("ad");
  const photo = await req.arrayBuffer();
  if (name !== null) return json({ src: await savePhoto(env, name, photo) });
  return new Response(await prepare(env, photo), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "no-store" },
  });
});
