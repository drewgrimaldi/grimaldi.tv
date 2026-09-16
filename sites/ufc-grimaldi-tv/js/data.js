/**
 * UFC.GRIMALDI.TV - Comprehensive UFC & MMA Data Store
 */

const UFC_DATA = {
  fighters: [
    {
      id: "topuria",
      name: "Ilia Topuria",
      nickname: "El Matador",
      division: "Featherweight",
      isChampion: true,
      rank: "C",
      record: { wins: 16, losses: 0, draws: 0, kos: 6, subs: 8, decs: 2 },
      physical: {
        height: "5' 7\"",
        heightCm: 170,
        reach: "69.0\"",
        reachCm: 175,
        stance: "Orthodox",
        age: 29,
        country: "Spain / Georgia",
        flag: "🇪🇸"
      },
      stats: {
        slpm: 4.40, // Significant Strikes Landed per Min
        strAcc: 46, // Striking Accuracy %
        strDef: 65, // Strike Defense %
        sapm: 3.35, // Significant Strikes Absorbed per Min
        tdAvg: 1.92, // Takedowns Avg per 15 min
        tdAcc: 44, // Takedown Accuracy %
        tdDef: 92, // Takedown Defense %
        subAvg: 1.3  // Submission Avg per 15 min
      },
      radar: {
        strikingPower: 98,
        speed: 94,
        wrestling: 88,
        jiuJitsu: 92,
        cardio: 90,
        defense: 91
      },
      winMethodPct: { ko: 38, sub: 50, dec: 12 },
      bio: "Undefeated UFC Featherweight Champion known for surgical boxing power, elite Greco-Roman wrestling base, and explosive KO victories over Alexander Volkanovski and Max Holloway.",
      style: "Boxing / Greco-Roman Wrestling",
      team: "Climent Club",
      avatarBg: "linear-gradient(135deg, #1e0505 0%, #4a0000 100%)",
      recentForm: ["W", "W", "W", "W", "W"]
    },
    {
      id: "volkanovski",
      name: "Alexander Volkanovski",
      nickname: "The Great",
      division: "Featherweight",
      isChampion: false,
      rank: "#1",
      record: { wins: 26, losses: 4, draws: 0, kos: 13, subs: 3, decs: 10 },
      physical: {
        height: "5' 6\"",
        heightCm: 168,
        reach: "71.5\"",
        reachCm: 182,
        stance: "Orthodox",
        age: 37,
        country: "Australia",
        flag: "🇦🇺"
      },
      stats: {
        slpm: 6.19,
        strAcc: 51,
        strDef: 58,
        sapm: 3.42,
        tdAvg: 1.77,
        tdAcc: 37,
        tdDef: 71,
        subAvg: 0.2
      },
      radar: {
        strikingPower: 86,
        speed: 91,
        wrestling: 92,
        jiuJitsu: 85,
        cardio: 99,
        defense: 89
      },
      winMethodPct: { ko: 50, sub: 12, dec: 38 },
      bio: "Former long-reigning Featherweight king and pound-for-pound legend recognized for legendary cardio pace, leg kicks, relentless volume, and championship fight IQ.",
      style: "Kickboxing / Freestyle Wrestling",
      team: "City Kickboxing",
      avatarBg: "linear-gradient(135deg, #05141e 0%, #003254 100%)",
      recentForm: ["L", "L", "W", "L", "W"]
    },
    {
      id: "makhachev",
      name: "Islam Makhachev",
      nickname: "Dagestani Dominator",
      division: "Lightweight",
      isChampion: true,
      rank: "P4P #1",
      record: { wins: 27, losses: 1, draws: 0, kos: 5, subs: 12, decs: 10 },
      physical: {
        height: "5' 10\"",
        heightCm: 178,
        reach: "70.5\"",
        reachCm: 179,
        stance: "Southpaw",
        age: 34,
        country: "Russia",
        flag: "🇷🇺"
      },
      stats: {
        slpm: 3.88,
        strAcc: 60,
        strDef: 61,
        sapm: 1.34,
        tdAvg: 3.17,
        tdAcc: 61,
        tdDef: 90,
        subAvg: 1.2
      },
      radar: {
        strikingPower: 89,
        speed: 88,
        wrestling: 99,
        jiuJitsu: 97,
        cardio: 96,
        defense: 96
      },
      winMethodPct: { ko: 19, sub: 44, dec: 37 },
      bio: "UFC Lightweight Champion trained by Khabib Nurmagomedov. Combines suffocating Combat Sambo grappling with pinpoint Southpaw striking precision.",
      style: "Combat Sambo / Judo / Muay Thai",
      team: "Eagles MMA",
      avatarBg: "linear-gradient(135deg, #0f1c07 0%, #204709 100%)",
      recentForm: ["W", "W", "W", "W", "W"]
    },
    {
      id: "tsarukyan",
      name: "Arman Tsarukyan",
      nickname: "Ahalkalakets",
      division: "Lightweight",
      isChampion: false,
      rank: "#1",
      record: { wins: 22, losses: 3, draws: 0, kos: 9, subs: 5, decs: 8 },
      physical: {
        height: "5' 7\"",
        heightCm: 170,
        reach: "72.5\"",
        reachCm: 184,
        stance: "Orthodox",
        age: 29,
        country: "Armenia / Russia",
        flag: "🇦🇲"
      },
      stats: {
        slpm: 3.84,
        strAcc: 48,
        strDef: 54,
        sapm: 2.65,
        tdAvg: 3.32,
        tdAcc: 36,
        tdDef: 75,
        subAvg: 1.0
      },
      radar: {
        strikingPower: 88,
        speed: 93,
        wrestling: 95,
        jiuJitsu: 90,
        cardio: 94,
        defense: 87
      },
      winMethodPct: { ko: 41, sub: 23, dec: 36 },
      bio: "Dynamic lightweight contender boasting elite freestyle wrestling scramble capabilities, crushing ground-and-pound, and explosive head kick knockouts.",
      style: "Freestyle Wrestling / MMA",
      team: "American Top Team",
      avatarBg: "linear-gradient(135deg, #1d1805 0%, #473809 100%)",
      recentForm: ["W", "W", "W", "W", "L"]
    },
    {
      id: "pereira",
      name: "Alex Pereira",
      nickname: "Poatan",
      division: "Light Heavyweight",
      isChampion: true,
      rank: "C",
      record: { wins: 12, losses: 2, draws: 0, kos: 10, subs: 0, decs: 2 },
      physical: {
        height: "6' 4\"",
        heightCm: 193,
        reach: "79.0\"",
        reachCm: 200,
        stance: "Orthodox",
        age: 38,
        country: "Brazil",
        flag: "🇧🇷"
      },
      stats: {
        slpm: 5.23,
        strAcc: 63,
        strDef: 51,
        sapm: 3.51,
        tdAvg: 0.18,
        tdAcc: 100,
        tdDef: 70,
        subAvg: 0.0
      },
      radar: {
        strikingPower: 100,
        speed: 87,
        wrestling: 72,
        jiuJitsu: 70,
        cardio: 88,
        defense: 84
      },
      winMethodPct: { ko: 83, sub: 0, dec: 17 },
      bio: "Former Glory Kickboxing two-division world champion and current UFC Light Heavyweight King. Possesses arguably the most devastating left hook in combat sports history.",
      style: "Kickboxing / Muay Thai",
      team: "Teixeira MMA Fitness",
      avatarBg: "linear-gradient(135deg, #1c051a 0%, #460942 100%)",
      recentForm: ["W", "W", "W", "W", "W"]
    },
    {
      id: "ankalaev",
      name: "Magomed Ankalaev",
      nickname: "The Dagestani Sniper",
      division: "Light Heavyweight",
      isChampion: false,
      rank: "#1",
      record: { wins: 20, losses: 1, draws: 1, kos: 10, subs: 0, decs: 10 },
      physical: {
        height: "6' 3\"",
        heightCm: 190,
        reach: "75.5\"",
        reachCm: 192,
        stance: "Southpaw",
        age: 33,
        country: "Russia",
        flag: "🇷🇺"
      },
      stats: {
        slpm: 3.64,
        strAcc: 52,
        strDef: 59,
        sapm: 2.25,
        tdAvg: 1.02,
        tdAcc: 31,
        tdDef: 86,
        subAvg: 0.0
      },
      radar: {
        strikingPower: 92,
        speed: 86,
        wrestling: 94,
        jiuJitsu: 82,
        cardio: 91,
        defense: 93
      },
      winMethodPct: { ko: 50, sub: 0, dec: 50 },
      bio: "Stoic, tactical light heavyweight counter-striker and Greco-Roman wrestler with a 13-fight UFC unbeaten streak and devastating low kick counter-game.",
      style: "Greco-Roman Wrestling / Sambo",
      team: "Gorets FC",
      avatarBg: "linear-gradient(135deg, #0c181f 0%, #173d52 100%)",
      recentForm: ["W", "W", "NC", "D", "W"]
    },
    {
      id: "omalley",
      name: "Sean O'Malley",
      nickname: "Suga",
      division: "Bantamweight",
      isChampion: false,
      rank: "#1",
      record: { wins: 18, losses: 2, draws: 0, kos: 12, subs: 1, decs: 5 },
      physical: {
        height: "5' 11\"",
        heightCm: 180,
        reach: "72.0\"",
        reachCm: 183,
        stance: "Switch",
        age: 31,
        country: "USA",
        flag: "🇺🇸"
      },
      stats: {
        slpm: 7.29,
        strAcc: 61,
        strDef: 62,
        sapm: 3.52,
        tdAvg: 0.42,
        tdAcc: 42,
        tdDef: 62,
        subAvg: 0.3
      },
      radar: {
        strikingPower: 94,
        speed: 97,
        wrestling: 74,
        jiuJitsu: 78,
        cardio: 89,
        defense: 85
      },
      winMethodPct: { ko: 67, sub: 6, dec: 27 },
      bio: "Global superstar and master range sniper featuring dynamic switch-stance movement, incredible accuracy, and one-punch KO power at 135 lbs.",
      style: "Sniper Boxing / Taekwondo",
      team: "MMA Lab",
      avatarBg: "linear-gradient(135deg, #24051a 0%, #570a40 100%)",
      recentForm: ["L", "W", "W", "W", "W"]
    },
    {
      id: "dvalishvili",
      name: "Merab Dvalishvili",
      nickname: "The Machine",
      division: "Bantamweight",
      isChampion: true,
      rank: "C",
      record: { wins: 18, losses: 4, draws: 0, kos: 3, subs: 1, decs: 14 },
      physical: {
        height: "5' 6\"",
        heightCm: 168,
        reach: "68.0\"",
        reachCm: 173,
        stance: "Orthodox",
        age: 35,
        country: "Georgia",
        flag: "🇬🇪"
      },
      stats: {
        slpm: 4.50,
        strAcc: 41,
        strDef: 57,
        sapm: 2.37,
        tdAvg: 6.43,
        tdAcc: 36,
        tdDef: 80,
        subAvg: 0.3
      },
      radar: {
        strikingPower: 75,
        speed: 92,
        wrestling: 100,
        jiuJitsu: 86,
        cardio: 100,
        defense: 90
      },
      winMethodPct: { ko: 17, sub: 5, dec: 78 },
      bio: "UFC Bantamweight Champion who holds the record for most takedown attempts in UFC history. Powered by an unmatched cardio engine and non-stop wrestling chain pressure.",
      style: "Sambo / Judo / Pace Wrestling",
      team: "Serra-Longo Fight Team",
      avatarBg: "linear-gradient(135deg, #181906 0%, #444709 100%)",
      recentForm: ["W", "W", "W", "W", "W"]
    },
    {
      id: "jones",
      name: "Jon Jones",
      nickname: "Bones",
      division: "Heavyweight",
      isChampion: true,
      rank: "C",
      record: { wins: 28, losses: 1, draws: 0, kos: 11, subs: 7, decs: 10 },
      physical: {
        height: "6' 4\"",
        heightCm: 193,
        reach: "84.5\"",
        reachCm: 215,
        stance: "Orthodox",
        age: 38,
        country: "USA",
        flag: "🇺🇸"
      },
      stats: {
        slpm: 4.30,
        strAcc: 58,
        strDef: 64,
        sapm: 2.02,
        tdAvg: 1.90,
        tdAcc: 45,
        tdDef: 95,
        subAvg: 0.5
      },
      radar: {
        strikingPower: 93,
        speed: 89,
        wrestling: 98,
        jiuJitsu: 94,
        cardio: 92,
        defense: 98
      },
      winMethodPct: { ko: 39, sub: 25, dec: 36 },
      bio: "Consensus GOAT of mixed martial arts. Longest reigning Light Heavyweight king who moved up to capture the Heavyweight crown with unmatched reach, oblique kicks, and fight IQ.",
      style: "Gaidojutsu / Greco-Roman Wrestling",
      team: "Fight Ready",
      avatarBg: "linear-gradient(135deg, #170d05 0%, #442409 100%)",
      recentForm: ["W", "W", "W", "W", "W"]
    },
    {
      id: "aspinall",
      name: "Tom Aspinall",
      nickname: "The Honey Badger",
      division: "Heavyweight",
      isChampion: true,
      rank: "Interim C",
      record: { wins: 15, losses: 3, draws: 0, kos: 12, subs: 3, decs: 0 },
      physical: {
        height: "6' 5\"",
        heightCm: 196,
        reach: "78.0\"",
        reachCm: 198,
        stance: "Orthodox",
        age: 32,
        country: "England",
        flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿"
      },
      stats: {
        slpm: 7.72,
        strAcc: 66,
        strDef: 67,
        sapm: 2.77,
        tdAvg: 3.25,
        tdAcc: 100,
        tdDef: 100,
        subAvg: 1.8
      },
      radar: {
        strikingPower: 99,
        speed: 98,
        wrestling: 90,
        jiuJitsu: 93,
        cardio: 91,
        defense: 90
      },
      winMethodPct: { ko: 80, sub: 20, dec: 0 },
      bio: "Interim Heavyweight Champion featuring lightweight speed, heavyweight power, and elite Brazilian Jiu-Jitsu black belt skills. Averaging fastest fight time in UFC history.",
      style: "Boxing / BJJ",
      team: "Aspinall BJJ",
      avatarBg: "linear-gradient(135deg, #05141c 0%, #08344b 100%)",
      recentForm: ["W", "W", "W", "L", "W"]
    },
    {
      id: "gamrot",
      name: "Mateusz Gamrot",
      nickname: "Gamer",
      division: "Lightweight",
      isChampion: false,
      rank: "5",
      record: { wins: 24, losses: 3, draws: 0, kos: 8, subs: 5, decs: 11 },
      physical: {
        height: "5' 10\"",
        heightCm: 178,
        reach: "70.5\"",
        reachCm: 179,
        stance: "Orthodox",
        age: 35,
        country: "Poland",
        flag: "🇵🇱"
      },
      stats: {
        slpm: 3.54,
        strAcc: 51,
        strDef: 58,
        sapm: 3.12,
        tdAvg: 4.41,
        tdAcc: 34,
        tdDef: 90,
        subAvg: 0.2
      },
      radar: {
        strikingPower: 70,
        speed: 82,
        wrestling: 98,
        jiuJitsu: 85,
        cardio: 96,
        defense: 88
      },
      winMethodPct: { ko: 33, sub: 21, dec: 46 },
      bio: "Highly technical Polish lightweight wrestler and former two-division KSW champion. Known for relentless chain wrestling and elite pace.",
      style: "Wrestling",
      team: "American Top Team",
      avatarBg: "linear-gradient(135deg, #0d131a 0%, #1c2b3d 100%)",
      recentForm: ["W", "L", "W", "W", "W"]
    },
    {
      id: "salkilld",
      name: "Quillan Salkilld",
      nickname: "The Australian Sensation",
      division: "Lightweight",
      isChampion: false,
      rank: "Contender",
      record: { wins: 7, losses: 1, draws: 0, kos: 3, subs: 2, decs: 2 },
      physical: {
        height: "6' 0\"",
        heightCm: 183,
        reach: "73.0\"",
        reachCm: 185,
        stance: "Orthodox",
        age: 26,
        country: "Australia",
        flag: "🇦🇺"
      },
      stats: {
        slpm: 4.12,
        strAcc: 48,
        strDef: 55,
        sapm: 3.45,
        tdAvg: 1.50,
        tdAcc: 40,
        tdDef: 75,
        subAvg: 0.5
      },
      radar: {
        strikingPower: 78,
        speed: 85,
        wrestling: 75,
        jiuJitsu: 78,
        cardio: 88,
        defense: 76
      },
      winMethodPct: { ko: 43, sub: 29, dec: 28 },
      bio: "Rising Australian lightweight contender showcasing sharp kickboxing and robust ground-and-pound skills.",
      style: "Kickboxing",
      team: "Perth MMA",
      avatarBg: "linear-gradient(135deg, #0a110a 0%, #1c2d1c 100%)",
      recentForm: ["W", "W", "W", "W", "W"]
    },
    {
      id: "garry",
      name: "Ian Machado Garry",
      nickname: "The Future",
      division: "Welterweight",
      isChampion: false,
      rank: "7",
      record: { wins: 15, losses: 0, draws: 0, kos: 7, subs: 1, decs: 7 },
      physical: {
        height: "6' 3\"",
        heightCm: 191,
        reach: "74.5\"",
        reachCm: 189,
        stance: "Orthodox",
        age: 28,
        country: "Ireland",
        flag: "🇮🇪"
      },
      stats: {
        slpm: 6.27,
        strAcc: 56,
        strDef: 53,
        sapm: 3.51,
        tdAvg: 0.85,
        tdAcc: 50,
        tdDef: 81,
        subAvg: 0.1
      },
      radar: {
        strikingPower: 85,
        speed: 92,
        wrestling: 70,
        jiuJitsu: 72,
        cardio: 90,
        defense: 80
      },
      winMethodPct: { ko: 47, sub: 7, dec: 46 },
      bio: "Undefeated Irish striker with range, fluid kickboxing combinations, and a highly confident cage presence.",
      style: "Kickboxing",
      team: "Chute Boxe",
      avatarBg: "linear-gradient(135deg, #1c1a0c 0%, #3d391c 100%)",
      recentForm: ["W", "W", "W", "W", "W"]
    },
    {
      id: "umar",
      name: "Umar Nurmagomedov",
      nickname: "Young Eagle",
      division: "Bantamweight",
      isChampion: false,
      rank: "2",
      record: { wins: 18, losses: 0, draws: 0, kos: 2, subs: 7, decs: 9 },
      physical: {
        height: "5' 8\"",
        heightCm: 173,
        reach: "69.0\"",
        reachCm: 175,
        stance: "Orthodox",
        age: 30,
        country: "Russia",
        flag: "🇷🇺"
      },
      stats: {
        slpm: 4.75,
        strAcc: 49,
        strDef: 73,
        sapm: 1.15,
        tdAvg: 2.90,
        tdAcc: 48,
        tdDef: 100,
        subAvg: 0.8
      },
      radar: {
        strikingPower: 70,
        speed: 90,
        wrestling: 96,
        jiuJitsu: 92,
        cardio: 95,
        defense: 94
      },
      winMethodPct: { ko: 11, sub: 39, dec: 50 },
      bio: "Highly explosive, undefeated Russian contender mixing elite freestyle wrestling, master-class sambo, and dynamic high kicks.",
      style: "Sambo / Wrestling",
      team: "Eagles MMA",
      avatarBg: "linear-gradient(135deg, #0d0d0d 0%, #2b2b2b 100%)",
      recentForm: ["W", "W", "W", "W", "W"]
    },
    {
      id: "song",
      name: "Song Yadong",
      nickname: "The Kung Fu Kid",
      division: "Bantamweight",
      isChampion: false,
      rank: "8",
      record: { wins: 21, losses: 8, draws: 1, kos: 9, subs: 3, decs: 9 },
      physical: {
        height: "5' 8\"",
        heightCm: 173,
        reach: "67.0\"",
        reachCm: 170,
        stance: "Orthodox",
        age: 28,
        country: "China",
        flag: "🇨🇳"
      },
      stats: {
        slpm: 4.38,
        strAcc: 46,
        strDef: 57,
        sapm: 3.73,
        tdAvg: 0.72,
        tdAcc: 42,
        tdDef: 73,
        subAvg: 0.1
      },
      radar: {
        strikingPower: 92,
        speed: 88,
        wrestling: 72,
        jiuJitsu: 70,
        cardio: 85,
        defense: 78
      },
      winMethodPct: { ko: 43, sub: 14, dec: 43 },
      bio: "Powerful Chinese striker sporting brutal hand speed, heavy punching power, and robust takedown defense.",
      style: "Boxing / Sanda",
      team: "Team Alpha Male",
      avatarBg: "linear-gradient(135deg, #1f0808 0%, #471515 100%)",
      recentForm: ["W", "L", "W", "W", "L"]
    }
  ],

  upcomingEvents: [
    {
      id: "ufc-gamrot-salkilld",
      title: "UFC Fight Night: Gamrot vs. Salkilld",
      subtitle: "Lightweight Main Event",
      date: "Saturday, August 8, 2026",
      timestamp: new Date("2026-08-08T22:00:00-04:00").getTime(),
      venue: "Apex Arena",
      location: "Las Vegas, Nevada, USA",
      poster: "images/hero_arena.jpg",
      broadcast: "ESPN / ESPN+",
      mainEvent: {
        fighter1Id: "gamrot",
        fighter2Id: "salkilld",
        weightClass: "Lightweight (155 lbs)",
        odds1: "-220",
        odds2: "+180",
        isTitle: false
      },
      fightCard: [
        {
          fighter1: "Mateusz Gamrot",
          fighter2: "Quillan Salkilld",
          weightClass: "Lightweight",
          isTitle: false,
          odds: "-220 vs +180",
          boutType: "Main Event"
        },
        {
          fighter1: "Diego Ferreira",
          fighter2: "Billy Quarantillo",
          weightClass: "Lightweight",
          isTitle: false,
          odds: "-130 vs +110",
          boutType: "Co-Main Event"
        },
        {
          fighter1: "Darren Elkins",
          fighter2: "Yadier del Valle",
          weightClass: "Featherweight",
          isTitle: false,
          odds: "+145 vs -170",
          boutType: "Main Card"
        },
        {
          fighter1: "Amanda Lemos",
          fighter2: "Alexia Thainara",
          weightClass: "Strawweight",
          isTitle: false,
          odds: "-180 vs +155",
          boutType: "Prelims"
        },
        {
          fighter1: "Juliana Miller",
          fighter2: "Ravena Oliveira",
          weightClass: "Flyweight",
          isTitle: false,
          odds: "-110 vs -110",
          boutType: "Prelims"
        }
      ]
    },
    {
      id: "ufc-330",
      title: "UFC 330: Makhachev vs. Machado Garry",
      subtitle: "Welterweight World Championship",
      date: "Saturday, August 15, 2026",
      timestamp: new Date("2026-08-15T22:00:00-04:00").getTime(),
      venue: "T-Mobile Arena",
      location: "Las Vegas, Nevada, USA",
      poster: "images/hero_arena.jpg",
      broadcast: "ESPN+ PPV",
      mainEvent: {
        fighter1Id: "makhachev",
        fighter2Id: "garry",
        weightClass: "Welterweight (170 lbs)",
        odds1: "-280",
        odds2: "+230",
        isTitle: true
      },
      fightCard: [
        {
          fighter1: "Islam Makhachev",
          fighter2: "Ian Machado Garry",
          weightClass: "Welterweight",
          isTitle: true,
          odds: "-280 vs +230",
          boutType: "Main Event"
        },
        {
          fighter1: "Mackenzie Dern",
          fighter2: "Gillian Robertson",
          weightClass: "Strawweight",
          isTitle: false,
          odds: "-120 vs EVEN",
          boutType: "Co-Main Event"
        },
        {
          fighter1: "Edson Barboza",
          fighter2: "Esteban Ribovics",
          weightClass: "Lightweight",
          isTitle: false,
          odds: "+160 vs -190",
          boutType: "Main Card"
        },
        {
          fighter1: "Jalin Turner",
          fighter2: "Kauê Fernandes",
          weightClass: "Lightweight",
          isTitle: false,
          odds: "-200 vs +170",
          boutType: "Prelims"
        }
      ]
    }
  ],

  stories: [
    {
      id: "story-1",
      title: "Gamrot vs. Salkilld Official for UFC Apex Main Event",
      category: "Breaking News",
      date: "August 2, 2026",
      timestamp: 1785679200000,
      readTime: "4 min read",
      author: "Marcus Grimaldi",
      summary: "Lightweight contender Mateusz Gamrot is scheduled to face off against the surging Australian finisher Quillan Salkilld in Las Vegas.",
      image: "images/hero_arena.jpg",
      featured: true,
      content: `
        <p class="lead">UFC officials have confirmed a lightweight showdown between veteran grappler <strong>Mateusz Gamrot</strong> and rising star <strong>Quillan Salkilld</strong> to headline the upcoming UFC Fight Night card at the Apex Arena on August 8.</p>
        <h3>Grappler vs Striker Clash</h3>
        <p>Gamrot (24-3) brings championship pedigree and a elite wrestling foundation to the Octagon. Facing him is Salkilld (7-1), who is looking to make a statement in his first UFC main event spotlight.</p>
      `
    },
    {
      id: "story-2",
      title: "Tactical Deep Dive: How Islam Makhachev Neutralizes Arman Tsarukyan's Wrestling",
      category: "Analysis",
      date: "July 28, 2026",
      timestamp: 1785247200000,
      readTime: "6 min read",
      author: "Grimaldi Fight Analytics",
      summary: "An in-depth breakdown of the grappling scrambles, judo trips, and striking stance switches that will decide the Lightweight Championship collision at UFC 315.",
      image: "images/hero_arena.jpg",
      featured: false,
      content: `
        <p class="lead">When Islam Makhachev and Arman Tsarukyan first crossed paths in 2019, they engaged in a 15-minute grappling chess match that left analysts raving. Seven years later, both fighters return as matured world-class martial artists.</p>

        <h3>Scramble Dynamics & Sambo Integration</h3>
        <p>Makhachev's 61% takedown accuracy stems from his ability to convert outside single legs into inside trips against the cage. Tsarukyan, however, defends with explosive hip tosses and low ankle picks (3.32 takedowns per 15 min).</p>

        <p>Our ESPN-style fight simulation algorithm currently projects a <strong>56% win probability for Makhachev via 4th-Round Submission</strong> due to his superior control metrics on the mat.</p>
      `
    },
    {
      id: "story-3",
      title: "Alex Pereira vs. Magomed Ankalaev Headline NYC's MSG Return",
      category: "Event Preview",
      date: "July 27, 2026",
      timestamp: 1785160800000,
      readTime: "3 min read",
      author: "Elena Rostova",
      summary: "Poatan's legendary left hook meets the Dagestani counter-wrestling wall as light heavyweights collide at Madison Square Garden.",
      image: "images/pereira_ankalaev.jpg",
      featured: false,
      content: `
        <p class="lead">Alex "Poatan" Pereira continues his historic run through combat sports, accepting his fourth title defense in under 12 months against #1 ranked contender Magomed Ankalaev at UFC 316 in New York City.</p>

        <p>Pereira's 83% KO ratio faces its stiffest test yet against Ankalaev, who has not tasted defeat in his last 13 Octagon appearances.</p>
      `
    },
    {
      id: "story-4",
      title: "Jon Jones vs. Tom Aspinall Heavyweight Unification Targeted for Abu Dhabi",
      category: "Rumors & Features",
      date: "July 26, 2026",
      timestamp: 1785074400000,
      readTime: "5 min read",
      author: "Marcus Grimaldi",
      summary: "Contract negotiations have reached final stages for the mega-fight unifying Jon Jones' undisputed belt with Tom Aspinall's interim title.",
      image: "images/hero_arena.jpg",
      featured: false,
      content: `
        <p class="lead">The fight combat sports fans have demanded for two years is closer than ever. Sources close to both camps confirm Jon Jones and Tom Aspinall have verbally agreed to terms for UFC 317 in Abu Dhabi.</p>
      `
    }
  ],

  champions: [
    { division: "Heavyweight", champion: "Jon Jones", interim: "Tom Aspinall", record: "28-1-0" },
    { division: "Light Heavyweight", champion: "Alex Pereira", interim: null, record: "12-2-0" },
    { division: "Middleweight", champion: "Dricus Du Plessis", interim: null, record: "22-2-0" },
    { division: "Welterweight", champion: "Belal Muhammad", interim: null, record: "24-3-0" },
    { division: "Lightweight", champion: "Islam Makhachev", interim: null, record: "27-1-0" },
    { division: "Featherweight", champion: "Ilia Topuria", interim: null, record: "16-0-0" },
    { division: "Bantamweight", champion: "Merab Dvalishvili", interim: null, record: "18-4-0" },
    { division: "Flyweight", champion: "Alexandre Pantoja", interim: null, record: "28-5-0" },
    { division: "Women's Strawweight", champion: "Zhang Weili", interim: null, record: "25-3-0" },
    { division: "Women's Flyweight", champion: "Valentina Shevchenko", interim: null, record: "24-4-1" }
  ]
};
