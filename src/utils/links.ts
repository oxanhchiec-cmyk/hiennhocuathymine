import { TrackSourceType } from '../types';

export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractGoogleDriveFileId(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Pattern: /file/d/<ID>/
  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
  if (fileMatch) return fileMatch[1];
  // Pattern: /d/<ID>/
  const dMatch = trimmed.match(/drive\.google\.com\/(?:.*\/)?d\/([a-zA-Z0-9_-]{10,})/);
  if (dMatch) return dMatch[1];
  // Pattern: ?id=<ID> or &id=<ID>
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.hostname.includes('drive.google.com') ||
      parsed.hostname.includes('docs.google.com') ||
      parsed.hostname.includes('drive.usercontent.google.com')
    ) {
      const id = parsed.searchParams.get('id');
      if (id && /^[a-zA-Z0-9_-]{10,}$/.test(id)) return id;
    }
  } catch {
    return null;
  }
  return null;
}

export function resolveImageUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (
    !trimmed.includes('..') &&
    (trimmed.startsWith('/src/assets/') ||
      trimmed.startsWith('/api/uploads/') ||
      trimmed.startsWith('/assets/aistudio/'))
  ) {
    return trimmed;
  }
  if (!isSafeHttpUrl(trimmed)) return '';
  const driveId = extractGoogleDriveFileId(trimmed);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`;
  }
  return trimmed;
}

export function detectMusicSource(raw: string): {
  sourceType: TrackSourceType;
  embedUrl: string;
  valid: boolean;
} {
  const trimmed = raw.trim();
  if (!trimmed) return { sourceType: 'audio', embedUrl: '', valid: false };
  if (['lotus-rain', 'mint-musicbox', 'evening-tea'].includes(trimmed)) {
    return { sourceType: 'builtin', embedUrl: trimmed, valid: true };
  }
  if (!isSafeHttpUrl(trimmed)) {
    return { sourceType: 'audio', embedUrl: '', valid: false };
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    // Spotify
    if (host.includes('open.spotify.com')) {
      const match = parsed.pathname.match(/\/(track|playlist|album|episode)\/([a-zA-Z0-9]+)/);
      if (match) {
        return {
          sourceType: 'spotify',
          embedUrl: `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`,
          valid: true,
        };
      }
      return { sourceType: 'spotify', embedUrl: '', valid: false };
    }

    // YouTube
    if (host.includes('youtube.com') || host.includes('youtu.be')) {
      let videoId = '';
      if (host.includes('youtu.be')) {
        videoId = parsed.pathname.replace('/', '').split('/')[0];
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] || '';
      } else {
        videoId = parsed.searchParams.get('v') || '';
      }
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return {
          sourceType: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`,
          valid: true,
        };
      }
      return { sourceType: 'youtube', embedUrl: '', valid: false };
    }

    // Google Drive
    const driveId = extractGoogleDriveFileId(trimmed);
    if (driveId) {
      return {
        sourceType: 'drive',
        embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
        valid: true,
      };
    }

    // Direct audio URL
    return {
      sourceType: 'audio',
      embedUrl: trimmed,
      valid: true,
    };
  } catch {
    return { sourceType: 'audio', embedUrl: '', valid: false };
  }
}

export function isNewCharacter(createdAt: string): boolean {
  const created = new Date(createdAt).getTime();
  if (Number.isNaN(created)) return false;
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  return Date.now() - created <= sevenDaysMs;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}
