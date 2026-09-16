/**
 * MLB.GRIMALDI.TV - Comprehensive MLB Database & Simulation Specs
 * 30 MLB Teams, Ace Pitchers, Live Stats, and Fallback News & Picks
 */

const MLB_DATA = {
  teams: [
    {
      id: "nyy",
      name: "New York Yankees",
      abbrev: "NYY",
      city: "New York",
      league: "AL East",
      logo: "https://a.espncdn.com/i/teamlogos/mlb/500/nyy.png",
      colors: { primary: "#003087", secondary: "#e3d4ad", accent: "#0c2340" },
      record: { wins: 66, losses: 46, pct: ".589" },
      stats: {
        runsPerGame: 5.12,
        teamEra: 3.65,
        teamOps: .778,
        whip: 1.21,
        bullpenEra: 3.42,
        homeRecord: "34-21",
        awayRecord: "32-25",
        hrPerGame: 1.48
      },
      ace: {
        name: "Gerrit Cole",
        hand: "RHP",
        era: 2.85,
        whip: 1.04,
        strikeouts: 168,
        ip: 142.0,
        record: "11-4"
      },
      keyHitter: {
        name: "Aaron Judge",
        pos: "CF",
        avg: .322,
        hr: 38,
        rbi: 96,
        ops: 1.145
      }
    },
    {
      id: "lad",
      name: "Los Angeles Dodgers",
      abbrev: "LAD",
      city: "Los Angeles",
      league: "NL West",
      logo: "https://a.espncdn.com/i/teamlogos/mlb/500/lad.png",
      colors: { primary: "#005a9c", secondary: "#ef3e42", accent: "#ffffff" },
      record: { wins: 68, losses: 44, pct: ".607" },
      stats: {
        runsPerGame: 5.28,
        teamEra: 3.72,
        teamOps: .785,
        whip: 1.20,
        bullpenEra: 3.35,
        homeRecord: "37-19",
        awayRecord: "31-25",
        hrPerGame: 1.55
      },
      ace: {
        name: "Tyler Glasnow",
        hand: "RHP",
        era: 3.10,
        whip: 0.98,
        strikeouts: 172,
        ip: 131.0,
        record: "10-5"
      },
      keyHitter: {
        name: "Shohei Ohtani",
        pos: "DH",
        avg: .308,
        hr: 37,
        rbi: 88,
        ops: 1.025
      }
    },
    {
      id: "bos",
      name: "Boston Red Sox",
      abbrev: "BOS",
      city: "Boston",
      league: "AL East",
      logo: "https://a.espncdn.com/i/teamlogos/mlb/500/bos.png",
      colors: { primary: "#bd3039", secondary: "#0c2340", accent: "#ffffff" },
      record: { wins: 59, losses: 51, pct: ".536" },
      stats: {
        runsPerGame: 4.88,
        teamEra: 4.02,
        teamOps: .755,
        whip: 1.26,
        bullpenEra: 3.95,
        homeRecord: "29-25",
        awayRecord: "30-26",
        hrPerGame: 1.28
      },
      ace: {
        name: "Tanner Houck",
        hand: "RHP",
        era: 3.22,
        whip: 1.15,
        strikeouts: 135,
        ip: 134.0,
        record: "9-7"
      },
      keyHitter: {
        name: "Rafael Devers",
        pos: "3B",
        avg: .295,
        hr: 25,
        rbi: 73,
        ops: .918
      }
    },
    {
      id: "sdp",
      name: "San Diego Padres",
      abbrev: "SD",
      city: "San Diego",
      league: "NL West",
      logo: "https://a.espncdn.com/i/teamlogos/mlb/500/sd.png",
      colors: { primary: "#2f241d", secondary: "#ffc425", accent: "#ffffff" },
      record: { wins: 62, losses: 50, pct: ".554" },
      stats: {
        runsPerGame: 4.75,
        teamEra: 3.88,
        teamOps: .748,
        whip: 1.22,
        bullpenEra: 3.55,
        homeRecord: "32-23",
        awayRecord: "30-27",
        hrPerGame: 1.18
      },
      ace: {
        name: "Dylan Cease",
        hand: "RHP",
        era: 3.42,
        whip: 1.08,
        strikeouts: 176,
        ip: 139.1,
        record: "11-8"
      },
      keyHitter: {
        name: "Fernando Tatis Jr.",
        pos: "RF",
        avg: .279,
        hr: 18,
        rbi: 54,
        ops: .832
      }
    },
    {
      id: "atl",
      name: "Atlanta Braves",
      abbrev: "ATL",
      city: "Atlanta",
      league: "NL East",
      logo: "https://a.espncdn.com/i/teamlogos/mlb/500/atl.png",
      colors: { primary: "#ce1141", secondary: "#13274f", accent: "#eaaa00" },
      record: { wins: 60, losses: 51, pct: ".541" },
      stats: {
        runsPerGame: 4.45,
        teamEra: 3.58,
        teamOps: .728,
        whip: 1.19,
        bullpenEra: 3.32,
        homeRecord: "32-22",
        awayRecord: "28-29",
        hrPerGame: 1.32
      },
      ace: {
        name: "Chris Sale",
        hand: "LHP",
        era: 2.71,
        whip: 0.95,
        strikeouts: 165,
        ip: 129.2,
        record: "13-3"
      },
      keyHitter: {
        name: "Marcell Ozuna",
        pos: "DH",
        avg: .302,
        hr: 32,
        rbi: 89,
        ops: .960
      }
    },
    {
      id: "phi",
      name: "Philadelphia Phillies",
      abbrev: "PHI",
      city: "Philadelphia",
      league: "NL East",
      logo: "https://a.espncdn.com/i/teamlogos/mlb/500/phi.png",
      colors: { primary: "#e7161b", secondary: "#002d72", accent: "#ffffff" },
      record: { wins: 66, losses: 45, pct: ".595" },
      stats: {
        runsPerGame: 4.92,
        teamEra: 3.68,
        teamOps: .756,
        whip: 1.18,
        bullpenEra: 3.60,
        homeRecord: "38-20",
        awayRecord: "28-25",
        hrPerGame: 1.25
      },
      ace: {
        name: "Zack Wheeler",
        hand: "RHP",
        era: 2.89,
        whip: 1.00,
        strikeouts: 156,
        ip: 136.2,
        record: "11-5"
      },
      keyHitter: {
        name: "Bryce Harper",
        pos: "1B",
        avg: .284,
        hr: 25,
        rbi: 71,
        ops: .910
      }
    },
    {
      id: "hou",
      name: "Houston Astros",
      abbrev: "HOU",
      city: "Houston",
      league: "AL West",
      logo: "https://a.espncdn.com/i/teamlogos/mlb/500/hou.png",
      colors: { primary: "#002d62", secondary: "#eb6e1f", accent: "#ffffff" },
      record: { wins: 59, losses: 53, pct: ".527" },
      stats: {
        runsPerGame: 4.70,
        teamEra: 3.98,
        teamOps: .745,
        whip: 1.24,
        bullpenEra: 3.65,
        homeRecord: "31-25",
        awayRecord: "28-28",
        hrPerGame: 1.21
      },
      ace: {
        name: "Framber Valdez",
        hand: "LHP",
        era: 3.38,
        whip: 1.21,
        strikeouts: 118,
        ip: 122.1,
        record: "10-5"
      },
      keyHitter: {
        name: "Yordan Alvarez",
        pos: "DH",
        avg: .303,
        hr: 22,
        rbi: 62,
        ops: .935
      }
    },
    {
      id: "bal",
      name: "Baltimore Orioles",
      abbrev: "BAL",
      city: "Baltimore",
      league: "AL East",
      logo: "https://a.espncdn.com/i/teamlogos/mlb/500/bal.png",
      colors: { primary: "#df4601", secondary: "#000000", accent: "#ffffff" },
      record: { wins: 67, losses: 46, pct: ".593" },
      stats: {
        runsPerGame: 5.08,
        teamEra: 3.82,
        teamOps: .768,
        whip: 1.22,
        bullpenEra: 3.75,
        homeRecord: "34-24",
        awayRecord: "33-22",
        hrPerGame: 1.52
      },
      ace: {
        name: "Corbin Burnes",
        hand: "RHP",
        era: 2.47,
        whip: 1.07,
        strikeouts: 137,
        ip: 142.1,
        record: "12-4"
      },
      keyHitter: {
        name: "Gunnar Henderson",
        pos: "SS",
        avg: .290,
        hr: 29,
        rbi: 69,
        ops: .932
      }
    },
    {
      id: "cle",
      name: "Cleveland Guardians",
      abbrev: "CLE",
      city: "Cleveland",
      league: "AL Central",
      logo: "https://a.espncdn.com/i/teamlogos/mlb/500/cle.png",
      colors: { primary: "#002b5c", secondary: "#e31937", accent: "#ffffff" },
      record: { wins: 67, losses: 44, pct: ".604" },
      stats: {
        runsPerGame: 4.65,
        teamEra: 3.62,
        teamOps: .715,
        whip: 1.20,
        bullpenEra: 2.68,
        homeRecord: "35-17",
        awayRecord: "32-27",
        hrPerGame: 1.15
      },
      ace: {
        name: "Tanner Bibee",
        hand: "RHP",
        era: 3.48,
        whip: 1.10,
        strikeouts: 132,
        ip: 124.0,
        record: "9-4"
      },
      keyHitter: {
        name: "Jose Ramirez",
        pos: "3B",
        avg: .281,
        hr: 29,
        rbi: 93,
        ops: .872
      }
    },
    {
      id: "chc",
      name: "Chicago Cubs",
      abbrev: "CHC",
      city: "Chicago",
      league: "NL Central",
      logo: "https://a.espncdn.com/i/teamlogos/mlb/500/chc.png",
      colors: { primary: "#0e3386", secondary: "#cc3433", accent: "#ffffff" },
      record: { wins: 56, losses: 58, pct: ".491" },
      stats: {
        runsPerGame: 4.22,
        teamEra: 3.80,
        teamOps: .702,
        whip: 1.23,
        bullpenEra: 3.85,
        homeRecord: "30-26",
        awayRecord: "26-32",
        hrPerGame: 1.05
      },
      ace: {
        name: "Shota Imanaga",
        hand: "LHP",
        era: 3.08,
        whip: 1.08,
        strikeouts: 128,
        ip: 119.2,
        record: "9-2"
      },
      keyHitter: {
        name: "Cody Bellinger",
        pos: "OF",
        avg: .271,
        hr: 13,
        rbi: 45,
        ops: .755
      }
    },
    {
      id: "nym",
      name: "New York Mets",
      abbrev: "NYM",
      city: "New York",
      league: "NL East",
      logo: "https://a.espncdn.com/i/teamlogos/mlb/500/nym.png",
      colors: { primary: "#002d62", secondary: "#ff5910", accent: "#ffffff" },
      record: { wins: 58, losses: 53, pct: ".523" },
      stats: {
        runsPerGame: 4.82,
        teamEra: 4.12,
        teamOps: .748,
        whip: 1.28,
        bullpenEra: 4.02,
        homeRecord: "29-28",
        awayRecord: "29-25",
        hrPerGame: 1.30
      },
      ace: {
        name: "Kodai Senga",
        hand: "RHP",
        era: 3.15,
        whip: 1.18,
        strikeouts: 140,
        ip: 120.0,
        record: "8-4"
      },
      keyHitter: {
        name: "Francisco Lindor",
        pos: "SS",
        avg: .258,
        hr: 22,
        rbi: 64,
        ops: .792
      }
    },
    {
      id: "sea",
      name: "Seattle Mariners",
      abbrev: "SEA",
      city: "Seattle",
      league: "AL West",
      logo: "https://a.espncdn.com/i/teamlogos/mlb/500/sea.png",
      colors: { primary: "#0c2340", secondary: "#005c5c", accent: "#c4ced4" },
      record: { wins: 59, losses: 53, pct: ".527" },
      stats: {
        runsPerGame: 3.98,
        teamEra: 3.48,
        teamOps: .675,
        whip: 1.08,
        bullpenEra: 3.52,
        homeRecord: "33-22",
        awayRecord: "26-31",
        hrPerGame: 1.10
      },
      ace: {
        name: "Logan Gilbert",
        hand: "RHP",
        era: 3.05,
        whip: 0.89,
        strikeouts: 149,
        ip: 147.2,
        record: "6-7"
      },
      keyHitter: {
        name: "Julio Rodriguez",
        pos: "CF",
        avg: .263,
        hr: 11,
        rbi: 37,
        ops: .715
      }
    }
  ],

  upcomingGames: [
    {
      id: "g1",
      title: "New York Yankees vs. Boston Red Sox",
      venue: "Yankee Stadium, Bronx, NY",
      time: "7:05 PM ET",
      date: "August 5, 2026",
      broadcast: "YES Network / NESN / ESPN+",
      pitcher1: { name: "Gerrit Cole", era: "2.85", record: "11-4" },
      pitcher2: { name: "Tanner Houck", era: "3.22", record: "9-7" },
      odds: { home: "-145", away: "+125", overUnder: "8.5" },
      t1Id: "nyy",
      t2Id: "bos"
    },
    {
      id: "g2",
      title: "Los Angeles Dodgers vs. San Diego Padres",
      venue: "Dodger Stadium, Los Angeles, CA",
      time: "10:10 PM ET",
      date: "August 5, 2026",
      broadcast: "SportsNet LA / SDPA",
      pitcher1: { name: "Tyler Glasnow", era: "3.10", record: "10-5" },
      pitcher2: { name: "Dylan Cease", era: "3.42", record: "11-8" },
      odds: { home: "-130", away: "+110", overUnder: "7.5" },
      t1Id: "lad",
      t2Id: "sdp"
    },
    {
      id: "g3",
      title: "Atlanta Braves vs. Philadelphia Phillies",
      venue: "Citizens Bank Park, Philadelphia, PA",
      time: "6:40 PM ET",
      date: "August 6, 2026",
      broadcast: "Bally Sports South / NBC Sports PHI",
      pitcher1: { name: "Chris Sale", era: "2.71", record: "13-3" },
      pitcher2: { name: "Zack Wheeler", era: "2.89", record: "11-5" },
      odds: { home: "-115", away: "-105", overUnder: "7.0" },
      t1Id: "atl",
      t2Id: "phi"
    },
    {
      id: "g4",
      title: "Houston Astros vs. Texas Rangers",
      venue: "Minute Maid Park, Houston, TX",
      time: "8:10 PM ET",
      date: "August 6, 2026",
      broadcast: "Space City Home Network / MLB Network",
      pitcher1: { name: "Framber Valdez", era: "3.38", record: "10-5" },
      pitcher2: { name: "Nathan Eovaldi", era: "3.60", record: "8-6" },
      odds: { home: "-120", away: "+100", overUnder: "8.5" },
      t1Id: "hou",
      t2Id: "bos"
    }
  ],

  stories: [
    {
      id: "story-1",
      title: "MLB Trade Deadline Fallout: Winner, Losers & Pennant Race Impact",
      category: "Pennant Race",
      date: "Aug 5, 2026",
      timestamp: Date.now() - 3600000,
      readTime: "5 min read",
      author: "Grimaldi TV MLB Insider",
      summary: "How key deadline moves by contenders have altered playoff odds and pitching rotations down the stretch.",
      image: "https://a.espncdn.com/i/teamlogos/mlb/500/nyy.png",
      featured: true,
      content: `
        <p class="lead">The dust has settled on another wild MLB trade deadline, and front offices across the country have made their definitive bets for October baseball.</p>
        <p>From bullpen upgrades in the National League West to power bat additions in the American League East, depth will be the ultimate differentiator over the final 50 games of the regular season.</p>
        <h3>Key Takeaways</h3>
        <ul>
          <li><strong>Yankees:</strong> Reinforced their bullpen with two high-leverage arms to protect late leads.</li>
          <li><strong>Dodgers:</strong> Added starting rotation insurance to manage innings for their aces.</li>
          <li><strong>Phillies:</strong> Slotted in a high-contact outfielder to balance their lineup against elite lefties.</li>
        </ul>
      `
    },
    {
      id: "story-2",
      title: "Aaron Judge vs Shohei Ohtani: The Historical MVP Chase Continues",
      category: "MVP Race",
      date: "Aug 5, 2026",
      timestamp: Date.now() - 7200000,
      readTime: "4 min read",
      author: "Stats Analytics Desk",
      summary: "Comparing advanced metrics (wRC+, WAR, Barrel %) as both superstars put up jaw-dropping numbers.",
      image: "https://a.espncdn.com/i/teamlogos/mlb/500/lad.png",
      featured: false,
      content: `
        <p class="lead">Baseball fans are witnessing one of the greatest dual-league slugging displays in modern history.</p>
        <p>Judge is pacing the AL with an astonishing 1.145 OPS, while Ohtani continues to terrorize NL pitching with 37 home runs and 25 stolen bases.</p>
      `
    },
    {
      id: "story-3",
      title: "Cy Young Power Rankings: Chris Sale & Gerrit Cole Lead Pitching Duels",
      category: "Cy Young Watch",
      date: "Aug 4, 2026",
      timestamp: Date.now() - 14400000,
      readTime: "3 min read",
      author: "Pitching Digest",
      summary: "Analyzing ERA titles, strikeout rates, and WHIP metrics heading into crucial August starts.",
      image: "https://a.espncdn.com/i/teamlogos/mlb/500/atl.png",
      featured: false,
      content: `
        <p class="lead">Dominant starting pitching remains the cornerstone of any championship run.</p>
        <p>Chris Sale's resurgence in Atlanta (2.71 ERA, 165 Ks) and Gerrit Cole's consistency in New York have established them as frontrunners for baseball's top pitching honor.</p>
      `
    }
  ]
};

if (typeof window !== 'undefined') { window.MLB_DATA = MLB_DATA; }
if (typeof module !== 'undefined') { module.exports = MLB_DATA; }

