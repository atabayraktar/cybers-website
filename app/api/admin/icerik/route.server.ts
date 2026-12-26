import { listInstagram, readContent, writeContent } from "@/lib/admin/files";
import { refuse } from "@/lib/admin/guard";
import type { AdminData } from "@/lib/admin/types";
import { findProblem } from "@/lib/admin/validate";

export async function GET(req: Request) {
  return (
    refuse(req) ?? Response.json({ data: await readContent(), instagram: await listInstagram() })
  );
}

/** Body: only the parts that changed. */
export async function POST(req: Request) {
  const no = refuse(req);
  if (no) return no;
  const patch = (await req.json()) as Partial<AdminData>;
  const problem = findProblem({ ...(await readContent()), ...patch });
  if (problem) return Response.json({ error: problem }, { status: 422 });
  await writeContent(patch);
  return Response.json({ data: await readContent() });
}
