export const INITIAL_ACCOUNTS = {
  twitter: {
    id: 'twitter_main',
    name: 'X (Twitter)',
    handle: '@GrimaldiTV',
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    enabled: true,
    configured: true,
    apiKey: '',
    apiSecret: '',
    accessToken: '',
    accessSecret: '',
    bearerToken: '',
    simulationMode: true,
  },
  facebook_page: {
    id: 'fb_page_main',
    name: 'Dennis Grimaldi TV Page',
    handle: 'Dennis Grimaldi TV',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    enabled: true,
    configured: true,
    pageId: '109283746501928',
    pageAccessToken: '',
    simulationMode: true,
  },
  facebook_profile: {
    id: 'fb_profile_main',
    name: 'Dennis Grimaldi (Personal)',
    handle: 'Dennis Grimaldi',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    enabled: false,
    configured: false,
    accessToken: '',
    simulationMode: true,
  },
  bluesky: {
    id: 'bluesky_main',
    name: 'Bluesky',
    handle: 'grimalditv.bsky.social',
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    enabled: true,
    configured: true,
    identifier: '',
    appPassword: '',
    simulationMode: true,
  },
  webhook: {
    id: 'webhook_custom',
    name: 'Custom Webhook / Worker',
    handle: 'Cloudflare / n8n',
    avatar: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=150&auto=format&fit=crop&q=80',
    enabled: false,
    configured: false,
    url: '',
    simulationMode: true,
  }
};

export const INITIAL_POST_HISTORY = [
  {
    id: 'post_01',
    content: '🚨 LIVE TONIGHT at 8 PM ET! Dennis Grimaldi TV breaks down the latest sports drama, fight cards & insider picks. Tune in at grimaldi.tv 🔥🎙️ #GrimaldiTV #SportsTalk #LiveStream',
    media: [
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80'
    ],
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 mins ago
    targets: ['twitter', 'facebook_page', 'bluesky'],
    results: {
      twitter: { status: 'success', id: '1827391827391', url: 'https://x.com/GrimaldiTV/status/1827391827391' },
      facebook_page: { status: 'success', id: 'fb_1029384756', url: 'https://facebook.com/109283746501928/posts/1029384756' },
      bluesky: { status: 'success', id: 'at://did:plc:123/app.bsky.feed.post/3kabc123', url: 'https://bsky.app/profile/grimalditv.bsky.social/post/3kabc123' },
    },
    status: 'published',
  },
  {
    id: 'post_02',
    content: 'Huge weekend for college football and combat sports! Check out our full analysis and upcoming schedule on the studio hub: https://studio.grimaldi.tv 🏈🥊 #NCAAF #CombatSports #GrimaldiNation',
    media: [],
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4 hours ago
    targets: ['twitter', 'facebook_page'],
    results: {
      twitter: { status: 'success', id: '1827391827300', url: 'https://x.com/GrimaldiTV/status/1827391827300' },
      facebook_page: { status: 'success', id: 'fb_1029384700', url: 'https://facebook.com/109283746501928/posts/1029384700' },
    },
    status: 'published',
  },
  {
    id: 'post_03',
    content: 'New episode dropped! Exclusive interview with our special guest breaking down the championship preview. Watch now on https://dennis.grimaldi.tv 📺',
    media: [
      'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&auto=format&fit=crop&q=80'
    ],
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    targets: ['twitter', 'facebook_page', 'bluesky'],
    results: {
      twitter: { status: 'success', id: '1827391827100', url: 'https://x.com/GrimaldiTV/status/1827391827100' },
      facebook_page: { status: 'success', id: 'fb_1029384600', url: 'https://facebook.com/109283746501928/posts/1029384600' },
      bluesky: { status: 'success', id: 'at://did:plc:123/app.bsky.feed.post/3kabc000', url: 'https://bsky.app/profile/grimalditv.bsky.social/post/3kabc000' },
    },
    status: 'published',
  }
];

export const INITIAL_SCHEDULED_POSTS = [
  {
    id: 'sched_01',
    content: '⏰ PRE-SHOW ALERT: We are going live in 15 minutes! Get your questions ready in the live chat at grimaldi.tv/live 💥 #GrimaldiLive #SportsHub',
    media: [],
    scheduledFor: new Date(Date.now() + 1000 * 60 * 90).toISOString(), // in 1.5 hours
    targets: ['twitter', 'facebook_page', 'bluesky'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sched_02',
    content: 'Tomorrow morning: The weekend recap show drops at 10 AM ET! Don\'t miss our breakdown of every major headline. 🏆📺 #MorningReport #GrimaldiTV',
    media: [
      'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&auto=format&fit=crop&q=80'
    ],
    scheduledFor: new Date(Date.now() + 1000 * 60 * 60 * 16).toISOString(), // in 16 hours
    targets: ['twitter', 'facebook_page'],
    createdAt: new Date().toISOString(),
  }
];

export const INITIAL_DRAFTS = [
  {
    id: 'draft_01',
    title: 'Show Announcement Template',
    content: '🔥 TUNE IN: [Show Name] is streaming live right now! Join Dennis and the crew at https://grimaldi.tv 🎙️ #GrimaldiTV #LiveShow',
    media: [],
    targets: ['twitter', 'facebook_page', 'bluesky'],
    updatedAt: new Date().toISOString(),
    isTemplate: true,
  },
  {
    id: 'draft_02',
    title: 'Breaking News / Hot Take',
    content: '🚨 BREAKING: [Add major headline here]. Here is our immediate breakdown of what this means for the league: 👇',
    media: [],
    targets: ['twitter', 'facebook_page'],
    updatedAt: new Date().toISOString(),
    isTemplate: true,
  },
  {
    id: 'draft_03',
    title: 'Weekend Picks Promo',
    content: 'VIP picks are locked in for this Saturday\'s matchups! Check the full board at https://studio.grimaldi.tv 💰🥊 #SportsBetting #Picks',
    media: [],
    targets: ['twitter', 'facebook_page', 'bluesky'],
    updatedAt: new Date().toISOString(),
    isTemplate: false,
  }
];

export const HASHTAG_PRESETS = [
  { label: '#GrimaldiTV', tag: '#GrimaldiTV' },
  { label: '#DennisGrimaldi', tag: '#DennisGrimaldi' },
  { label: '#SportsTalk', tag: '#SportsTalk' },
  { label: '#LiveStream', tag: '#LiveStream' },
  { label: '#UFC', tag: '#UFC' },
  { label: '#MLB', tag: '#MLB' },
  { label: '#NCAAF', tag: '#NCAAF' },
  { label: '#NFL', tag: '#NFL' },
  { label: '#BreakingNews', tag: '#BreakingNews' },
];

export const DEFAULT_COLUMNS = [
  { id: 'composer', type: 'composer', title: 'Omni Composer', visible: true, width: 'w-96' },
  { id: 'scheduled', type: 'scheduled', title: 'Scheduled Queue', visible: true, width: 'w-80' },
  { id: 'history', type: 'history', title: 'Published History', visible: true, width: 'w-96' },
  { id: 'drafts', type: 'drafts', title: 'Drafts & Templates', visible: true, width: 'w-80' },
  { id: 'analytics', type: 'analytics', title: 'Deck Analytics', visible: true, width: 'w-80' },
];
