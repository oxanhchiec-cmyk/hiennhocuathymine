export type AppView = 'gate' | 'intro' | 'main' | 'favorites' | 'forum' | 'tips' | 'admin';

export type IntroStep = 'ggai' | 'guide' | 'thymine';

export type NoteColor = 'cream' | 'mint' | 'pink' | 'butter' | 'sage';

export type TrackSourceType = 'builtin' | 'spotify' | 'youtube' | 'drive' | 'audio';

export interface SiteConfig {
  brandTitle: string;
  headerSubtitle: string;
  footerNote: string;
  discordUrl: string;
  pageUrl: string;
  introGgaiTitle: string;
  introGgaiBody: string;
  introGuideTitle: string;
  introGuideBody: string;
  introThymineTitle: string;
  introThymineBody: string;
  shareIdeaTitle: string;
  shareIdeaSubtitle: string;
  tipsTitle: string;
  tipsSubtitle: string;
}

export interface CharacterComment {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
  isAdmin: boolean;
  canDelete: boolean;
}

export interface CharacterPublic {
  id: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  avatarUrl: string;
  tags: string[];
  plotUrl: string;
  characterUrl: string; // Empty string when locked/private or not filled
  hasCharacterLink: boolean;
  hasPlotLink: boolean;
  linkLabel: string;
  isPrivate: boolean;
  lockTitle: string;
  lockHint: string;
  clicks: number;
  favoriteCount: number;
  isFavorited: boolean;
  createdAt: string;
  comments: CharacterComment[];
}

export interface CharacterAdmin extends CharacterPublic {
  rawCharacterUrl: string;
  rawPlotUrl: string;
  hasLockPassword: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  sourceType: TrackSourceType;
  url: string;
  addedBy: 'admin' | 'user';
  createdAt: string;
}

export interface ForumReply {
  id: string;
  authorName: string;
  content: string;
  isAdmin: boolean;
  createdAt: string;
  canDelete: boolean;
}

export interface ForumTopic {
  id: string;
  title: string;
  content: string;
  authorName: string;
  isAdmin: boolean;
  color: NoteColor;
  createdAt: string;
  canDelete: boolean;
  replies: ForumReply[];
}

export interface TipItem {
  id: string;
  category: 'tip' | 'command';
  title: string;
  content: string;
  code: string;
  createdAt: string;
}

export interface StatsSummary {
  visits: number;
  totalCharacters: number;
  totalComments: number;
  totalTopics: number;
  totalReplies: number;
  totalClicks: number;
  totalFavorites: number;
  top3Clicks: { id: string; name: string; avatarUrl: string; clicks: number; tags: string[] }[];
  top3Favorites: { id: string; name: string; avatarUrl: string; favoriteCount: number; tags: string[] }[];
}

export interface BootstrapPayload {
  siteConfig: SiteConfig;
  characters: CharacterPublic[];
  announcements: Announcement[];
  tags: string[];
  tracks: MusicTrack[];
  topics: ForumTopic[];
  tips: TipItem[];
  stats: StatsSummary;
  adminConfigured: boolean;
  adminEnvManaged: boolean;
}
