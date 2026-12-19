import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'thymine-store.json');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

// Verify paths stay strictly inside DATA_DIR
if (!STORE_PATH.startsWith(DATA_DIR + path.sep) || !UPLOADS_DIR.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path');
}

const IP_SECRET =
  process.env.IP_HASH_SECRET && process.env.IP_HASH_SECRET.trim().length > 0
    ? process.env.IP_HASH_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const ENV_ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || '').trim();

// --- Types ---
type NoteColor = 'cream' | 'mint' | 'pink' | 'butter' | 'sage';
type TrackSourceType = 'builtin' | 'spotify' | 'youtube' | 'drive' | 'audio';

interface SiteConfig {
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

interface StoredComment {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
  ipHash: string;
  isAdmin: boolean;
}

interface StoredCharacter {
  id: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  avatarUrl: string;
  tags: string[];
  plotUrl: string;
  characterUrl: string;
  linkLabel: string;
  isPrivate: boolean;
  lockTitle: string;
  lockHint: string;
  lockPassSalt: string;
  lockPassHash: string;
  clicks: number;
  createdAt: string;
  comments: StoredComment[];
}

interface StoredAnnouncement {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

interface StoredTrack {
  id: string;
  title: string;
  artist: string;
  sourceType: TrackSourceType;
  url: string;
  addedBy: 'admin' | 'user';
  createdAt: string;
}

interface StoredReply {
  id: string;
  authorName: string;
  content: string;
  isAdmin: boolean;
  createdAt: string;
  ipHash: string;
}

interface StoredTopic {
  id: string;
  title: string;
  content: string;
  authorName: string;
  isAdmin: boolean;
  color: NoteColor;
  createdAt: string;
  ipHash: string;
  replies: StoredReply[];
}

interface StoredTip {
  id: string;
  category: 'tip' | 'command';
  title: string;
  content: string;
  code: string;
  createdAt: string;
}

interface AdminAuth {
  salt: string;
  hash: string;
}

interface StoreData {
  siteConfig: SiteConfig;
  characters: StoredCharacter[];
  announcements: StoredAnnouncement[];
  tags: string[];
  tracks: StoredTrack[];
  topics: StoredTopic[];
  tips: StoredTip[];
  favoritesByIp: Record<string, string[]>;
  visits: number;
  adminAuth: AdminAuth | null;
}

// --- Crypto Helpers ---
function hashSecret(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifySecret(password: string, salt: string, expectedHash: string): boolean {
  if (!password || !salt || !expectedHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function normalizeIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  let ip = '';
  if (typeof fwd === 'string' && fwd.trim()) {
    ip = fwd.split(',')[0].trim();
  } else if (Array.isArray(fwd) && fwd[0]) {
    ip = fwd[0].split(',')[0].trim();
  } else {
    ip = req.socket.remoteAddress || 'unknown';
  }
  return ip.replace(/^::ffff:/, '').trim() || 'unknown';
}

function getClientIpHash(req: Request): string {
  const rawIp = normalizeIp(req);
  return crypto.createHmac('sha256', IP_SECRET).update(rawIp).digest('hex').slice(0, 20);
}

function clampString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeUrl(raw: unknown): string {
  const s = clampString(raw, 1000);
  if (!s) return '';
  return isSafeHttpUrl(s) ? s : '';
}

const UPLOAD_PATH_REGEX = /^\/api\/uploads\/[a-f0-9-]{36}\.(jpg|jpeg|png|webp|gif)$/;
const UPLOAD_FILENAME_REGEX = /^[a-f0-9-]{36}\.(jpg|jpeg|png|webp|gif)$/;

function sanitizeAvatarUrl(raw: unknown): string {
  const s = clampString(raw, 1000);
  if (!s) return '';
  if (UPLOAD_PATH_REGEX.test(s)) return s;
  return isSafeHttpUrl(s) ? s : '';
}

function detectImageFormat(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  // GIF: GIF87a / GIF89a
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return { ext: 'gif', mime: 'image/gif' };
  }
  // WebP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

function sanitizeTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    const t = clampString(item, 40);
    if (t && !seen.has(t.toLowerCase())) {
      seen.add(t.toLowerCase());
      out.push(t);
    }
    if (out.length >= 12) break;
  }
  return out;
}

// --- In-memory Admin Session Tokens (never persisted on client localStorage) ---
const adminSessions = new Map<string, number>(); // token -> expiresAtMs
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function issueAdminToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  adminSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function extractBearerToken(req: Request): string {
  const header = req.headers.authorization;
  if (typeof header === 'string' && header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return '';
}

function isAdminRequest(req: Request): boolean {
  const token = extractBearerToken(req);
  if (!token) return false;
  const expiresAt = adminSessions.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    adminSessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!isAdminRequest(req)) {
    res.status(401).json({ error: 'Vui lòng xác minh mật khẩu quản trị.' });
    return;
  }
  next();
}

// --- Default Store Data (Strictly ZERO fake hearts, comments, clicks, or forum posts) ---
function createDefaultStore(): StoreData {
  const now = new Date().toISOString();
  return {
    siteConfig: {
      brandTitle: 'Hiên Nhỏ của Thymine',
      headerSubtitle: 'Góc sổ dán lưu giữ hồ sơ nhân vật',
      footerNote: 'Góc nhỏ của Thymine · Chúc bạn những giờ phút thật bình yên.',
      discordUrl: '',
      pageUrl: '',
      introGgaiTitle: 'Đôi lời về cách roleplay AI',
      introGgaiBody:
        'Bước 1: Lấy link (có thể dán trên google hoặc ấn trực tiếp vào link)\nBước 2: Điền hồ sơ user và ấn Run\nBước 3: Và cuối cùng hãy cùng tận hưởng những khoảnh khắc bên char. Chúc bạn có trải nghiệm tốt!',
      introGuideTitle: 'Hướng dẫn dạo chơi web',
      introGuideBody:
        'Chạm vào từng tấm ảnh dán để mở hồ sơ đầy đủ, lọc nhanh theo thẻ hoặc tìm tên nhân vật. Nhấn trái tim để lưu nhân vật yêu thích (đồng bộ theo wifi/IP máy). Ghé góc Share Idea để gửi ý tưởng cho Thymine và chọn dù cho bé thỏ nếu hôm nay chưa biết gặp ai nhé.',
      introThymineTitle: 'Đôi lời về char nhà Thymine',
      introThymineBody:
        '- Thymine có sử dụng AI để hỗ trợ một phần\n- Các char nhà Thymine có cả NSFW và SFW contents\n- Thymine luôn muốn tạo ra thật nhiều thể loại đa dạng, vậy nên bạn cũng có thể góp idea cho Thymine nhé ╰(⸝⸝⸝´꒳`⸝⸝⸝)╯',
      shareIdeaTitle: 'Share Idea',
      shareIdeaSubtitle:
        'Góc chia sẻ ý tưởng và những điều bạn muốn Thymine thực hiện · Không cần đăng nhập, đồng bộ trực tiếp, bạn tự xóa được ghi chú của IP/wifi mình.',
      tipsTitle: 'Kho Tips & Lệnh Hỗ Trợ',
      tipsSubtitle:
        'Góp nhặt mẹo nhỏ giúp câu chuyện nhập vai của bạn thêm mượt mà và giàu cảm xúc.',
    },
    characters: [
      {
        id: 'char-draft-1',
        name: 'Lục Minh Hiên',
        shortDescription: 'Chàng họa sĩ giữ khu vườn sen sau cơn mưa phùn tháng tư.',
        fullDescription:
          'Bản hồ sơ mẫu để bạn dễ hình dung giao diện sổ dán. Quản trị viên có thể chỉnh sửa tên, mô tả, dán link ảnh Google Drive, link plot Facebook và link GGAI trong Bảng Quản Trị.',
        avatarUrl: '',
        tags: ['Cổ trang', 'Chữa lành'],
        plotUrl: '',
        characterUrl: '',
        linkLabel: 'Gặp gỡ nhân vật',
        isPrivate: false,
        lockTitle: '',
        lockHint: '',
        lockPassSalt: '',
        lockPassHash: '',
        clicks: 0,
        createdAt: now,
        comments: [],
      },
      {
        id: 'char-draft-2',
        name: 'Tống Kỳ An',
        shortDescription: 'Chủ tiệm đĩa than cuối ngõ thích pha trà sữa matcha ít ngọt.',
        fullDescription:
          'Một chiếc hồ sơ nháp chưa gắn link nhân vật để minh họa trạng thái tự động khóa nút khi chưa điền link. Mọi lượt tim và bình luận đều bắt đầu từ số 0.',
        avatarUrl: '',
        tags: ['Hiện đại', 'Ngọt ngào'],
        plotUrl: '',
        characterUrl: '',
        linkLabel: 'Mở cuộc trò chuyện',
        isPrivate: false,
        lockTitle: '',
        lockHint: '',
        lockPassSalt: '',
        lockPassHash: '',
        clicks: 0,
        createdAt: now,
        comments: [],
      },
      {
        id: 'char-draft-3',
        name: 'Trình Bách Lâm',
        shortDescription: 'Người giữ thư viện đêm mang theo chiếc ô lá sen màu xanh rêu.',
        fullDescription:
          'Nhân vật mẫu dành cho nhà Thymine. Vào Bảng Quản Trị để thiết lập công khai hoặc riêng tư (có câu hỏi gợi ý và mật khẩu mở khóa link).',
        avatarUrl: '',
        tags: ['Huyền huyễn', 'Bí ẩn'],
        plotUrl: '',
        characterUrl: '',
        linkLabel: 'Ghé thăm nhân vật',
        isPrivate: false,
        lockTitle: '',
        lockHint: '',
        lockPassSalt: '',
        lockPassHash: '',
        clicks: 0,
        createdAt: now,
        comments: [],
      },
    ],
    announcements: [
      {
        id: 'ann-welcome',
        title: 'Chào mừng bạn ghé Hiên Nhỏ của Thymine',
        content:
          'Chúc bạn có những phút giây thật thư giãn bên cuốn sổ dán nhỏ xinh này. Bật nhạc nhẹ, dạo quanh xem hồ sơ và để lại vài dòng cảm nhận nhé.',
        createdAt: now,
      },
    ],
    tags: ['Cổ trang', 'Hiện đại', 'Học đường', 'Huyền huyễn', 'Chữa lành', 'Ngọt ngào', 'Bí ẩn'],
    tracks: [
      {
        id: 'track-builtin-1',
        title: 'Mưa phùn trên lá sen',
        artist: 'Góc nhạc Thymine',
        sourceType: 'builtin',
        url: 'lotus-rain',
        addedBy: 'admin',
        createdAt: now,
      },
      {
        id: 'track-builtin-2',
        title: 'Hộp nhạc màu xanh mint',
        artist: 'Góc nhạc Thymine',
        sourceType: 'builtin',
        url: 'mint-musicbox',
        addedBy: 'admin',
        createdAt: now,
      },
      {
        id: 'track-builtin-3',
        title: 'Trà chiều bên hiên nhà',
        artist: 'Góc nhạc Thymine',
        sourceType: 'builtin',
        url: 'evening-tea',
        addedBy: 'admin',
        createdAt: now,
      },
    ],
    topics: [],
    tips: [
      {
        id: 'tip-1',
        category: 'tip',
        title: 'Giữ nhịp hội thoại tự nhiên và sâu sắc',
        content:
          'Hãy mô tả xen kẽ hành động nhỏ, ánh mắt và bầu không khí xung quanh để nhân vật phản hồi giàu cảm xúc hơn thay vì chỉ nói thoại ngắn.',
        code: '',
        createdAt: now,
      },
      {
        id: 'tip-2',
        category: 'tip',
        title: 'Tóm tắt lại cốt truyện sau mỗi chương dài',
        content:
          'Khi cuộc trò chuyện kéo dài, hãy chèn một đoạn ghi nhớ ngắn về địa điểm, mối quan hệ hiện tại và chi tiết quan trọng để nhân vật không quên bối cảnh.',
        code: '',
        createdAt: now,
      },
      {
        id: 'cmd-1',
        category: 'command',
        title: 'Gợi ý chuyển cảnh mượt mà',
        content: 'Dùng khi muốn sang ngày mới hoặc đổi địa điểm mà vẫn giữ mạch cảm xúc.',
        code: '[OOC: Hãy chuyển cảnh sang buổi sáng hôm sau tại quán trà nhỏ, giữ nguyên tính cách và mạch truyện trước đó.]',
        createdAt: now,
      },
      {
        id: 'cmd-2',
        category: 'command',
        title: 'Mở rộng nội tâm nhân vật',
        content: 'Dùng khi muốn câu trả lời dài hơn, miêu tả chi tiết suy nghĩ và cử chỉ.',
        code: '[OOC: Viết chi tiết hơn về biểu cảm, hành động và suy nghĩ thầm kín của nhân vật trong phân cảnh này.]',
        createdAt: now,
      },
    ],
    favoritesByIp: {},
    visits: 0,
    adminAuth: null,
  };
}

// --- Load & Atomic Save ---
function loadStore(): StoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      const fallback = createDefaultStore();
      return {
        siteConfig: { ...fallback.siteConfig, ...(parsed.siteConfig || {}) },
        characters: Array.isArray(parsed.characters) ? parsed.characters : fallback.characters,
        announcements: Array.isArray(parsed.announcements) ? parsed.announcements : fallback.announcements,
        tags: Array.isArray(parsed.tags) ? parsed.tags : fallback.tags,
        tracks: Array.isArray(parsed.tracks) ? parsed.tracks : fallback.tracks,
        topics: Array.isArray(parsed.topics) ? parsed.topics : [],
        tips: Array.isArray(parsed.tips) ? parsed.tips : fallback.tips,
        favoritesByIp:
          parsed.favoritesByIp && typeof parsed.favoritesByIp === 'object' ? parsed.favoritesByIp : {},
        visits: typeof parsed.visits === 'number' && Number.isFinite(parsed.visits) ? parsed.visits : 0,
        adminAuth: parsed.adminAuth || null,
      };
    }
  } catch (err) {
    console.error('Failed to read store, initializing default:', err);
  }
  const fresh = createDefaultStore();
  saveStore(fresh);
  return fresh;
}

function saveStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = path.resolve(DATA_DIR, `thymine-store.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`);
  if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp path');
  }
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

const store: StoreData = loadStore();

// --- Real-Time SSE Clients ---
const sseClients = new Set<Response>();

function broadcastEvent(event: string, payload: Record<string, unknown> = {}): void {
  const message = `event: ${event}\ndata: ${JSON.stringify({ ...payload, ts: Date.now() })}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(message);
    } catch {
      sseClients.delete(res);
    }
  }
}

// --- Serializers ---
function getFavoriteCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const favList of Object.values(store.favoritesByIp)) {
    if (!Array.isArray(favList)) continue;
    for (const id of favList) {
      counts[id] = (counts[id] || 0) + 1;
    }
  }
  return counts;
}

function serializeCharacterPublic(char: StoredCharacter, ipHash: string, isAdmin: boolean) {
  const favCounts = getFavoriteCounts();
  const myFavs = new Set(store.favoritesByIp[ipHash] || []);
  const shouldHideLink = char.isPrivate;

  return {
    id: char.id,
    name: char.name,
    shortDescription: char.shortDescription,
    fullDescription: char.fullDescription,
    avatarUrl: char.avatarUrl,
    tags: char.tags,
    plotUrl: shouldHideLink ? '' : char.plotUrl,
    characterUrl: shouldHideLink ? '' : char.characterUrl,
    hasCharacterLink: Boolean(char.characterUrl),
    hasPlotLink: Boolean(char.plotUrl),
    linkLabel: char.linkLabel || 'Gặp gỡ nhân vật',
    isPrivate: char.isPrivate,
    lockTitle: char.lockTitle,
    lockHint: char.lockHint,
    clicks: char.clicks,
    favoriteCount: favCounts[char.id] || 0,
    isFavorited: myFavs.has(char.id),
    createdAt: char.createdAt,
    comments: char.comments.map((c) => ({
      id: c.id,
      authorName: c.authorName,
      content: c.content,
      createdAt: c.createdAt,
      isAdmin: c.isAdmin,
      canDelete: isAdmin || c.ipHash === ipHash,
    })),
  };
}

function serializeCharacterAdmin(char: StoredCharacter, ipHash: string) {
  return {
    ...serializeCharacterPublic(char, ipHash, true),
    rawCharacterUrl: char.characterUrl,
    rawPlotUrl: char.plotUrl,
    hasLockPassword: Boolean(char.lockPassHash && char.lockPassSalt),
  };
}

function computeStats() {
  const favCounts = getFavoriteCounts();
  const totalComments = store.characters.reduce((acc, c) => acc + c.comments.length, 0);
  const totalReplies = store.topics.reduce((acc, t) => acc + t.replies.length, 0);
  const totalClicks = store.characters.reduce((acc, c) => acc + c.clicks, 0);
  const totalFavorites = Object.values(favCounts).reduce((acc, n) => acc + n, 0);

  const top3Clicks = [...store.characters]
    .filter((c) => c.clicks > 0)
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 3)
    .map((c) => ({
      id: c.id,
      name: c.name,
      avatarUrl: c.avatarUrl,
      clicks: c.clicks,
      tags: c.tags,
    }));

  const top3Favorites = [...store.characters]
    .filter((c) => (favCounts[c.id] || 0) > 0)
    .sort((a, b) => (favCounts[b.id] || 0) - (favCounts[a.id] || 0))
    .slice(0, 3)
    .map((c) => ({
      id: c.id,
      name: c.name,
      avatarUrl: c.avatarUrl,
      favoriteCount: favCounts[c.id] || 0,
      tags: c.tags,
    }));

  return {
    visits: store.visits,
    totalCharacters: store.characters.length,
    totalComments,
    totalTopics: store.topics.length,
    totalReplies,
    totalClicks,
    totalFavorites,
    top3Clicks,
    top3Favorites,
  };
}

function buildBootstrapPayload(req: Request) {
  const ipHash = getClientIpHash(req);
  const isAdmin = isAdminRequest(req);
  return {
    siteConfig: store.siteConfig,
    characters: store.characters.map((c) => serializeCharacterPublic(c, ipHash, isAdmin)),
    announcements: [...store.announcements].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
    tags: store.tags,
    tracks: store.tracks,
    topics: [...store.topics]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((t) => ({
        id: t.id,
        title: t.title,
        content: t.content,
        authorName: t.authorName,
        isAdmin: t.isAdmin,
        color: t.color,
        createdAt: t.createdAt,
        canDelete: isAdmin || t.ipHash === ipHash,
        replies: t.replies.map((r) => ({
          id: r.id,
          authorName: r.authorName,
          content: r.content,
          isAdmin: r.isAdmin,
          createdAt: r.createdAt,
          canDelete: isAdmin || r.ipHash === ipHash,
        })),
      })),
    tips: store.tips,
    stats: computeStats(),
    adminConfigured: Boolean(ENV_ADMIN_PASSWORD || store.adminAuth),
    adminEnvManaged: Boolean(ENV_ADMIN_PASSWORD),
  };
}

// --- Express App ---
const app = express();
app.set('trust proxy', 1);
app.use('/api/admin/upload-image', express.json({ limit: '8mb' }));
app.use(express.json({ limit: '512kb' }));

// Serve uploaded character images safely
app.get('/api/uploads/:filename', (req, res) => {
  const filename = req.params.filename || '';
  if (!UPLOAD_FILENAME_REGEX.test(filename)) {
    res.status(400).json({ error: 'Tên tệp không hợp lệ.' });
    return;
  }
  const filePath = path.resolve(UPLOADS_DIR, filename);
  if (!filePath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Không tìm thấy ảnh.' });
    return;
  }
  const ext = path.extname(filename).toLowerCase();
  const mimeMap: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
  };
  res.setHeader('Content-Type', mimeMap[ext] || 'application/octet-stream');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.sendFile(filePath);
});

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// SSE Endpoint
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
  sseClients.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(heartbeat);
      sseClients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
});

// Bootstrap State
app.get('/api/bootstrap', (req, res) => {
  res.json(buildBootstrapPayload(req));
});

// Visit Counter (once per client session)
app.post('/api/visit', (_req, res) => {
  store.visits += 1;
  saveStore(store);
  broadcastEvent('sync', { scope: 'stats' });
  res.json({ visits: store.visits });
});

// Toggle Favorite (synced by IP!)
app.post('/api/characters/:id/favorite', (req, res) => {
  const ipHash = getClientIpHash(req);
  const charId = req.params.id;
  const char = store.characters.find((c) => c.id === charId);
  if (!char) {
    res.status(404).json({ error: 'Không tìm thấy nhân vật.' });
    return;
  }
  const current = new Set(store.favoritesByIp[ipHash] || []);
  let isFavorited = false;
  if (current.has(charId)) {
    current.delete(charId);
    isFavorited = false;
  } else {
    current.add(charId);
    isFavorited = true;
  }
  store.favoritesByIp[ipHash] = Array.from(current);
  saveStore(store);
  broadcastEvent('sync', { scope: 'characters' });
  const favCounts = getFavoriteCounts();
  res.json({ isFavorited, favoriteCount: favCounts[charId] || 0 });
});

// Track Character Link Click
app.post('/api/characters/:id/click', (req, res) => {
  const char = store.characters.find((c) => c.id === req.params.id);
  if (!char) {
    res.status(404).json({ error: 'Không tìm thấy nhân vật.' });
    return;
  }
  char.clicks += 1;
  saveStore(store);
  broadcastEvent('sync', { scope: 'stats' });
  res.json({ clicks: char.clicks });
});

// Unlock Private Character Link (server-side password check)
app.post('/api/characters/:id/unlock', (req, res) => {
  const char = store.characters.find((c) => c.id === req.params.id);
  if (!char) {
    res.status(404).json({ error: 'Không tìm thấy nhân vật.' });
    return;
  }
  if (!char.isPrivate) {
    res.json({ characterUrl: char.characterUrl, plotUrl: char.plotUrl });
    return;
  }
  const answer = clampString(req.body?.password, 120);
  if (!answer) {
    res.status(400).json({ error: 'Hãy nhập mật khẩu mở khóa nhé.' });
    return;
  }
  const ok = verifySecret(answer, char.lockPassSalt, char.lockPassHash);
  if (!ok) {
    res.status(403).json({ error: 'Mật khẩu chưa đúng rồi, bạn thử đọc lại gợi ý nhé.' });
    return;
  }
  res.json({ characterUrl: char.characterUrl, plotUrl: char.plotUrl });
});

// Add Feedback Comment on Character
app.post('/api/characters/:id/comments', (req, res) => {
  const char = store.characters.find((c) => c.id === req.params.id);
  if (!char) {
    res.status(404).json({ error: 'Không tìm thấy nhân vật.' });
    return;
  }
  const authorName = clampString(req.body?.authorName, 50) || 'Khách ghé hiên';
  const content = clampString(req.body?.content, 1000);
  if (!content) {
    res.status(400).json({ error: 'Hãy viết đôi dòng cảm nhận trước khi gửi nhé.' });
    return;
  }
  const ipHash = getClientIpHash(req);
  const isAdmin = isAdminRequest(req);
  const comment: StoredComment = {
    id: `cmt-${crypto.randomUUID()}`,
    authorName,
    content,
    createdAt: new Date().toISOString(),
    ipHash,
    isAdmin,
  };
  char.comments.push(comment);
  saveStore(store);
  broadcastEvent('sync', { scope: 'characters' });
  res.status(201).json({
    id: comment.id,
    authorName: comment.authorName,
    content: comment.content,
    createdAt: comment.createdAt,
    isAdmin: comment.isAdmin,
    canDelete: true,
  });
});

// Delete Comment (owner IP or Admin)
app.delete('/api/characters/:charId/comments/:commentId', (req, res) => {
  const char = store.characters.find((c) => c.id === req.params.charId);
  if (!char) {
    res.status(404).json({ error: 'Không tìm thấy nhân vật.' });
    return;
  }
  const idx = char.comments.findIndex((c) => c.id === req.params.commentId);
  if (idx === -1) {
    res.status(404).json({ error: 'Không tìm thấy lời nhắn.' });
    return;
  }
  const ipHash = getClientIpHash(req);
  if (!isAdminRequest(req) && char.comments[idx].ipHash !== ipHash) {
    res.status(403).json({ error: 'Bạn chỉ có thể xóa lời nhắn do chính mình gửi.' });
    return;
  }
  char.comments.splice(idx, 1);
  saveStore(store);
  broadcastEvent('sync', { scope: 'characters' });
  res.json({ ok: true });
});

// --- Forum Topics ---
const ALLOWED_NOTE_COLORS = new Set<NoteColor>(['cream', 'mint', 'pink', 'butter', 'sage']);

app.post('/api/forum/topics', (req, res) => {
  const title = clampString(req.body?.title, 120);
  const content = clampString(req.body?.content, 2000);
  const authorName = clampString(req.body?.authorName, 50) || 'Bạn ghé hiên';
  const rawColor = clampString(req.body?.color, 20) as NoteColor;
  const color: NoteColor = ALLOWED_NOTE_COLORS.has(rawColor) ? rawColor : 'mint';

  if (!title || !content) {
    res.status(400).json({ error: 'Vui lòng điền đủ tiêu đề và nội dung ghi chú.' });
    return;
  }

  const ipHash = getClientIpHash(req);
  const isAdmin = isAdminRequest(req);
  const topic: StoredTopic = {
    id: `topic-${crypto.randomUUID()}`,
    title,
    content,
    authorName,
    isAdmin,
    color,
    createdAt: new Date().toISOString(),
    ipHash,
    replies: [],
  };
  store.topics.push(topic);
  saveStore(store);
  broadcastEvent('sync', { scope: 'forum' });
  res.status(201).json({
    id: topic.id,
    title: topic.title,
    content: topic.content,
    authorName: topic.authorName,
    isAdmin: topic.isAdmin,
    color: topic.color,
    createdAt: topic.createdAt,
    canDelete: true,
    replies: [],
  });
});

app.put('/api/forum/topics/:id', requireAdmin, (req, res) => {
  const topic = store.topics.find((t) => t.id === req.params.id);
  if (!topic) {
    res.status(404).json({ error: 'Không tìm thấy bài đăng.' });
    return;
  }
  const title = clampString(req.body?.title, 120);
  const content = clampString(req.body?.content, 2000);
  const rawColor = clampString(req.body?.color, 20) as NoteColor;
  if (title) topic.title = title;
  if (content) topic.content = content;
  if (ALLOWED_NOTE_COLORS.has(rawColor)) topic.color = rawColor;
  saveStore(store);
  broadcastEvent('sync', { scope: 'forum' });
  res.json({ ok: true });
});

app.delete('/api/forum/topics/:id', (req, res) => {
  const idx = store.topics.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Không tìm thấy bài đăng.' });
    return;
  }
  const ipHash = getClientIpHash(req);
  if (!isAdminRequest(req) && store.topics[idx].ipHash !== ipHash) {
    res.status(403).json({ error: 'Bạn chỉ có thể xóa bài đăng từ cùng địa chỉ IP / wifi.' });
    return;
  }
  store.topics.splice(idx, 1);
  saveStore(store);
  broadcastEvent('sync', { scope: 'forum' });
  res.json({ ok: true });
});

app.post('/api/forum/topics/:id/replies', (req, res) => {
  const topic = store.topics.find((t) => t.id === req.params.id);
  if (!topic) {
    res.status(404).json({ error: 'Không tìm thấy bài đăng.' });
    return;
  }
  const authorName = clampString(req.body?.authorName, 50) || 'Bạn ghé hiên';
  const content = clampString(req.body?.content, 1200);
  if (!content) {
    res.status(400).json({ error: 'Hãy nhập nội dung trả lời nhé.' });
    return;
  }
  const ipHash = getClientIpHash(req);
  const isAdmin = isAdminRequest(req);
  const reply: StoredReply = {
    id: `reply-${crypto.randomUUID()}`,
    authorName,
    content,
    isAdmin,
    createdAt: new Date().toISOString(),
    ipHash,
  };
  topic.replies.push(reply);
  saveStore(store);
  broadcastEvent('sync', { scope: 'forum' });
  res.status(201).json({
    id: reply.id,
    authorName: reply.authorName,
    content: reply.content,
    isAdmin: reply.isAdmin,
    createdAt: reply.createdAt,
    canDelete: true,
  });
});

app.delete('/api/forum/topics/:topicId/replies/:replyId', (req, res) => {
  const topic = store.topics.find((t) => t.id === req.params.topicId);
  if (!topic) {
    res.status(404).json({ error: 'Không tìm thấy bài đăng.' });
    return;
  }
  const idx = topic.replies.findIndex((r) => r.id === req.params.replyId);
  if (idx === -1) {
    res.status(404).json({ error: 'Không tìm thấy phản hồi.' });
    return;
  }
  const ipHash = getClientIpHash(req);
  if (!isAdminRequest(req) && topic.replies[idx].ipHash !== ipHash) {
    res.status(403).json({ error: 'Bạn chỉ có thể xóa phản hồi của chính mình.' });
    return;
  }
  topic.replies.splice(idx, 1);
  saveStore(store);
  broadcastEvent('sync', { scope: 'forum' });
  res.json({ ok: true });
});

// --- Admin Auth ---
app.get('/api/admin/status', (req, res) => {
  res.json({
    configured: Boolean(ENV_ADMIN_PASSWORD || store.adminAuth),
    envManaged: Boolean(ENV_ADMIN_PASSWORD),
    authenticated: isAdminRequest(req),
  });
});

// One-time bootstrap claim when ADMIN_PASSWORD env var is not configured
app.post('/api/admin/setup', (req, res) => {
  if (ENV_ADMIN_PASSWORD) {
    res.status(409).json({ error: 'Mật khẩu quản trị đã được cấu hình qua biến môi trường máy chủ.' });
    return;
  }
  if (store.adminAuth) {
    res.status(409).json({ error: 'Mật khẩu quản trị đã được thiết lập trước đó.' });
    return;
  }
  const password = clampString(req.body?.password, 128);
  if (password.length < 6) {
    res.status(400).json({ error: 'Mật khẩu cần tối thiểu 6 ký tự.' });
    return;
  }
  store.adminAuth = hashSecret(password);
  saveStore(store);
  const token = issueAdminToken();
  res.json({ token, configured: true });
});

app.post('/api/admin/login', (req, res) => {
  const password = clampString(req.body?.password, 128);
  if (!password) {
    res.status(400).json({ error: 'Vui lòng nhập mật khẩu quản trị.' });
    return;
  }
  let valid = false;
  if (ENV_ADMIN_PASSWORD) {
    valid = safeCompareStrings(password, ENV_ADMIN_PASSWORD);
  } else if (store.adminAuth) {
    valid = verifySecret(password, store.adminAuth.salt, store.adminAuth.hash);
  } else {
    res.status(409).json({ error: 'Chưa thiết lập mật khẩu quản trị lần đầu.' });
    return;
  }

  if (!valid) {
    res.status(401).json({ error: 'Mật khẩu chưa chính xác.' });
    return;
  }
  const token = issueAdminToken();
  res.json({ token });
});

app.post('/api/admin/logout', (req, res) => {
  const token = extractBearerToken(req);
  if (token) adminSessions.delete(token);
  res.json({ ok: true });
});

// --- Admin CRUD: Site Config (header, footer, intro) ---
app.put('/api/admin/config', requireAdmin, (req, res) => {
  const body = req.body || {};
  const next: SiteConfig = {
    brandTitle: clampString(body.brandTitle, 80) || store.siteConfig.brandTitle,
    headerSubtitle: clampString(body.headerSubtitle, 140),
    footerNote: clampString(body.footerNote, 240),
    discordUrl: sanitizeUrl(body.discordUrl),
    pageUrl: sanitizeUrl(body.pageUrl),
    introGgaiTitle: clampString(body.introGgaiTitle, 100) || store.siteConfig.introGgaiTitle,
    introGgaiBody: clampString(body.introGgaiBody, 1200) || store.siteConfig.introGgaiBody,
    introGuideTitle: clampString(body.introGuideTitle, 100) || store.siteConfig.introGuideTitle,
    introGuideBody: clampString(body.introGuideBody, 1200) || store.siteConfig.introGuideBody,
    introThymineTitle: clampString(body.introThymineTitle, 100) || store.siteConfig.introThymineTitle,
    introThymineBody: clampString(body.introThymineBody, 1200) || store.siteConfig.introThymineBody,
    shareIdeaTitle: clampString(body.shareIdeaTitle, 100) || store.siteConfig.shareIdeaTitle,
    shareIdeaSubtitle: clampString(body.shareIdeaSubtitle, 500),
    tipsTitle: clampString(body.tipsTitle, 100) || store.siteConfig.tipsTitle,
    tipsSubtitle: clampString(body.tipsSubtitle, 500),
  };
  store.siteConfig = next;
  saveStore(store);
  broadcastEvent('sync', { scope: 'config' });
  res.json(store.siteConfig);
});

// --- Admin Image Upload (from Gallery / Files) ---
app.post('/api/admin/upload-image', requireAdmin, (req, res) => {
  const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
  const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    res.status(400).json({ error: 'Chỉ hỗ trợ ảnh JPG, PNG, WebP hoặc GIF.' });
    return;
  }
  let buffer: Buffer;
  try {
    buffer = Buffer.from(match[2], 'base64');
  } catch {
    res.status(400).json({ error: 'Dữ liệu ảnh không hợp lệ.' });
    return;
  }
  const MAX_BYTES = 5 * 1024 * 1024;
  if (buffer.length === 0 || buffer.length > MAX_BYTES) {
    res.status(400).json({ error: 'Dung lượng ảnh tối đa 5MB.' });
    return;
  }
  const format = detectImageFormat(buffer);
  if (!format) {
    res.status(400).json({ error: 'Định dạng tệp ảnh không được hỗ trợ.' });
    return;
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const filename = `${crypto.randomUUID()}.${format.ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Đường dẫn tệp không hợp lệ.' });
    return;
  }
  fs.writeFileSync(targetPath, buffer);
  res.status(201).json({ url: `/api/uploads/${filename}` });
});

// --- Admin CRUD: Characters ---
app.get('/api/admin/characters', requireAdmin, (req, res) => {
  const ipHash = getClientIpHash(req);
  res.json(store.characters.map((c) => serializeCharacterAdmin(c, ipHash)));
});

app.post('/api/admin/characters', requireAdmin, (req, res) => {
  const body = req.body || {};
  const name = clampString(body.name, 80);
  if (!name) {
    res.status(400).json({ error: 'Tên nhân vật không được để trống.' });
    return;
  }
  const isPrivate = Boolean(body.isPrivate);
  const lockPassword = clampString(body.lockPassword, 120);
  const hashedLock = isPrivate && lockPassword ? hashSecret(lockPassword) : { salt: '', hash: '' };
  const tags = sanitizeTags(body.tags);
  for (const t of tags) {
    if (!store.tags.some((x) => x.toLowerCase() === t.toLowerCase())) {
      store.tags.push(t);
    }
  }

  const char: StoredCharacter = {
    id: `char-${crypto.randomUUID()}`,
    name,
    shortDescription: clampString(body.shortDescription, 220),
    fullDescription: clampString(body.fullDescription, 3000),
    avatarUrl: sanitizeAvatarUrl(body.avatarUrl),
    tags,
    plotUrl: sanitizeUrl(body.plotUrl),
    characterUrl: sanitizeUrl(body.characterUrl),
    linkLabel: clampString(body.linkLabel, 60) || 'Gặp gỡ nhân vật',
    isPrivate,
    lockTitle: clampString(body.lockTitle, 140),
    lockHint: clampString(body.lockHint, 240),
    lockPassSalt: hashedLock.salt,
    lockPassHash: hashedLock.hash,
    clicks: 0,
    createdAt: new Date().toISOString(),
    comments: [],
  };
  store.characters.unshift(char);
  saveStore(store);
  broadcastEvent('sync', { scope: 'characters' });
  res.status(201).json(serializeCharacterAdmin(char, getClientIpHash(req)));
});

app.put('/api/admin/characters/:id', requireAdmin, (req, res) => {
  const char = store.characters.find((c) => c.id === req.params.id);
  if (!char) {
    res.status(404).json({ error: 'Không tìm thấy nhân vật.' });
    return;
  }
  const body = req.body || {};
  const name = clampString(body.name, 80);
  if (!name) {
    res.status(400).json({ error: 'Tên nhân vật không được để trống.' });
    return;
  }
  const tags = sanitizeTags(body.tags);
  for (const t of tags) {
    if (!store.tags.some((x) => x.toLowerCase() === t.toLowerCase())) {
      store.tags.push(t);
    }
  }
  char.name = name;
  char.shortDescription = clampString(body.shortDescription, 220);
  char.fullDescription = clampString(body.fullDescription, 3000);
  char.avatarUrl = sanitizeAvatarUrl(body.avatarUrl);
  char.tags = tags;
  char.plotUrl = sanitizeUrl(body.plotUrl);
  char.characterUrl = sanitizeUrl(body.characterUrl);
  char.linkLabel = clampString(body.linkLabel, 60) || 'Gặp gỡ nhân vật';
  char.isPrivate = Boolean(body.isPrivate);
  char.lockTitle = clampString(body.lockTitle, 140);
  char.lockHint = clampString(body.lockHint, 240);

  const newLockPass = clampString(body.lockPassword, 120);
  if (char.isPrivate && newLockPass) {
    const hashed = hashSecret(newLockPass);
    char.lockPassSalt = hashed.salt;
    char.lockPassHash = hashed.hash;
  } else if (!char.isPrivate) {
    char.lockPassSalt = '';
    char.lockPassHash = '';
  }

  saveStore(store);
  broadcastEvent('sync', { scope: 'characters' });
  res.json(serializeCharacterAdmin(char, getClientIpHash(req)));
});

app.delete('/api/admin/characters/:id', requireAdmin, (req, res) => {
  const idx = store.characters.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Không tìm thấy nhân vật.' });
    return;
  }
  const removedId = store.characters[idx].id;
  store.characters.splice(idx, 1);
  // Clean up favorites referencing deleted character
  for (const [ip, list] of Object.entries(store.favoritesByIp)) {
    store.favoritesByIp[ip] = list.filter((id) => id !== removedId);
  }
  saveStore(store);
  broadcastEvent('sync', { scope: 'characters' });
  res.json({ ok: true });
});

// --- Admin CRUD: Tags ---
app.post('/api/admin/tags', requireAdmin, (req, res) => {
  const tag = clampString(req.body?.tag, 40);
  if (!tag) {
    res.status(400).json({ error: 'Tên thẻ không được để trống.' });
    return;
  }
  if (!store.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) {
    store.tags.push(tag);
    saveStore(store);
    broadcastEvent('sync', { scope: 'tags' });
  }
  res.status(201).json({ tags: store.tags });
});

app.delete('/api/admin/tags/:tag', requireAdmin, (req, res) => {
  const target = clampString(decodeURIComponent(req.params.tag), 40).toLowerCase();
  store.tags = store.tags.filter((t) => t.toLowerCase() !== target);
  saveStore(store);
  broadcastEvent('sync', { scope: 'tags' });
  res.json({ tags: store.tags });
});

// --- Admin CRUD: Music Tracks ---
const ALLOWED_TRACK_TYPES = new Set<TrackSourceType>(['builtin', 'spotify', 'youtube', 'drive', 'audio']);

app.post('/api/admin/tracks', requireAdmin, (req, res) => {
  const title = clampString(req.body?.title, 100);
  const artist = clampString(req.body?.artist, 80) || 'Góc nhạc Thymine';
  const rawType = clampString(req.body?.sourceType, 20) as TrackSourceType;
  const sourceType: TrackSourceType = ALLOWED_TRACK_TYPES.has(rawType) ? rawType : 'audio';
  const rawUrl = clampString(req.body?.url, 1000);

  if (!title || !rawUrl) {
    res.status(400).json({ error: 'Vui lòng nhập tên bài hát và đường dẫn nhạc.' });
    return;
  }
  if (sourceType !== 'builtin' && !isSafeHttpUrl(rawUrl)) {
    res.status(400).json({ error: 'Đường dẫn nhạc không hợp lệ (chỉ chấp nhận http/https).' });
    return;
  }

  const track: StoredTrack = {
    id: `track-${crypto.randomUUID()}`,
    title,
    artist,
    sourceType,
    url: rawUrl,
    addedBy: 'admin',
    createdAt: new Date().toISOString(),
  };
  store.tracks.push(track);
  saveStore(store);
  broadcastEvent('sync', { scope: 'music' });
  res.status(201).json(track);
});

app.put('/api/admin/tracks/:id', requireAdmin, (req, res) => {
  const track = store.tracks.find((t) => t.id === req.params.id);
  if (!track) {
    res.status(404).json({ error: 'Không tìm thấy bài hát.' });
    return;
  }
  const title = clampString(req.body?.title, 100);
  const artist = clampString(req.body?.artist, 80);
  const rawType = clampString(req.body?.sourceType, 20) as TrackSourceType;
  const rawUrl = clampString(req.body?.url, 1000);
  if (title) track.title = title;
  if (artist) track.artist = artist;
  if (ALLOWED_TRACK_TYPES.has(rawType)) track.sourceType = rawType;
  if (rawUrl && (track.sourceType === 'builtin' || isSafeHttpUrl(rawUrl))) {
    track.url = rawUrl;
  }
  saveStore(store);
  broadcastEvent('sync', { scope: 'music' });
  res.json(track);
});

app.delete('/api/admin/tracks/:id', requireAdmin, (req, res) => {
  const idx = store.tracks.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Không tìm thấy bài hát.' });
    return;
  }
  store.tracks.splice(idx, 1);
  saveStore(store);
  broadcastEvent('sync', { scope: 'music' });
  res.json({ ok: true });
});

// --- Admin CRUD: Announcements ---
app.post('/api/admin/announcements', requireAdmin, (req, res) => {
  const title = clampString(req.body?.title, 140);
  const content = clampString(req.body?.content, 2000);
  if (!title || !content) {
    res.status(400).json({ error: 'Vui lòng nhập tiêu đề và nội dung thông báo.' });
    return;
  }
  const ann: StoredAnnouncement = {
    id: `ann-${crypto.randomUUID()}`,
    title,
    content,
    createdAt: new Date().toISOString(),
  };
  store.announcements.unshift(ann);
  saveStore(store);
  broadcastEvent('sync', { scope: 'announcements' });
  res.status(201).json(ann);
});

app.put('/api/admin/announcements/:id', requireAdmin, (req, res) => {
  const ann = store.announcements.find((a) => a.id === req.params.id);
  if (!ann) {
    res.status(404).json({ error: 'Không tìm thấy thông báo.' });
    return;
  }
  const title = clampString(req.body?.title, 140);
  const content = clampString(req.body?.content, 2000);
  if (title) ann.title = title;
  if (content) ann.content = content;
  saveStore(store);
  broadcastEvent('sync', { scope: 'announcements' });
  res.json(ann);
});

app.delete('/api/admin/announcements/:id', requireAdmin, (req, res) => {
  const idx = store.announcements.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Không tìm thấy thông báo.' });
    return;
  }
  store.announcements.splice(idx, 1);
  saveStore(store);
  broadcastEvent('sync', { scope: 'announcements' });
  res.json({ ok: true });
});

// --- Admin CRUD: Tips & Commands Vault ---
app.post('/api/admin/tips', requireAdmin, (req, res) => {
  const title = clampString(req.body?.title, 140);
  const content = clampString(req.body?.content, 2000);
  const code = clampString(req.body?.code, 1000);
  const category = req.body?.category === 'command' ? 'command' : 'tip';
  if (!title || !content) {
    res.status(400).json({ error: 'Vui lòng nhập tiêu đề và nội dung.' });
    return;
  }
  const item: StoredTip = {
    id: `tip-${crypto.randomUUID()}`,
    category,
    title,
    content,
    code,
    createdAt: new Date().toISOString(),
  };
  store.tips.push(item);
  saveStore(store);
  broadcastEvent('sync', { scope: 'tips' });
  res.status(201).json(item);
});

app.put('/api/admin/tips/:id', requireAdmin, (req, res) => {
  const item = store.tips.find((t) => t.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Không tìm thấy mục này.' });
    return;
  }
  const title = clampString(req.body?.title, 140);
  const content = clampString(req.body?.content, 2000);
  const code = clampString(req.body?.code, 1000);
  if (title) item.title = title;
  if (content) item.content = content;
  item.code = code;
  if (req.body?.category === 'command' || req.body?.category === 'tip') {
    item.category = req.body.category;
  }
  saveStore(store);
  broadcastEvent('sync', { scope: 'tips' });
  res.json(item);
});

app.delete('/api/admin/tips/:id', requireAdmin, (req, res) => {
  const idx = store.tips.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Không tìm thấy mục này.' });
    return;
  }
  store.tips.splice(idx, 1);
  saveStore(store);
  broadcastEvent('sync', { scope: 'tips' });
  res.json({ ok: true });
});

// --- Admin Live Stats ---
app.get('/api/admin/stats', requireAdmin, (_req, res) => {
  res.json(computeStats());
});

// --- Mount Vite Dev Server or Static Production Bundle ---
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hiên Nhỏ của Thymine listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
