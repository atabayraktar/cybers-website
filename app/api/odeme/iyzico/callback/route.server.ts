/** iyzico posts the form token here after the shopper pays (or gives up); the result page verifies it. */
export async function POST(req: Request) {
  const form = await req.formData();
  const token = String(form.get("token") ?? "");
  const to = new URL(token ? "/odeme/tamamlandi" : "/odeme", req.url);
  if (token) to.searchParams.set("odeme", token);
  return Response.redirect(to, 303);
}
