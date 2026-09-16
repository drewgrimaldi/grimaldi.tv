var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// index.js
var index_default = {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders() });
    }
    if (request.method !== "POST") {
      return json({ error: "POST only" }, 405);
    }
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Invalid JSON body" }, 400);
    }
    const { youtubeRtmpUrl, youtubeKey, rumbleRtmpUrl, rumbleKey, liveInputId } = body;
    if (!youtubeKey && !rumbleKey) {
      return json({ error: "Provide at least one of youtubeKey or rumbleKey" }, 400);
    }
    const CF_API = `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/stream`;
    const authHeaders = {
      "Authorization": `Bearer ${env.CF_API_TOKEN}`,
      "Content-Type": "application/json"
    };
    try {
      let inputId = liveInputId;
      if (!inputId) {
        const createResp = await fetch(`${CF_API}/live_inputs`, {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({ meta: { name: "Grimaldi Studio" }, recording: { mode: "automatic" } })
        });
        const createData = await createResp.json();
        if (!createData.success) return json({ error: "Failed to create Live Input", details: createData.errors }, 500);
        inputId = createData.result.uid;
      } else {
        await fetch(`${CF_API}/live_inputs/${inputId}`, {
          method: "PATCH",
          headers: authHeaders,
          body: JSON.stringify({ recording: { mode: "automatic" } })
        });
      }
      const outputsResp = await fetch(`${CF_API}/live_inputs/${inputId}/outputs`, { headers: authHeaders });
      const outputsData = await outputsResp.json();
      const existing = outputsData.success ? outputsData.result : [];
      async function upsertOutput(label, rtmpUrl, streamKey) {
        if (!streamKey) return;
        const match = existing.find((o) => (o.url || "").includes(rtmpUrl.replace("rtmp://", "").split("/")[0]));
        if (match) {
          await fetch(`${CF_API}/live_inputs/${inputId}/outputs/${match.uid}`, {
            method: "PUT",
            headers: authHeaders,
            body: JSON.stringify({ url: rtmpUrl, streamKey, enabled: true })
          });
        } else {
          await fetch(`${CF_API}/live_inputs/${inputId}/outputs`, {
            method: "POST",
            headers: authHeaders,
            body: JSON.stringify({ url: rtmpUrl, streamKey, enabled: true })
          });
        }
      }
      __name(upsertOutput, "upsertOutput");
      await upsertOutput("youtube", youtubeRtmpUrl || "rtmp://a.rtmp.youtube.com/live2", youtubeKey);
      if (rumbleKey) {
        await upsertOutput("rumble", rumbleRtmpUrl, rumbleKey);
      }
      const detailResp = await fetch(`${CF_API}/live_inputs/${inputId}`, { headers: authHeaders });
      const detailData = await detailResp.json();
      if (!detailData.success) return json({ error: "Failed to fetch Live Input details", details: detailData.errors }, 500);
      return json({
        success: true,
        liveInputId: inputId,
        whipUrl: detailData.result.webRTC?.url || null,
        rtmpUrl: detailData.result.rtmps?.url || null,
        streamKey: detailData.result.rtmps?.streamKey || null
      });
    } catch (err) {
      return json({ error: err.message }, 500);
    }
  }
};
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders() }
  });
}
__name(json, "json");
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };
}
__name(corsHeaders, "corsHeaders");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map
