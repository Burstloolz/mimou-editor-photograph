import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const PUBLIC_MEDIA_DIR = path.join(ROOT_DIR, 'public', 'media');
const MONTAGE_DIR = path.join(PUBLIC_MEDIA_DIR, 'montage');
const PHOTO_DIR = path.join(PUBLIC_MEDIA_DIR, 'photographe');
const OUTPUT_MANIFEST = path.join(ROOT_DIR, 'src', 'data', 'mediaManifest.json');

// Non-destructive auto-import sources (copies files into public/media/... without deleting originals)
const MONTAGE_SOURCE_CANDIDATES = [
  path.join(ROOT_DIR, 'public media montage'),
  path.join(ROOT_DIR, 'montage'),
];
const PHOTO_SOURCE_CANDIDATES = [
  path.join(ROOT_DIR, 'public media photographe'),
  path.join(ROOT_DIR, 'photographe'),
];

const VIDEO_EXTS = new Set(['.mp4', '.mov', '.webm', '.m4v']);
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyMatchingFiles(sourceDirs, targetDir, allowedExts) {
  let copiedCount = 0;
  for (const srcDir of sourceDirs) {
    if (!fs.existsSync(srcDir) || !fs.statSync(srcDir).isDirectory()) continue;
    const entries = fs.readdirSync(srcDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!allowedExts.has(ext)) continue;

      const srcFile = path.join(srcDir, entry.name);
      const destFile = path.join(targetDir, entry.name);

      let shouldCopy = !fs.existsSync(destFile);
      if (!shouldCopy) {
        const srcStat = fs.statSync(srcFile);
        const destStat = fs.statSync(destFile);
        if (srcStat.size !== destStat.size || srcStat.mtimeMs > destStat.mtimeMs) {
          shouldCopy = true;
        }
      }

      if (shouldCopy) {
        fs.copyFileSync(srcFile, destFile);
        copiedCount += 1;
      }
    }
  }
  return copiedCount;
}

function readImageDimensions(filePath, ext) {
  try {
    const buf = fs.readFileSync(filePath);
    if (ext === '.png' && buf.length >= 24) {
      return {
        width: buf.readUInt32BE(16),
        height: buf.readUInt32BE(20),
      };
    }
    if ((ext === '.jpg' || ext === '.jpeg') && buf.length >= 4) {
      let i = 2;
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) {
          i += 1;
          continue;
        }
        const marker = buf[i + 1];
        if (
          marker === 0xc0 ||
          marker === 0xc1 ||
          marker === 0xc2
        ) {
          return {
            height: buf.readUInt16BE(i + 5),
            width: buf.readUInt16BE(i + 7),
          };
        }
        const blockLen = buf.readUInt16BE(i + 2);
        if (blockLen < 2) break;
        i += 2 + blockLen;
      }
    }
    if (ext === '.webp' && buf.length >= 30) {
      const chunkHeader = buf.toString('ascii', 12, 16);
      if (chunkHeader === 'VP8X') {
        const width = 1 + buf.readUIntLE(24, 3);
        const height = 1 + buf.readUIntLE(27, 3);
        return { width, height };
      }
      if (chunkHeader === 'VP8 ' && buf.length >= 30) {
        const width = buf.readUInt16LE(26) & 0x3fff;
        const height = buf.readUInt16LE(28) & 0x3fff;
        return { width, height };
      }
      if (chunkHeader === 'VP8L' && buf.length >= 25) {
        const bits = buf.readUInt32LE(21);
        const width = (bits & 0x3fff) + 1;
        const height = ((bits >> 14) & 0x3fff) + 1;
        return { width, height };
      }
    }
  } catch {
    // fallback handled below
  }
  return { width: null, height: null };
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function readVideoMetadata(filePath) {
  let width = null;
  let height = null;
  let durationSeconds = null;
  try {
    // Read first 512KB + last 512KB if file is large (moov atom can sit at start or end)
    const stat = fs.statSync(filePath);
    const fd = fs.openSync(filePath, 'r');
    const chunks = [];
    const headLen = Math.min(stat.size, 512 * 1024);
    const headBuf = Buffer.alloc(headLen);
    fs.readSync(fd, headBuf, 0, headLen, 0);
    chunks.push(headBuf);

    if (stat.size > headLen) {
      const tailLen = Math.min(stat.size - headLen, 512 * 1024);
      const tailBuf = Buffer.alloc(tailLen);
      fs.readSync(fd, tailBuf, 0, tailLen, stat.size - tailLen);
      chunks.push(tailBuf);
    }
    fs.closeSync(fd);

    for (const buf of chunks) {
      if (!width || !height) {
        let idx = 0;
        while ((idx = buf.indexOf('tkhd', idx)) !== -1) {
          const version = buf[idx + 4];
          const off =
            version === 1
              ? idx + 4 + 1 + 3 + 8 + 8 + 4 + 4 + 8 + 8 + 2 + 2 + 2 + 2 + 36
              : idx + 4 + 1 + 3 + 4 + 4 + 4 + 4 + 4 + 8 + 2 + 2 + 2 + 2 + 36;
          if (off + 8 <= buf.length) {
            const w = buf.readUInt16BE(off);
            const h = buf.readUInt16BE(off + 4);
            if (w > 100 && h > 100 && w < 10000 && h < 10000) {
              width = w;
              height = h;
              break;
            }
          }
          idx += 4;
        }
      }

      if (durationSeconds === null) {
        const m = buf.indexOf('mvhd');
        if (m !== -1) {
          const version = buf[m + 4];
          if (version === 1 && m + 36 <= buf.length) {
            const timescale = buf.readUInt32BE(m + 24);
            const dur = Number(buf.readBigUInt64BE(m + 28));
            if (timescale > 0 && dur > 0) durationSeconds = Math.round(dur / timescale);
          } else if (m + 24 <= buf.length) {
            const timescale = buf.readUInt32BE(m + 16);
            const dur = buf.readUInt32BE(m + 20);
            if (timescale > 0 && dur > 0) durationSeconds = Math.round(dur / timescale);
          }
        }
      }
    }
  } catch {
    // fallback handled below
  }
  return {
    width,
    height,
    durationSeconds,
    duration: formatDuration(durationSeconds),
  };
}

function classifyAspect(width, height, fallback = '16:9') {
  if (!width || !height || height <= 0) {
    return {
      aspect: fallback,
      ratio: fallback === '9:16' ? 9 / 16 : fallback === '4:5' ? 4 / 5 : 16 / 9,
      orientation: fallback === '16:9' ? 'landscape' : 'portrait',
    };
  }
  const ratio = width / height;
  if (ratio < 0.65) return { aspect: '9:16', ratio: Number(ratio.toFixed(3)), orientation: 'portrait' };
  if (ratio < 0.78) return { aspect: '3:4', ratio: Number(ratio.toFixed(3)), orientation: 'portrait' };
  if (ratio < 0.9) return { aspect: '4:5', ratio: Number(ratio.toFixed(3)), orientation: 'portrait' };
  if (ratio <= 1.15) return { aspect: '1:1', ratio: Number(ratio.toFixed(3)), orientation: 'square' };
  return { aspect: '16:9', ratio: Number(ratio.toFixed(3)), orientation: 'landscape' };
}

function cleanStem(filename, type) {
  let stem = path.basename(filename, path.extname(filename));
  // Strip common social downloader tags, raw timestamps, -web suffix & duplicate suffixes
  stem = stem.replace(/_(pindown|ssspin|snaptik|saveinsta|tikmate)\.[a-z0-9]+_\d+/gi, '');
  stem = stem.replace(/[_-]\d{9,}$/g, '');
  stem = stem.replace(/\s*\(\d+\)$/g, '');
  stem = stem.replace(/-web$/i, '');
  // Replace separators with spaces
  stem = stem.replace(/[-_]+/g, ' ');
  // Split camelCase / PascalCase softly (keep short acronyms intact)
  stem = stem.replace(/([a-z])([A-Z])/g, '$1 $2');
  stem = stem.replace(/\s+/g, ' ').trim();

  if (!stem || /^\d+$/.test(stem)) {
    const num = stem ? String(parseInt(stem, 10)).padStart(2, '0') : '01';
    return {
      isNumeric: true,
      base: type === 'montage' ? `Séquence Montage ${num}` : `Cliché Studio ${num}`,
    };
  }

  // Clean common photo handle suffixes for nicer French editorial display
  const pretty = stem
    .split(' ')
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (lower.endsWith('photos') && lower.length > 6) {
        return word.slice(0, -6).charAt(0).toUpperCase() + word.slice(1, -6);
      }
      if (lower.endsWith('photo') && lower.length > 6) {
        return word.slice(0, -5).charAt(0).toUpperCase() + word.slice(1, -5);
      }
      if (lower.endsWith('foto') && lower.length > 5) {
        return word.slice(0, -4).charAt(0).toUpperCase() + word.slice(1, -4);
      }
      if (lower.endsWith('phwork') && lower.length > 6) {
        return word.slice(0, -6).charAt(0).toUpperCase() + word.slice(1, -6);
      }
      if (lower.endsWith('studio') && lower.length > 7) {
        return word.slice(0, -6).charAt(0).toUpperCase() + word.slice(1, -6) + ' Studio';
      }
      if (/\d/.test(word) && word.length > 5) {
        return word.replace(/\d+$/g, '').charAt(0).toUpperCase() + word.replace(/\d+$/g, '').slice(1);
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .filter(Boolean)
    .join(' ')
    .trim();

  return {
    isNumeric: false,
    base: pretty || (type === 'montage' ? 'Séquence Montage' : 'Cliché Studio'),
  };
}

function scanMediaDir(dir, urlPrefix, allowedExts, type) {
  if (!fs.existsSync(dir)) return [];
  const featuredPriority = (name) => (/^(mimou|rouge)\./i.test(name) ? 0 : 1);
  const rawFiles = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && allowedExts.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => entry.name);

  // If a web-optimized `<stem>-web.<ext>` copy exists, prefer it over `<stem>.<ext>` with zero duplication
  const webStems = new Set();
  if (type === 'montage') {
    for (const name of rawFiles) {
      const ext = path.extname(name);
      const base = path.basename(name, ext);
      if (/-web$/i.test(base)) {
        webStems.add(`${base.replace(/-web$/i, '').toLowerCase()}${ext.toLowerCase()}`);
      }
    }
  }

  const files = rawFiles
    .filter((name) => {
      if (type !== 'montage') return true;
      const ext = path.extname(name);
      const base = path.basename(name, ext);
      if (/-web$/i.test(base)) return true;
      return !webStems.has(`${base.toLowerCase()}${ext.toLowerCase()}`);
    })
    .sort((a, b) => {
      if (type === 'montage') {
        const pDiff = featuredPriority(a) - featuredPriority(b);
        if (pDiff !== 0) return pDiff;
      }
      return collator.compare(a, b);
    });

  const parsed = files.map((filename) => {
    const ext = path.extname(filename).toLowerCase();
    const fullPath = path.join(dir, filename);
    const stat = fs.statSync(fullPath);
    const stemInfo = cleanStem(filename, type);
    const meta =
      type === 'montage'
        ? readVideoMetadata(fullPath)
        : { ...readImageDimensions(fullPath, ext), duration: null, durationSeconds: null };
    const fallbackAspect = type === 'montage' ? '9:16' : '4:5';
    const aspectInfo = classifyAspect(meta.width, meta.height, fallbackAspect);

    return {
      filename,
      ext,
      sizeBytes: stat.size,
      stemInfo,
      width: meta.width,
      height: meta.height,
      duration: meta.duration,
      durationSeconds: meta.durationSeconds,
      ...aspectInfo,
    };
  });

  // Count occurrences of cleaned base titles so duplicates get clean edition numbering
  const baseCounts = new Map();
  for (const item of parsed) {
    if (!item.stemInfo.isNumeric) {
      baseCounts.set(item.stemInfo.base, (baseCounts.get(item.stemInfo.base) || 0) + 1);
    }
  }
  const baseRunningIndex = new Map();

  return parsed.map((item, idx) => {
    let title = item.stemInfo.base;
    if (!item.stemInfo.isNumeric && baseCounts.get(item.stemInfo.base) > 1) {
      const seq = (baseRunningIndex.get(item.stemInfo.base) || 0) + 1;
      baseRunningIndex.set(item.stemInfo.base, seq);
      title = `Série ${item.stemInfo.base} · ${String(seq).padStart(2, '0')}`;
    }

    return {
      id: `${type}-${String(idx + 1).padStart(2, '0')}`,
      index: idx,
      code: String(idx + 1).padStart(2, '0'),
      type,
      category: type === 'montage' ? 'Montage Vidéo' : 'Photographie',
      title,
      filename: item.filename,
      src: `${urlPrefix}/${encodeURIComponent(item.filename)}`,
      ext: item.ext.replace('.', '').toUpperCase(),
      sizeMB: Number((item.sizeBytes / (1024 * 1024)).toFixed(2)),
      width: item.width,
      height: item.height,
      duration: item.duration,
      durationSeconds: item.durationSeconds,
      aspect: item.aspect,
      ratio: item.ratio,
      orientation: item.orientation,
    };
  });
}

function main() {
  ensureDir(MONTAGE_DIR);
  ensureDir(PHOTO_DIR);
  ensureDir(path.dirname(OUTPUT_MANIFEST));

  const copiedVideos = copyMatchingFiles(MONTAGE_SOURCE_CANDIDATES, MONTAGE_DIR, VIDEO_EXTS);
  const copiedPhotos = copyMatchingFiles(PHOTO_SOURCE_CANDIDATES, PHOTO_DIR, IMAGE_EXTS);

  const montage = scanMediaDir(MONTAGE_DIR, '/media/montage', VIDEO_EXTS, 'montage');
  const photographe = scanMediaDir(PHOTO_DIR, '/media/photographe', IMAGE_EXTS, 'photographe');

  const manifest = {
    generatedAt: new Date().toISOString(),
    counts: {
      montage: montage.length,
      photographe: photographe.length,
    },
    montage,
    photographe,
  };

  fs.writeFileSync(OUTPUT_MANIFEST, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const extra =
    copiedVideos > 0 || copiedPhotos > 0
      ? ` (importé : ${copiedVideos} vidéo(s), ${copiedPhotos} photo(s))`
      : '';
  console.log(
    `[sync-media] Connected ${montage.length} videos in public/media/montage/ and ${photographe.length} photos in public/media/photographe/${extra}`
  );

  // Maintain public/robots.txt and public/sitemap.xml aligned with VITE_SITE_URL
  const rawSiteUrl = (
    process.env.VITE_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'https://mimou-editor-photograph.vercel.app')
  )
    .trim()
    .replace(/\/+$/, '');
  const lastmod = new Date().toISOString().slice(0, 10);

  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${rawSiteUrl}/sitemap.xml\n`;
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${rawSiteUrl}/</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`;

  fs.writeFileSync(path.join(ROOT_DIR, 'public', 'robots.txt'), robotsTxt, 'utf8');
  fs.writeFileSync(path.join(ROOT_DIR, 'public', 'sitemap.xml'), sitemapXml, 'utf8');
  console.log(`[sync-media] Updated public/robots.txt & public/sitemap.xml (${rawSiteUrl})`);
}

main();
