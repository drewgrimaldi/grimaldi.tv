/**
 * basketball.grimaldi.tv - fallback stories only.
 * Live picks come from Airtable via /api/basketball-picks (NBA + NCAAB).
 */

const BASKETBALL_DATA = {
  stories: [
    {
      id: "fallback-1",
      title: "NBA and NCAAB board: SAM logs one verified game at a time",
      category: "NBA",
      date: "Aug 25, 2026",
      timestamp: Date.now() - 3600000,
      readTime: "3 min read",
      author: "Grimaldi Basketball Desk",
      summary: "This site reads the same Grimaldi Bets Airtable as football, MLB, tennis, UFC, and WNBA. It does not invent matchups.",
      image: "https://a.espncdn.com/i/teamlogos/leagues/500/nba.png",
      featured: true,
      content: `<p class="lead">NBA and college basketball picks on this page are rows SAM already logged.</p><p>Run today on ai.grimaldi.tv writes each leftover game once. Anyone asking later gets that stored writeup.</p>`
    },
    {
      id: "fallback-2",
      title: "College basketball (NCAAB) uses the same Airtable log as the NBA",
      category: "NCAAB",
      date: "Aug 25, 2026",
      timestamp: Date.now() - 7200000,
      readTime: "3 min read",
      author: "Grimaldi Basketball Desk",
      summary: "League labels NBA, NCAAB, College Basketball, and NCAA Mens Basketball all land here. Pending picks sit on top.",
      image: "https://a.espncdn.com/i/teamlogos/ncaa/500/ncaa.png",
      featured: false,
      content: `<p class="lead">Football.grimaldi.tv covers NFL and NCAAF. This site covers NBA and NCAAB the same way.</p><p>Stories and the live ESPN board stay free. Sign in to see Grimaldi Bets.</p>`
    }
  ],
  fallbackPicks: []
};

window.BASKETBALL_DATA = BASKETBALL_DATA;
