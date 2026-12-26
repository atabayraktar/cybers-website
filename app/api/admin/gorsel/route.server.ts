import sharp from "sharp";
import { cutout } from "@/lib/admin/cutout";
import { loadImage, saveUpload } from "@/lib/admin/files";
import { refuse } from "@/lib/admin/guard";
import { slugify } from "@/lib/admin/array";

type Body = { src: string; name?: string; cut?: boolean; solid?: boolean; save?: boolean };

/** `cut` removes the backdrop. Without `save` the result comes back as a data URL to preview. */
export async function POST(req: Request) {
  const no = refuse(req);
  if (no) return no;
  try {
    const b = (await req.json()) as Body;
    const input = await loadImage(b.src);
    const image = b.cut
      ? (await cutout(input, { solid: b.solid })).image
      : await sharp(input)
          .rotate()
          .resize(1400, 1400, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 86 })
          .toBuffer();
    const src = b.save
      ? await saveUpload(slugify(b.name ?? ""), image)
      : `data:image/webp;base64,${image.toString("base64")}`;
    return Response.json({ src });
  } catch {
    return Response.json({ error: "Fotoğraf okunamadı. Başka bir dosya dene." }, { status: 422 });
  }
}
