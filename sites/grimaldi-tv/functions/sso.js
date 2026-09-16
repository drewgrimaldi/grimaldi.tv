export async function onRequest({ request }) {
  const incoming = new URL(request.url);
  const dest = incoming.searchParams.get("to") || "https://parlaykings.net/";
  const handoff = new URL("https://ai.grimaldi.tv/sso/handoff");
  handoff.searchParams.set("to", dest);
  return Response.redirect(handoff.toString(), 302);
}
