function toggleGrimaldiMenu(open) {
  document.getElementById("grimaldiMenuDrawer")?.classList.toggle("open", open);
  document.getElementById("grimaldiMenuBackdrop")?.classList.toggle("open", open);
}

function formatDuration(seconds) {
  const n = Math.round(Number(seconds) || 0);
  const m = Math.floor(n / 60);
  const s = n % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${m}/${d}/${y}`;
}

function escapeHtml(str) {
  return String(str || "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

async function loadClips() {
  const status = document.getElementById("vaultStatus");
  const feed = document.getElementById("vaultFeed");
  try {
    const res = await fetch("/api/clips", { cache: "no-store" });
    const data = await res.json();
    const clips = Array.isArray(data.clips) ? data.clips : [];
    if (!clips.length) {
      status.textContent = "No clips in the vault yet. After Saturday’s show, they land here.";
      return;
    }
    status.textContent = `${clips.length} clip${clips.length === 1 ? "" : "s"}`;
    const groups = new Map();
    for (const clip of clips) {
      const key = clip.date || "Undated";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(clip);
    }
    feed.innerHTML = "";
    for (const [date, rows] of groups) {
      const block = document.createElement("section");
      block.className = "episode-block";
      const heading = rows[0]?.episode
        ? `${formatDate(date)} · ${rows[0].episode}`
        : formatDate(date);
      block.innerHTML = `<h2>${escapeHtml(heading)}</h2>`;
      const grid = document.createElement("div");
      grid.className = "clip-grid";
      for (const clip of rows) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "clip-card";
        btn.innerHTML = `
          <div class="clip-thumb">
            <img src="${escapeHtml(clip.thumbnail)}" alt="">
            <span class="clip-dur">${escapeHtml(formatDuration(clip.duration))}</span>
          </div>
          <div class="clip-body">
            <h3>${escapeHtml(clip.title)}</h3>
            <p>${escapeHtml(clip.description || clip.episode || "")}</p>
          </div>`;
        btn.addEventListener("click", () => openPlayer(clip));
        grid.appendChild(btn);
      }
      block.appendChild(grid);
      feed.appendChild(block);
    }
  } catch {
    status.textContent = "Could not load the vault.";
  }
}

function openPlayer(clip) {
  const modal = document.getElementById("playerModal");
  const frame = document.getElementById("playerFrame");
  document.getElementById("playerTitle").textContent = clip.title;
  document.getElementById("playerMeta").textContent = [clip.episode, formatDate(clip.date)].filter(Boolean).join(" · ");
  frame.src = clip.embed + "&autoplay=true";
  modal.hidden = false;
}

function closePlayer() {
  const modal = document.getElementById("playerModal");
  const frame = document.getElementById("playerFrame");
  frame.src = "";
  modal.hidden = true;
}

document.getElementById("playerModal")?.addEventListener("click", (e) => {
  if (e.target.id === "playerModal" || e.target.classList.contains("player-close")) closePlayer();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closePlayer();
});

loadClips();
