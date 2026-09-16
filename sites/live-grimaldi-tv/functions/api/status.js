const DEFAULT_CUSTOMER = "customer-5ri6gyeyivgck997";
const DEFAULT_INPUT = "865c23f8f871a15de0a41029c182e890";

export async function onRequestGet({ request }) {
  let customer = DEFAULT_CUSTOMER;
  let liveInputId = DEFAULT_INPUT;

  try {
    const cfgUrl = new URL("/assets/stream-config.json", request.url);
    const cfgRes = await fetch(cfgUrl.toString(), { cf: { cacheTtl: 30 } });
    if (cfgRes.ok) {
      const cfg = await cfgRes.json();
      customer = cfg.stream?.customerSubdomain || customer;
      liveInputId = cfg.stream?.liveInputId || liveInputId;
    }
  } catch (_) {
    /* use defaults */
  }

  try {
    const lifeRes = await fetch(
      `https://${customer}.cloudflarestream.com/${liveInputId}/lifecycle`,
      { cf: { cacheTtl: 0 } }
    );
    const life = await lifeRes.json();
    return Response.json(
      {
        live: !!life.live,
        status: life.status || (life.live ? "connected" : "disconnected"),
        videoUID: life.videoUID || null,
        customer,
        liveInputId,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return Response.json(
      { live: false, status: "unknown", error: err.message, customer, liveInputId },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
}
