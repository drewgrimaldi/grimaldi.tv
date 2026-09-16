/**
 * tennis.grimaldi.tv - Core Tennis Dataset
 * Fallback stories, upcoming matches, and sample Airtable-shaped picks.
 */

const TENNIS_DATA = {
  stories: [
    {
      id: "fallback-1",
      title: "US Open swing heats up as Cincinnati sets the hard-court table",
      category: "Grand Slams",
      date: "Aug 14, 2026",
      timestamp: Date.now() - 3600000,
      readTime: "4 min read",
      author: "Grimaldi Tennis Desk",
      summary: "The hard-court stretch into Flushing Meadows is the last major proving ground of the season. Rankings, surfaces, and fatigue all stack into SAM's tennis model.",
      image: "https://a.espncdn.com/i/leaguelogos/tennis/500/atp.png",
      featured: true,
      content: `<p class="lead">The Cincinnati-to-US-Open swing is the most compressed stretch on the hard-court calendar.</p><p>ATP and WTA players are managing load, surface speed, and humidity — the same Stadium Intelligence factors SAM already folds into tennis matchups on ai.grimaldi.tv.</p><p>Subscriber tennis picks on this site pull live from the same Grimaldi Bets Airtable used by football, MLB, and UFC.</p>`
    },
    {
      id: "fallback-2",
      title: "ATP rankings race: Masters points still moving the US Open seed board",
      category: "ATP",
      date: "Aug 13, 2026",
      timestamp: Date.now() - 7200000,
      readTime: "3 min read",
      author: "Grimaldi Tennis Desk",
      summary: "Late-summer Masters results are still reshuffling the top of the ATP seed list heading into New York.",
      image: "https://a.espncdn.com/i/leaguelogos/tennis/500/atp.png",
      featured: false,
      content: `<p class="lead">A single Cincinnati run can swing a US Open seed by several spots.</p><p>SAM verifies every tennis matchup against ESPN's current ATP player data before a pick is logged — no estimated power ratings, no invented opponents.</p>`
    },
    {
      id: "fallback-3",
      title: "WTA hard-court form watch: first-strike tennis vs. grinders",
      category: "WTA",
      date: "Aug 13, 2026",
      timestamp: Date.now() - 10800000,
      readTime: "3 min read",
      author: "Grimaldi Tennis Desk",
      summary: "Heat and indoor-speed notes flip the WTA matchup script. Aggressive first-strike players get a real edge when the ball is flying.",
      image: "https://a.espncdn.com/i/leaguelogos/tennis/500/wta.png",
      featured: false,
      content: `<p class="lead">Hot, dry hard courts reward first-strike tennis. Humid sessions fluff the ball and slow the court.</p><p>Those Stadium Intelligence notes now appear on every verified Tennis/WTA/ITF prediction SAM produces.</p>`
    }
  ],
  upcomingMatches: [
    {
      id: "tn-1",
      league: "ATP",
      title: "Sinner vs Alcaraz",
      tournament: "Cincinnati Open",
      venue: "Lindner Family Tennis Center",
      date: "Aug 16",
      time: "TBD",
      p1: { name: "Jannik Sinner", score: "-" },
      p2: { name: "Carlos Alcaraz", score: "-" }
    },
    {
      id: "tn-2",
      league: "WTA",
      title: "Swiatek vs Sabalenka",
      tournament: "Cincinnati Open",
      venue: "Lindner Family Tennis Center",
      date: "Aug 16",
      time: "TBD",
      p1: { name: "Iga Swiatek", score: "-" },
      p2: { name: "Aryna Sabalenka", score: "-" }
    }
  ],
  fallbackPicks: []
};

window.TENNIS_DATA = TENNIS_DATA;
