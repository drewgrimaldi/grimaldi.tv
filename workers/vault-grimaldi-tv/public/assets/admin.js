const unlockForm = document.getElementById("unlockForm");
const dropForm = document.getElementById("dropForm");
const dateInput = document.getElementById("date");

const now = new Date();
const et = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
dateInput.value = `${et.getFullYear()}-${String(et.getMonth() + 1).padStart(2, "0")}-${String(et.getDate()).padStart(2, "0")}`;

document.getElementById("file").addEventListener("change", () => {
  const file = document.getElementById("file").files[0];
  if (!file || document.getElementById("title").value) return;
  const base = file.name.replace(/\.[^.]+$/, "").replace(/^\d{4}-\d{2}-\d{2}\s*Highlight\s*\d+\s*-\s*/i, "");
  document.getElementById("title").value = base.replace(/[-_]+/g, " ").trim();
});

unlockForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("unlockMsg");
  msg.textContent = "Checking…";
  const res = await fetch("/api/unlock", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ password: document.getElementById("unlock").value }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    msg.textContent = data.error || "Could not unlock.";
    return;
  }
  unlockForm.hidden = true;
  dropForm.hidden = false;
});

dropForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("dropBtn");
  const msg = document.getElementById("dropMsg");
  const file = document.getElementById("file").files[0];
  if (!file) return;
  btn.disabled = true;
  msg.textContent = "Creating upload…";
  try {
    const meta = {
      title: document.getElementById("title").value.trim(),
      episode: document.getElementById("episode").value.trim(),
      date: document.getElementById("date").value,
      description: document.getElementById("description").value.trim(),
    };
    const urlRes = await fetch("/api/upload-url", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(meta),
    });
    const urlData = await urlRes.json();
    if (!urlRes.ok) throw new Error(urlData.error || "Could not start upload.");
    msg.textContent = "Uploading video…";
    const body = new FormData();
    body.append("file", file);
    const up = await fetch(urlData.uploadURL, { method: "POST", body });
    if (!up.ok) throw new Error("Stream upload failed.");
    msg.textContent = "Saving to the vault…";
    const save = await fetch("/api/clips", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        uid: urlData.uid,
        duration: 0,
        ...meta,
      }),
    });
    const saved = await save.json();
    if (!save.ok) throw new Error(saved.error || "Saved upload but vault list failed.");
    msg.textContent = "Live on vault.grimaldi.tv";
    document.getElementById("title").value = "";
    document.getElementById("description").value = "";
    document.getElementById("file").value = "";
  } catch (err) {
    msg.textContent = err instanceof Error ? err.message : "Upload failed.";
  } finally {
    btn.disabled = false;
  }
});
