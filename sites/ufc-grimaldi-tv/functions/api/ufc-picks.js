/**
 * Cloudflare Pages Function: /api/ufc-picks
 * Fetches ALL UFC fight predictions from Airtable (Ai Grimaldi Bets table).
 * Base ID: appnbWauDhdcM7mS9
 * Table ID: tbl9X3RoO9uY4jOhL (or "Ai Grimaldi Bets")
 */

const BASE_ID = "appnbWauDhdcM7mS9";
const TABLE_ID = "tbl9X3RoO9uY4jOhL";
const BETS_REPLICA_JSON = "https://ai.grimaldi.tv/api/bets-replica.json";
const BETS_REPLICA_CSV = "https://ai.grimaldi.tv/api/bets-replica.csv";
const GOOGLE_SHEET_CSV = "https://docs.google.com/spreadsheets/d/13GDQ-J9Q9cpVERSLg3oyJtxZGf-pxTvv21mdEwWEH_0/gviz/tq?tqx=out:csv";

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;
  const s = String(text || "").replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          cell += '"';
          i++;
        } else inQuotes = false;
      } else cell += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch !== "\r") cell += ch;
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function recordsFromCsv(text) {
  const rows = parseCsvRows(text);
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => String(h || "").trim());
  const idIdx = header.findIndex((h) => /^record id$/i.test(h));
  const records = [];
  for (let i = 1; i < rows.length; i++) {
    const cols = rows[i];
    const fields = {};
    for (let c = 0; c < header.length; c++) {
      if (c === idIdx) continue;
      const key = header[c];
      if (!key) continue;
      let val = cols[c] ?? "";
      if (key === "Confidence %" || key === "Team A %" || key === "Team B %") {
        const n = Number(val);
        if (Number.isFinite(n)) val = n;
      }
      fields[key] = val;
    }
    records.push({ id: (idIdx >= 0 ? cols[idIdx] : "") || `row-${i}`, fields });
  }
  return records;
}

async function fetchReplicaRecords() {
  try {
    const res = await fetch(BETS_REPLICA_JSON, { headers: { Accept: "application/json" } });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.records) && data.records.length) return data.records;
    }
  } catch (_) { /* try sheet / csv */ }
  for (const url of [GOOGLE_SHEET_CSV, BETS_REPLICA_CSV]) {
    try {
      const res = await fetch(url, { headers: { Accept: "text/csv,*/*" } });
      if (!res.ok) continue;
      const text = await res.text();
      if (/<!doctype html/i.test(text) || /sign in to your google account/i.test(text)) continue;
      const records = recordsFromCsv(text);
      if (records.length) return records;
    } catch (_) { /* next source */ }
  }
  return null;
}

// Fallback comprehensive dataset of tracked UFC picks
const FALLBACK_PICKS = [
  {
    "id": "rec53ucNYaFPFWnZg",
    "matchup": "Gigi Canuto vs Carol Foro",
    "pickedWinner": "Carol Foro",
    "confidence": 65,
    "result": "Win",
    "placedDate": "2026-08-08",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Gigi canuto vs Carol foro ufc\n\n---FULLREPLY---\nIn this matchup, **Carol Foro** holds a clear physical and technical advantage across both the striking exchange and mat control against **Gigi Canuto**. \n\nForo operates with superior striking accuracy and volume, consistently establishing range with her long jab and heavy leg kicks to dictate the pace of the fight. Her ability to keep fights standing and deny entry onto the hips limits opponents who rely on mat transitions. Canuto, while possessing submission setups off her back, struggles with striking defense and gets forced onto her back foot when forced to exchange at range. Her lower overall strike output and vulnerability to physical pressuring make it difficult to slow Foro's forward movement. \n\nThe 25,000-trial simulation heavily favors **Carol Foro**, giving her a **65% win probability** compared to **27% for Gigi Canuto**. Expect Foro to control the Octagon center, win the striking exchanges on total head and leg strikes, and secure a decisive victory.\n\n---\n**Market Line (DraftKings):** Carol Foro -198 (66% implied) vs Giovanna Canuto +164 (38% implied) — SAM and the market are roughly aligned. · Auto-graded 2026-08-08: Gigi Canuto: N/A - Carol Foro: N/A"
  },
  {
    "id": "recOdZyRCrc54MHb2",
    "matchup": "Juliana Miller vs Ravena Oliveira",
    "pickedWinner": "Juliana Miller",
    "confidence": 65,
    "result": "Win",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Refreshed from ai.grimaldi.tv (SAM 1.5.8) — was 2026-08-06, re-run with today's stats · Q: Juliana Miller vs Revena Oliveira ufc\n\n---FULLREPLY---\nJuliana Miller brings a high-tempo, grappling-heavy approach defined by relentless forward pressure, active submission attempts, and physical top control. Her ability to drag fights into chaotic scrambles and establish ground control is the primary driver in this matchup. Revena Oliveira possesses dangerous early striking power and explosive movement on the feet, but her defensive wrestling and bottom-position defense leave openings against higher-volume grapplers who push the pace across three rounds. \n\nMiller's superior scramble capability and ground control give her a strong path to victory, holding a 65% win probability to Oliveira's 30%.\n\n---\n**Market Line (DraftKings):** Juliana Miller -298 (75% implied) vs Ravena Oliveira +240 (29% implied) — SAM is **10% below** the market implied probability. · Auto-graded 2026-08-08: Juliana Miller: N/A - Ravena Oliveira: N/A"
  },
  {
    "id": "recHO1T7ICgYPxFlZ",
    "matchup": "Manoel Sousa vs Richie Miranda",
    "pickedWinner": "Manoel Sousa",
    "confidence": 67,
    "result": "Win",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Manoel Sousa vs Richie Miranda\n\n---FULLREPLY---\nManoel Sousa brings an explosive, high-impact striking attack built around dynamic kickboxing, relentless forward movement, and devastating power in both hands. His ability to control distance, scramble effectively out of danger, and punish opponents with early heavy combinations makes him a dangerous force on the feet, alongside a physical frame that helps him defend against grinding wrestling attempts.\n\nRichie Miranda relies on a pressuring, grappling-centric approach focused on ducking under heavy strikes, securing body locks, and controlling fights against the fence and on the mat. However, his defensive striking gaps and vulnerability to power-punchers who can stay upright and establish center-cage control create significant risk against explosive counter-strikers.\n\nSousa's superior striking volume, takedown defense, and knockout upside give him a decisive edge in this matchup, securing a 67% win probability to Miranda's 23%.\n\n---\n**Market Line (FanDuel):** Manoel Sousa -300 (75% implied) vs Richie Miranda +235 (30% implied) — SAM is **8% below** the market implied probability. · Auto-graded 2026-08-08: Manoel Sousa: N/A - Richie Miranda: N/A"
  },
  {
    "id": "recTYAaZM6sutbxuz",
    "matchup": "Louie Sutherland vs Jose Montanha da Silva",
    "pickedWinner": "Louie Sutherland",
    "confidence": 67,
    "result": "Loss",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Louie sutherland vs Jose Montanha da silva ufc\n\n---FULLREPLY---\nLouie Sutherland brings relentless forward movement, heavy-handed knockout power, and strong physical control inside the Octagon. His ability to push a high pace, land impactful power strikes early, and deny body-lock clinches allows him to take immediate command of fights and overwhelm opponents who struggle under heavy sustained pressure.\n\nJose Montanha da Silva relies on a longer framing range and opportunistic grappling, looking to navigate distance before dragging fights down into top-position control. However, his defensive striking gaps and vulnerability when forced onto his back foot create severe liabilities against explosive punchers who can close distance quickly and dictate where the bout takes place.\n\nSutherland's overwhelming physical edge, striking power, and positional defense give him a commanding path to victory, holding a 67% win probability to Montanha da Silva's 23%.\n\n---\n**Market Line (DraftKings):** Louie Sutherland -192 (66% implied) vs Jose Montanha +160 (38% implied) — SAM and the market are roughly aligned. · Auto-graded 2026-08-08: Louie Sutherland: N/A - José Montanha: N/A"
  },
  {
    "id": "recJ9hyTOTjLB1KQH",
    "matchup": "Diyar Nurgozhay vs Bruno Lopes",
    "pickedWinner": "Diyar Nurgozhay",
    "confidence": 66,
    "result": "Win",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Diyar Nurgozhay vs bruno lopes ufc\n\n---FULLREPLY---\nDiyar Nurgozhay brings an undefeated record built on crisp, patient kickboxing, high-level counter-striking, and strong defensive wrestling. Operating with sharp footwork and well-timed kick combinations, Nurgozhay excels at managing distance, denying desperate shot attempts, and forcing opponents to fight at his tempo from the outside where his precision striking produces heavy damage.\n\nBruno Lopes relies on aggressive forward pressure, physical wrestling, and heavy hooks in close range. While Lopes possesses genuine power and strong top control once he secures ground position, his hittable stance during blitzes and tendency to overcommit on entries leave severe openings against technical counter-punchers who can circle off the cage and punish linear attacks.\n\nNurgozhay's superior striking accuracy, takedown defense, and capability to pick apart aggressive pressurers grant him a decisive advantage in this matchup, holding a 66% win probability to Lopes's 25%.\n\n---\n**Market Line (DraftKings):** Diyar Nurgozhay -148 (60% implied) vs Bruno Lopes +124 (45% implied) — SAM sees **+6% edge** over the market. · Auto-graded 2026-08-08: Bruno Lopes: N/A - Diyar Nurgozhay: N/A"
  },
  {
    "id": "recuC4gDpTITjgHdo",
    "matchup": "Steven Asplund vs Guilherme Pat",
    "pickedWinner": "Steven Asplund",
    "confidence": 66,
    "result": "Win",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Steven Asplund vs Guilherme Pat ufc\n\n---FULLREPLY---\nSteven Asplund brings relentless forward pressure, heavy-handed power in tight, and superior physical control inside the pocket. His ability to dictate where the fight takes place, shut down early wrestling entries with solid takedown defense, and land high-volume power combinations on the feet makes him a dangerous force, particularly against fighters who struggle when forced to fight off their back foot.\n\nGuilherme Pat relies on opportunistic submission threats, clever guard work, and scrambling ability once the fight hits the canvas. However, his defensive striking liabilities and lower volume on the feet leave him exposed against physical strikers who can maintain center-cage control, deny his body-lock attempts, and force prolonged striking exchanges.\n\nAsplund's overwhelming striking edge, physical frame, and ability to keep the fight standing give him a decisive path to victory, giving Steven Asplund a 66% win probability to Guilherme Pat's 25%.\n\n---\n**Market Line (DraftKings):** Steven Asplund -298 (75% implied) vs Guilherme Pat +240 (29% implied) — SAM is **9% below** the market implied probability. · Auto-graded 2026-08-08: Steven Asplund: N/A - Guilherme Pat: N/A"
  },
  {
    "id": "recPgaA09S5TWNfTm",
    "matchup": "Ty Miller vs Billy Ray Goff",
    "pickedWinner": "Billy Ray Goff",
    "confidence": 56,
    "result": "Loss",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Ty Miller vs Billy Ray Goff ufc\n\n---FULLREPLY---\nBilly Ray Goff relies on a high-volume, relentless forward pressure game built around dirty boxing inside the clinch, durable pocket exchanges, and continuous striking output. Goff's ability to wade through incoming strikes, close distance, and trap opponents against the cage creates a grueling pace that wears down fighters who rely on space and clean rhythm to operate.\n\nTy Miller works best as an outside range striker, utilizing sharp straight punches, kick combinations, and lateral movement to keep fights in open space. However, Miller can struggle when forced to fight off his back foot under heavy sustained pressure, where his striking efficiency drops and his defensive wrestling gets tested against relentless clinch grinders.\n\nGoff's relentless pace, physical durability inside the pocket, and superior volume give him the edge to control the tempo and break Miller's outside game, holding a 56% win probability to Miller's 41%. · Auto-graded 2026-08-08: Billy Ray Goff: N/A - Ty Miller: N/A · POSTMORTEM: unclassified"
  },
  {
    "id": "recQN0f8k7TI5jcd0",
    "matchup": "Lemos vs Thainara",
    "pickedWinner": "Alexia Thainara",
    "confidence": 65,
    "result": "Win",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Amanda Lemos vs Alexia Thainara ufc\n\n---FULLREPLY---\nAmanda Lemos brings brutal single-shot knockout power, explosive counter-hooking, and physical clinch strength to the strawweight division. Her primary avenue to success lies in controlling the center of the Octagon, landing early heavy power strikes, and capitalizing on exchanges where she can force direct pocket battles and disrupt her opponent's rhythm before cardio pacing becomes a factor.\n\nAlexia Thainara operates with higher volume, superior linear movement, and continuous striking combinations that allow her to work effectively from outer range. Thainara’s active movement, sharp footwork to circle away from big power hooks, and consistent jab work present severe challenges for dynamic power-punchers who rely on set-piece explosive bursts rather than high-rate sustained output.\n\nThainara's high pace, distance control, and volume output wear down Lemos's early threat, giving Thainara a 65% win probability to Lemos's 27%.\n\n---\n**Market Line (DraftKings):** Alexia Thainara -265 (73% implied) vs Amanda Lemos +215 (32% implied) — SAM is **8% below** the market implied probability. · Auto-graded 2026-08-08: Amanda Lemos: N/A - Alexia Thainara: N/A"
  },
  {
    "id": "rec2ES4HeZO4Stscs",
    "matchup": "Diego Ferreira vs Billy Quarantillo",
    "pickedWinner": "Billy Quarantillo",
    "confidence": 65,
    "result": "Loss",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Deigo Ferreira vs Billy Quarantillo ufc\n\n---FULLREPLY---\nDiego Ferreira relies on high-level Brazilian Jiu-Jitsu, explosive power striking inside the pocket, and dangerous submission threats during transitions. His primary route to victory stems from landing heavy early right hands or dragging exchanges to the mat, where his elite black belt guard and back-taking ability allow him to hunt for high-percentage chokes before fatigue sets in.\n\nBilly Quarantillo operates with a grueling, non-stop pressure style built around relentless output, continuous striking combinations, and heavy clinch work against the fence. Quarantillo’s capacity to absorb incoming shots while forcing a blistering pace transforms fights into high-frequency attrition battles, progressively wearing down opponents who rely on lower-volume, set-piece striking.\n\nQuarantillo’s overwhelming pace, superior striking volume, and sustained cardio inside tight exchanges create a significant edge over three rounds, giving Billy Quarantillo a 65% win probability to Diego Ferreira’s 30%.\n\n---\n**Market Line (DraftKings):** Billy Quarantillo +150 (40% implied) vs Carlos Diego Ferreira -180 (64% implied) — SAM sees **+25% edge** over the market. · Auto-graded 2026-08-08: Diego Ferreira: N/A - Billy Quarantillo: N/A · POSTMORTEM: unclassified"
  },
  {
    "id": "recc466uvcvkgP4pp",
    "matchup": "Gamrot vs Salkilld",
    "pickedWinner": "Quillian Salkilld",
    "confidence": 65,
    "result": "Loss",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Mateusz Gamrot vs Quillian Salkilld ufc\n\n---FULLREPLY---\nMateusz Gamrot relies on relentless chain wrestling, continuous level changes, and elite scramble ability to turn fights into grueling mat battles. Gamrot’s primary strength is his cardio engine and persistent double-leg entries, which allow him to exhaust opponents, neutralize striking exchanges in space, and accumulate heavy top control time over three rounds.\n\nQuillian Salkilld brings a sharp, rangy striking Arsenal built around long straight punches, explosive knee counters against level changes, and dangerous submission opportunities in transitional scrambles. Salkilld’s height, reach advantage, and high-volume combination striking from outer range allow him to inflict significant damage before grappling exchanges initiate, while his active front-headlock threats present immediate danger to aggressive shooters.\n\nSalkilld’s precision striking from distance, sharp counter-knees on incoming shots, and turnover ability in scrambles give him a distinct edge over Gamrot’s entry-heavy approach, giving Salkilld a 65% win probability to Gamrot’s 27%. · Auto-graded 2026-08-08: Mateusz Gamrot: N/A - Quillan Salkilld: N/A · POSTMORTEM: unclassified"
  },
  {
    "id": "recyCxJ43KmoqBfJy",
    "matchup": "Uros Medic vs Daniel Rodriguez",
    "pickedWinner": "Daniel Rodriguez",
    "confidence": 55,
    "result": "Loss",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Uros medic vs daniel rodriguez ufc\n\n---FULLREPLY---\nThis welterweight matchup between Uros Medic and Daniel Rodriguez shapes up as a high-volume striking duel in Belgrade.\n\nUros Medic brings explosive southpaw knockout power and raw aggression. He lands significant strikes at a heavy clip early in fights and relies on quick power combinations to hunt for finishes. However, Medic can struggle when forced into high-output, point-scoring boxing matches where his pacing slows down after the opening frame, and his defense leaves gaps when pressed backward.\n\nDaniel Rodriguez thrives in long, grueling striking battles. Rodriguez brings higher overall volume, a sharp jab, and durable forward pressure that allows him to break down explosive hitters. His chin and pacing in three-round decisions give him a distinct advantage if Medic fails to land a fight-ending strike in the early minutes. Rodriguez's ability to maintain pace and accumulate significant strikes across all 15 minutes is the dictating factor here.\n\nThe 25,000-trial Monte Carlo simulation computes the win probabilities at:\n- **Daniel Rodriguez:** 55%\n- **Uros Medic:** 47%\n\nDaniel Rodriguez earns the slight edge to prevail via high-volume striking and work rate over three rounds.\n\n---\n**Market Line (DraftKings):** Daniel Rodriguez +300 (25% implied) vs Uros Medic -380 (79% implied) — SAM sees **+30% edge** over the market. · Auto-graded 2026-08-01: Daniel Rodriguez: N/A - Uroš Medić: N/A"
  },
  {
    "id": "rec0Kn20JhHjjmIqp",
    "matchup": "Mateusz Rebecki vs Kyle Prepolec",
    "pickedWinner": "Mateusz Rebecki",
    "confidence": 61,
    "result": "Win",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Mateusz rebecki vs kyle prepolec ufc\n\n---FULLREPLY---\nMateusz Rebecki brings relentless physical wrestling, heavy forward pressure, and dominant top control to this lightweight pairing. Rebecki excels at closing distance rapidly, chaining double-leg takedowns, and suffocating opponents on the canvas with punishing ground-and-pound and position-over-submission control.\n\nKyle Prepolec is a technical, range-oriented kickboxer who relies on fluid combinations, lateral movement, and sharp counter-striking to stay out of danger. However, Prepolec struggles when forced to fight off his back or defend against persistent cage pressure, leaving him vulnerable against high-level wrestlers who refuse to give him operating room.\n\nUnless Prepolec catches Rebecki early on the entry with a clean counter, Rebecki's relentless takedown threat and controlling top game give him a decisive stylistic edge.\n\nThe 25,000-trial Monte Carlo simulation favors Mateusz Rebecki with a 61% win probability to 25% for Kyle Prepolec.\n\n---\n**Market Line (DraftKings):** Mateusz Rebecki -700 (88% implied) vs Kyle Prepolec +500 (17% implied) — SAM is **27% below** the market implied probability. · Auto-graded 2026-08-01: Kyle Prepolec: N/A - Mateusz Rębecki: N/A"
  },
  {
    "id": "reca4wkSTPVZVBnWP",
    "matchup": "Dennis Buzukja vs Bogdan Grad",
    "pickedWinner": "Bogdan Grad",
    "confidence": 61,
    "result": "Loss",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Dennis buzukja vs bogdan grad\n\n---FULLREPLY---\nThis featherweight matchup between Dennis Buzukja and Bogdan Grad sets up as a distinct clash between durable forward pressure and high-output kickboxing.\n\nDennis Buzukja relies on toughness, direct pressure, and grinding exchanges to make fights dirty. He is at his best when he can compress the distance, work along the cage, and turn bouts into physical attrition matches. However, Buzukja's strike defense leaves openings when forced to reset on the outside, and his lower overall striking output makes it difficult for him to win prolonged range battles on points.\n\nBogdan Grad brings sharp distance management, fluid combination striking, and superior overall output. Grad excels at fighting off the back foot and sticking long straight punches and body kicks against aggressive fighters who move forward in straight lines. His high striking volume and accuracy allow him to pick apart durable brawlers while avoiding heavy damage inside.\n\nUnless Buzukja can land consistent takedowns and hold Grad against the fence to neutralize the distance, Grad's technical striking edge and volume will control the terms of the fight.\n\nThe Monte Carlo simulation gives Bogdan Grad a 61% win probability, with Dennis Buzukja at 26%.\n\nPick: Bogdan Grad\n\n---\n**Market Line (DraftKings):** Bogdan Grad -198 (66% implied) vs Dennis Buzukja +164 (38% implied) — SAM is **5% below** the market implied probability. · Auto-graded 2026-08-01: Dennis Buzukja: N/A - Bogdan Grad: N/A"
  },
  {
    "id": "recIUCIndKQIqqLS8",
    "matchup": "Oban Elliott vs Michael Oliveira",
    "pickedWinner": "Michael Oliveira",
    "confidence": 60,
    "result": "Win",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Oban Elliott vs Michael Oliveira ufc\n\n---FULLREPLY---\nOban Elliott relies on a physically demanding, wrestling-heavy game plan built around opportunistic takedowns, cage control, and grinding attrition. Elliott is at his best when he can dictate the location of the fight, press opponents against the fence, and accumulate top control time. However, his striking remains somewhat reactive, and he can struggle to make clean entries against lengthier, higher-volume strikers who stick and move.\n\nMichael Oliveira brings dynamic, high-output combination striking and crisp distance management. Oliveira excels at throwing straight punches in bunches, mixing up body-head attacks, and maintaining a high pace that forces grapplers onto their back foot. His lateral movement and active jab make it difficult for opposition to close the distance without taking damage, while his scramble defense allows him to disengage and keep exchanges in open space.\n\nIf Elliott cannot consistently secure takedowns and impose top control, he will be forced into a prolonged striking contest where Oliveira holds a significant advantage in volume, fluid combinations, and overall striking accuracy.\n\nThe 25,000-trial simulation favors Michael Oliveira with a 60% win probability compared to 30% for Oban Elliott.\n\nDefinitive Pick: Michael Oliveira to win.\n\n---\n**Market Line (DraftKings):** Michael Oliveira -375 (79% implied) vs Oban Elliott +295 (25% implied) — SAM is **19% below** the market implied probability. · Auto-graded 2026-08-01: Oban Elliott: N/A - Michael Oliveira: N/A"
  },
  {
    "id": "recRYt7WShlj5Na84",
    "matchup": "Ludovit Klein vs Tofiq Musayev",
    "pickedWinner": "Ludovit Klein",
    "confidence": 58,
    "result": "Loss",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Ludovit klein vs tofiq musayev ufc\n\n---FULLREPLY---\nLudovit Klein brings a technical southpaw striking game, high-level distance management, and rapidly maturing defensive grappling to this lightweight pairing. Klein excels at maintaining range with sharp straight lefts, explosive head kicks, and calculated counter-striking, allowing him to dictate the tempo while neutralizing opponent pressure. His improved cage wrestling and takedown defense have made him far more difficult to control on the ground.\n\nTofiq Musayev is an explosive power striker with violent blitzes and fight-ending power in both hands. Musayev is at his most dangerous early, using sheer speed and ferocious combination flurries to overwhelm opponents before they can get comfortable. However, Musayev's high-output style can leave him exposed to counters when opponents weather the initial storm, and his defense on the back foot can fade against disciplined range strikers who refuse to engage in chaos.\n\nIf Musayev cannot land a clean knockout shot in the opening exchanges, Klein’s cleaner technical defense, southpaw angles, and superior pace control give him a clear structural advantage over 15 minutes. \n\nThe 25,000-trial simulation models Ludovit Klein with a 58% win probability compared to 38% for Tofiq Musayev.\n\nDefinitive Prediction: Ludovit Klein\n\n---\n**Market Line (DraftKings):** Ludovit Klein -270 (73% implied) vs Tofiq Musayev +220 (31% implied) — SAM is **15% below** the market implied probability. · Auto-graded 2026-08-01: Ludovit Klein: N/A - Tofiq Musayev: N/A"
  },
  {
    "id": "recMZep8HAW8Fh1vj",
    "matchup": "Dusko Todorovic vs Robert Valentin",
    "pickedWinner": "Robert Valentin",
    "confidence": 55,
    "result": "Win",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Dusko Todorovic vs Robert Valentin\n\n---FULLREPLY---\nDusko Todorovic brings explosive, heavy-handed pocket boxing and relentless forward pressure to this middleweight matchup. Todorovic thrives when he can dictate a chaotic pace, walk opponents down, and land power combinations inside the pocket. However, his aggressive style leaves notable openings in strike defense, and he can be vulnerable against precise counter-striking or persistent grappling threats that force him onto his back foot.\n\nRobert Valentin offers a dynamic, well-rounded game anchored by sharp distance management and opportunistic grappling. Valentin excels at using a long jab and front kicks to keep aggressive punchers at range before timing clean reactive takedowns. Once on the mat, Valentin maintains suffocating top control and active submission threats, capable of capitalizing quickly if Todorovic overextends during high-volume exchanges.\n\nValentin's superior submission threat, cleaner strike defense, and ability to shift levels to dictate where the fight takes place give him the subtle edge over Todorovic's high-variance power striking.\n\n**Simulation Outcome:** Robert Valentin wins in 55% of Monte Carlo trials (Dusko Todorovic 46%).\n\n**Winner Prediction:** Robert Valentin\n\n---\n**Market Line (DraftKings):** Robert Valentin -170 (63% implied) vs Dusko Todorovic +142 (41% implied) — SAM is **8% below** the market implied probability. · Auto-graded 2026-08-01: Duško Todorović: N/A - Robert Valentin: N/A"
  },
  {
    "id": "recMyQ9EiOwMYeAg0",
    "matchup": "Aleksandar Rakic vs Marcin Tybura",
    "pickedWinner": "Aleksandar Rakic",
    "confidence": 55,
    "result": "Win",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Aleksandar Rakic vs marcin tybura ufc\n\n---FULLREPLY---\nAleksandar Rakic brings high-level range striking, athletic speed, and destructive leg kicks to this matchup. Rakic excels when he can maintain distance on the outside, chop away at an opponent's lead leg, and set up fluid combination punching down the middle. His lateral movement and fast reset speed make it difficult for heavy pressure fighters to lock him against the fence without eating damage on the way in.\n\nMarcin Tybura relies on physical grinding, smothering clinch control along the cage, and top-position grappling to tire out his opponents. Tybura is at his best when he can turn fights into gritty attrition battles, forcing his opponent to carry his weight in the clinch and capitalizing on ground-and-pound opportunities. However, Tybura can struggle with distance control against faster, lower-leg-kick-heavy strikers who refuse to stand static in front of him.\n\nRakic's speed advantage at range and ability to dictate distance give him the slight edge in controlling where this fight takes place.\n\nThe 25,000-trial simulation gives Aleksandar Rakic a 55% chance to win, with Marcin Tybura at 48%.\n\n---\n**Market Line (DraftKings):** Aleksandar Rakic -395 (80% implied) vs Marcin Tybura +310 (24% implied) — SAM is **25% below** the market implied probability. · Auto-graded 2026-08-01: Marcin Tybura: N/A - Aleksandar Rakic: N/A"
  },
  {
    "id": "recLpLev4ry6GBXxd",
    "matchup": "Jan Blachowicz vs Navajo Stirling",
    "pickedWinner": "Navajo Stirling",
    "confidence": 59,
    "result": "Win",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Jan blachowicz vs navajo stirling ufc\n\n---FULLREPLY---\nJan Blachowicz relies on heavy counter-striking, notorious fight-ending power, and tactical top-control grappling when he can turn bout dynamics into a methodical chess match. Blachowicz is at his best when timing brutal body kicks, landing stiff counter hooks inside the pocket, and using opportunistic reactive takedowns to drain momentum from aggressive strikers. However, his lower overall output, declining foot speed, and tendency to accept extended periods of passive resets make him vulnerable against fluid, high-pace range strikers who stay outside his power arc.\n\nNavajo Stirling brings fluid striking mechanics, active feints, and sharp distance management out of the City Kickboxing pedigree. Stirling excels at operating from the outside, using long jab-cross combinations, heavy calf kicks, and lateral movement to keep opponents on the end of his range while forcing a relentless pace. His speed advantage and defensive footwork allow him to dictate where the fight takes place while systematically avoiding heavy pocket exchanges.\n\nStirling's pronounced edge in strike volume, athletic speed, and distance management creates a distinct stylistic mismatch against Blachowicz's power-reliant, lower-output counter approach.\n\nMonte Carlo simulation results:\n- Navajo Stirling: 59% win probability\n- Jan Blachowicz: 32% win probability\n\n**Prediction:** Navajo Stirling\n\n---\n**Market Line (DraftKings):** Navajo Stirling -325 (76% implied) vs Jan Blachowicz +260 (28% implied) — SAM is **17% below** the market implied probability. · Auto-graded 2026-08-01: Jan Blachowicz: N/A - Navajo Stirling: N/A"
  },
  {
    "id": "recms5ke8Tjc5rd36",
    "matchup": "Leka vs Poppeck",
    "pickedWinner": "Jovan Leka",
    "confidence": 75,
    "result": "Win",
    "placedDate": "2026-07-30",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.7) · Q: Jovan Leka vs Alexander Poppeck ufc\n\n---FULLREPLY---\nJovan Leka brings a relentless pace and effective high-volume striking paired with strong top-control grappling. His ability to blend continuous forward pressure with tactical takedowns keeps opponents reactive and wears down heavy hitters over three rounds.\n\nAlexander Poppeck relies heavily on his knockout power and explosive leg kicks from distance. While Poppeck possesses dangerous counter-striking capable of turning a fight around in an instant, his lower volume, defensive striking lapses under pressure, and struggles off his back against dominant grapplers present clear defensive vulnerabilities.\n\nIn this matchup, Leka's work rate, grappling control, and ability to dictate where the fight takes place give him a distinct advantage over Poppeck's heavier but less frequent strikes.\n\nThe 25,000-trial simulation heavily favors **Jovan Leka**, giving him a **75% win probability** compared to **25%** for Alexander Poppeck. Expect Leka to establish his rhythm early, integrate grappling, and control the distance to secure the victory.\n\n---\n**Market Line (DraftKings):** Jovan Leka -250 (71% implied) vs Alexander Poppeck +205 (33% implied) — SAM and the market are roughly aligned. · Auto-graded 2026-08-01: Alexander Poppeck: N/A - Jovan Leka: N/A"
  },
  {
    "id": "recxNN1tPyvraDIWA",
    "matchup": "Magomed Ankalaev vs Bogdan Guskov",
    "pickedWinner": "Magomed Ankalaev",
    "confidence": 64,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "2026-07-25",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Magomed ankalaev vs bogdan guskov UFC · Graded 2026-07-25: Magomed Ankalaev def. Bogdan Guskov by TKO, Round 5, 2:41 (UFC Abu Dhabi)."
  },
  {
    "id": "recfROlxv3hj3nsxr",
    "matchup": "Cody Gibson vs Abdul Hussein",
    "pickedWinner": "Abdul Hussein",
    "confidence": 55,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Cody Gibson vs abdul hussein ufc · Auto-graded 2026-07-25: Cody Gibson: N/A - Abdul Hussein: N/A"
  },
  {
    "id": "recJPbx6GSlIwxZVC",
    "matchup": "Nurullo Aliev vs Mike Davis",
    "pickedWinner": "Mike Davis",
    "confidence": 56,
    "result": "Loss",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Nurullo aliev vs mike davis ufc · Auto-graded 2026-07-25: Mike Davis: N/A - Nurullo Aliev: N/A"
  },
  {
    "id": "recYYsuUZPnvzEl0Z",
    "matchup": "Magomed Tuchalov vs Brendson Ribeiro",
    "pickedWinner": "Magomed Tuchalov",
    "confidence": 56,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Magomed tuchalov vs brendson ribeiro ufc · Auto-graded 2026-07-25: Brendson Ribeiro: N/A - Magomed Tuchalov: N/A"
  },
  {
    "id": "recTmQe7lznCrVK6u",
    "matchup": "Ismael Bonfim vs Axel Sola",
    "pickedWinner": "Ismael Bonfim",
    "confidence": 56,
    "result": "Loss",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Ismael bonfim vs axel sola ufc · Auto-graded 2026-07-25: Ismael Bonfim: N/A - Axel Sola: N/A"
  },
  {
    "id": "recQp5J3bnIZf9VYL",
    "matchup": "Santiago Ponzinibbio vs Sam Patterson",
    "pickedWinner": "Sam Patterson",
    "confidence": 54,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Santiago Ponzinibbio vs sam patterson ufc mma · Auto-graded 2026-07-25: Santiago Ponzinibbio: N/A - Sam Patterson: N/A"
  },
  {
    "id": "recpi8WDpdeDvg1lD",
    "matchup": "Dustin Jacoby vs Muhammad Said",
    "pickedWinner": "Dustin Jacoby",
    "confidence": 57,
    "result": "Loss",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Dustin Jacoby vs Muhammad Said ufc mma · Auto-graded 2026-07-25: Dustin Jacoby: N/A - Muhammad Said: N/A"
  },
  {
    "id": "rec5qoZ4Ot4pFHVQy",
    "matchup": "Valter Walker vs Thomas Petersen",
    "pickedWinner": "Valter Walker",
    "confidence": 54,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Valter Walker vs Thomas Petersen ufc mma · Auto-graded 2026-07-25: Thomas Petersen: N/A - Valter Walker: N/A"
  },
  {
    "id": "recXY7HVbtebWbKo0",
    "matchup": "Abubakar Vagaev vs Saygid Izagakhmaev",
    "pickedWinner": "Saygid Izagakhmaev",
    "confidence": 52,
    "result": "Loss",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Abubakar Vagaev vs Saygid Izagakhmaev ufc mma · Auto-graded 2026-07-25: Abubakar Vagaev: N/A - Saygid Izagakhmaev: N/A"
  },
  {
    "id": "recrGPuszcPgOpojN",
    "matchup": "Rizvan Kuniev vs Tyrell Fortune",
    "pickedWinner": "Rizvan Kuniev",
    "confidence": 53,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Rizvan Kuniev vs Tyrell Fortune ufc mma · Graded 2026-07-25: Rizvan Kuniev def. Tyrell Fortune by TKO, Round 3, 1:12 (UFC Abu Dhabi)."
  },
  {
    "id": "recFVL3w7ANAILMb0",
    "matchup": "Magomed Zaynukov vs Damien Rzepecki",
    "pickedWinner": "Magomed Zaynukov",
    "confidence": 57,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Magomed Zaynukov vs Damien Rzepecki ufc mma · Graded 2026-07-25: Magomed Zaynukov def. Damian Rzepecki by unanimous decision, 30-27 x3 (UFC Abu Dhabi)."
  },
  {
    "id": "recsCLZpFjPEDs3yC",
    "matchup": "Steve Erceg vs Ramazan Temirov",
    "pickedWinner": "Steve Erceg",
    "confidence": 57,
    "result": "Loss",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Steve Erceg vs Ramazan Temirov ufc mma · Graded 2026-07-25: Ramazan Temirov def. Steve Erceg by TKO, Round 1, 4:21 (UFC Abu Dhabi)."
  },
  {
    "id": "rec6duGzEUy6hF8V4",
    "matchup": "Kamaru Usman vs Dricus Du Plessis",
    "pickedWinner": "Dricus Du Plessis",
    "confidence": 59,
    "result": "Win",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: Usman vs Plessis | Graded: Du Plessis def. Usman via unanimous decision, UFC OKC"
  },
  {
    "id": "rec5qB8qq3wE60D0Y",
    "matchup": "Jared Cannonier vs Christian Leroy Duncan",
    "pickedWinner": "Jared Cannonier",
    "confidence": 58,
    "result": "Loss",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: J. Cannonier vs C. Duncan | Graded: Duncan def. Cannonier via unanimous decision, UFC OKC"
  },
  {
    "id": "recAuYCXGwao0sRfm",
    "matchup": "C. Hooper vs M. Ramirez",
    "pickedWinner": "C. Hooper",
    "confidence": 64,
    "result": "Win",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: C. Hooper vs M. Ramirez | Graded: Hooper def. Ramirez via R1 submission, UFC OKC"
  },
  {
    "id": "recdFb2dub7qN0OVg",
    "matchup": "Austin Bashi vs Jose Delgado",
    "pickedWinner": "Austin Bashi",
    "confidence": 56,
    "result": "Loss",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: a bashi vs j delgado ufc | Graded: Delgado def. Bashi via unanimous decision, UFC OKC"
  },
  {
    "id": "recrASmbepoKXsxgR",
    "matchup": "Jacob Lebosnoyani vs Seokhyun Ko",
    "pickedWinner": "Seokhyun Ko",
    "confidence": 54,
    "result": "Loss",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: J Lebosnoyani vs S. Ko | Graded: Lebosnoyani def. Ko via decision, UFC OKC"
  },
  {
    "id": "recNl1jqbkEvCLBVb",
    "matchup": "Levi Rodrigues Jr vs Felipe Franco",
    "pickedWinner": "Levi Rodrigues Jr",
    "confidence": 75,
    "result": "Loss",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: Levi Rodrigues Jr vs Felipe Franco | Graded: Franco def. Rodrigues Jr via R2 TKO, UFC OKC"
  },
  {
    "id": "recAIZeEqqIzRvlp5",
    "matchup": "RJ Harris vs Alvin Hines",
    "pickedWinner": "RJ Harris",
    "confidence": 52,
    "result": "Win",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: Rj Harris vs Alvin Hines | Graded: Harris def. Hines via R1 TKO, UFC OKC"
  },
  {
    "id": "recknyKC8vblZwHSc",
    "matchup": "Ezra Elliott vs Damien Anderson",
    "pickedWinner": "Damien Anderson",
    "confidence": 54,
    "result": "Loss",
    "placedDate": "2026-07-18",
    "eventDate": "2026-07-18",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: ezra elliot vs damien anderson | Graded: Elliott def. Anderson via unanimous decision, UFC OKC"
  },
  {
    "id": "reciu4ie7zLkQCFZB",
    "matchup": "Robert Whittaker vs Nikita Krylov",
    "pickedWinner": "Robert Whittaker",
    "confidence": 59,
    "result": "Win",
    "placedDate": "2026-07-11",
    "eventDate": "",
    "league": "UFC",
    "notes": "Robert Whittaker def. Nikita Krylov by TKO, round 3 (UFC 329)."
  },
  {
    "id": "recV5kha0Iw2EhQFM",
    "matchup": "Conor McGregor vs Max Holloway",
    "pickedWinner": "Max Holloway",
    "confidence": 67,
    "result": "Win",
    "placedDate": "2026-07-10",
    "eventDate": "2026-07-11",
    "league": "UFC",
    "notes": "UFC 329: Max Holloway def. Conor McGregor."
  },
  {
    "id": "recwY9Ehxpyse1drk",
    "matchup": "Paddy Pimblett vs Benoit Saint Denis",
    "pickedWinner": "Paddy Pimblett",
    "confidence": 53,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "UFC 329: Paddy Pimblett def. Benoit Saint Denis."
  },
  {
    "id": "reconAtmsVXDUWIZI",
    "matchup": "Cody Durden vs Alessandro Costa",
    "pickedWinner": "Alessandro Costa",
    "confidence": 54,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Alessandro Costa def. Cody Durden by submission, round 2 (UFC 329)."
  },
  {
    "id": "recc6A8GDNfKDTN4e",
    "matchup": "Ryan Gandra vs Zachary Reese",
    "pickedWinner": "Zachary Reese",
    "confidence": 60,
    "result": "Loss",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Ryan Gandra def. Zachary Reese by KO, round 1 (UFC 329)."
  },
  {
    "id": "rec4S4incRlqLruVG",
    "matchup": "Damien Pinas vs Cesar Almeida",
    "pickedWinner": "Cesar Almeida",
    "confidence": 78,
    "result": "Loss",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Damian Pinas def. Cesar Almeida by KO, round 1."
  },
  {
    "id": "recESLCVPwGkZHXYB",
    "matchup": "Tracy Cortez vs Wang Cong",
    "pickedWinner": "Wang Cong",
    "confidence": 54,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Wang Cong def. Tracy Cortez by unanimous decision (UFC 329)."
  },
  {
    "id": "recUXK7CBKDLnpv0a",
    "matchup": "Luke Riley vs Kai Kamaka",
    "pickedWinner": "Kai Kamaka",
    "confidence": 59,
    "result": "Loss",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Luke Riley def. Kai Kamaka III by TKO, round 1 (UFC 329)."
  },
  {
    "id": "recDkEC5lvZGoVRxA",
    "matchup": "Garbrandt vs Yanez",
    "pickedWinner": "Adrian Yanez",
    "confidence": 57,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Adrian Yanez def. Cody Garbrandt by TKO, round 1 (UFC 329)."
  },
  {
    "id": "reclkzCvOVEN6UPsu",
    "matchup": "Gable Stevenson vs Elisha Ellison",
    "pickedWinner": "Gable Stevenson",
    "confidence": 94,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Gable Steveson def. Elisha Ellison by TKO, round 1 (UFC 329)."
  },
  {
    "id": "recM8urwHcGQsd7kR",
    "matchup": "Robert Whittaker vs Nikita Krylov",
    "pickedWinner": "Robert Whittaker",
    "confidence": 70,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Robert Whittaker def. Nikita Krylov by TKO, round 3 (UFC 329)."
  },
  {
    "id": "receRTg40fg9Xocni",
    "matchup": "King Green vs Terrance McKinney",
    "pickedWinner": "King Green",
    "confidence": 66,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "King Green def. Terrance McKinney by TKO, round 1 (UFC 329)."
  },
  {
    "id": "recCbVq8VQNmSV9c4",
    "matchup": "Brandon Royval vs Lone'er Kavanagh",
    "pickedWinner": "Brandon Royval",
    "confidence": 82,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Brandon Royval def. Lone'er Kavanagh by submission, round 3 (UFC 329)."
  },
  {
    "id": "recYDzzatUdd5WQYg",
    "matchup": "Cory Sandhagen vs Mario Bautista",
    "pickedWinner": "Cory Sandhagen",
    "confidence": 68,
    "result": "Loss",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "UFC 329: Mario Bautista def. Cory Sandhagen."
  }
];

function repairMojibake(s) {
  return String(s || "")
    .replace(/ΓÇÖ/g, "\u2019")
    .replace(/ΓÇÿ/g, "\u2018")
    .replace(/ΓÇ£/g, "\u201C")
    .replace(/ΓÇ¥/g, "\u201D")
    .replace(/ΓÇœ/g, "\u201C")
    .replace(/ΓÇ/g, "\u201D")
    .replace(/ΓÇô/g, "\u2013")
    .replace(/ΓÇö/g, "\u2014")
    .replace(/ΓÇª/g, "\u2026")
    .replace(/┬╖/g, "\u00B7")
    .replace(/├ù/g, "\u00D7")
    .replace(/â€™/g, "\u2019")
    .replace(/â€œ/g, "\u201C")
    .replace(/â€“/g, "\u2013")
    .replace(/â€”/g, "\u2014");
}

function cleanSamNotes(raw) {
  let notes = repairMojibake(raw);
  if (notes.includes("---FULLREPLY---")) {
    const parts = notes.split("---FULLREPLY---");
    notes = (parts[1] || parts[0]).trim();
  }
  notes = notes.split("---ODDSLINE---")[0];
  notes = notes
    .replace(/^Auto-logged from [^\n]+\n*/i, "")
    .replace(/^Refreshed from [^\n]+\n*/i, "")
    .replace(/^[·•]\s*Q:.*$/im, "")
    .replace(/\s*[·•]\s*Auto-graded[\s\S]*$/i, "")
    .replace(/\s*Auto-graded[\s\S]*$/i, "")
    .replace(/\s*POSTMORTEM:[\s\S]*$/i, "")
    .trim();
  return notes;
}

function sortPicksWithPendingTop(picksList) {
  return [...picksList].sort((a, b) => {
    const aPending = (a.result || '').toLowerCase() === 'pending';
    const bPending = (b.result || '').toLowerCase() === 'pending';
    if (aPending && !bPending) return -1;
    if (!aPending && bPending) return 1;
    return new Date(b.placedDate || 0) - new Date(a.placedDate || 0);
  });
}

export async function onRequest(context) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json; charset=utf-8"
  };

  if (context.request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const replica = await fetchReplicaRecords();
  if (replica && replica.length) {
    const allRecords = replica.filter((r) => {
      const league = String((r.fields || {}).League || "");
      const label = String((r.fields || {})["Bet Label"] || "");
      return /ufc|mma/i.test(league) || /ufc/i.test(label);
    });
    const rawPicks = allRecords.map((r) => {
      const fields = r.fields || {};
      let rawConf = fields["Confidence %"] || fields["Confidence"];
      let confNum = 70;
      if (typeof rawConf === "number") {
        confNum = rawConf <= 1 ? Math.round(rawConf * 100) : Math.round(rawConf);
      }
      const notesRaw = cleanSamNotes(fields["Notes"] || "");
      return {
        id: r.id,
        matchup: fields["Bet Label"] || fields["Matchup"] || fields["Name"] || "UFC Fight",
        pickedWinner: fields["Picked Winner"] || fields["Winner"] || fields["Pick"] || "N/A",
        confidence: confNum,
        result: (function (resVal) {
          const s = String(resVal || "").trim().toLowerCase();
          if (s === "win" || s === "won" || s === "correct" || s === "cover" || s === "covered") return "Win";
          if (s === "loss" || s === "lost" || s === "wrong" || s === "failed") return "Loss";
          if (s === "push") return "Push";
          return "Pending";
        })(fields["Result"] || fields["Status"] || fields["Outcome"]),
        placedDate: fields["Placed Date"] || r.createdTime?.split("T")[0] || "",
        eventDate: fields["Event Date"] || "",
        league: fields["League"] || "UFC",
        notes: notesRaw || "25,000-trial Monte Carlo UFC simulation."
      };
    });
    const picks = sortPicksWithPendingTop(rawPicks);
    return new Response(JSON.stringify({
      ok: true,
      source: "sheet_replica",
      count: picks.length,
      picks
    }), { status: 200, headers: corsHeaders });
  }

  return new Response(JSON.stringify({
    ok: true,
    source: "replica_unavailable",
    count: 0,
    picks: []
  }), { status: 200, headers: corsHeaders });
}
