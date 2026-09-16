/**
 * wnba.grimaldi.tv - Core WNBA Dataset
 * Fallback stories only. Live picks come from Airtable via /api/wnba-picks.
 */

const WNBA_DATA = {
  stories: [
    {
      id: "fallback-1",
      title: "WNBA playoff picture: seeding still moving on the ESPN board",
      category: "WNBA",
      date: "Aug 19, 2026",
      timestamp: Date.now() - 3600000,
      readTime: "4 min read",
      author: "Grimaldi WNBA Desk",
      summary: "Conference standings and remaining schedule still decide home court. SAM verifies every WNBA matchup against the live ESPN board before a pick is logged.",
      image: "https://a.espncdn.com/i/teamlogos/leagues/500/wnba.png",
      featured: true,
      content: `<p class="lead">The WNBA board is still live. Seeding, rest, and injuries all stack into SAM's WNBA model.</p><p>Subscriber WNBA picks on this site pull from the same Grimaldi Bets Airtable used by football, MLB, tennis, and UFC.</p>`
    },
    {
      id: "fallback-2",
      title: "How Grimaldi Bets logs WNBA: one verified game, one Airtable row",
      category: "WNBA",
      date: "Aug 18, 2026",
      timestamp: Date.now() - 7200000,
      readTime: "3 min read",
      author: "Grimaldi WNBA Desk",
      summary: "Run today on ai.grimaldi.tv writes each leftover WNBA game once. This site reads that table — it does not invent matchups.",
      image: "https://a.espncdn.com/i/teamlogos/leagues/500/wnba.png",
      featured: false,
      content: `<p class="lead">Logging is the function. Already-run games return the stored writeup, not another 25,000-trial sim.</p><p>Sign in here to see pending and graded WNBA picks the same way you see them on mlb.grimaldi.tv and tennis.grimaldi.tv.</p>`
    }
  ],
  fallbackPicks: []
};

window.WNBA_DATA = WNBA_DATA;
