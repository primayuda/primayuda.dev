const WORDS_PER_MINUTE = 200;

export function countWords(markdown: string) {
  const text = markdown
    .replace(/^---[\s\S]*?---/, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
    .replace(/[#>*_~`]/g, " ");

  return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

/**
 * Estimated seconds a reader spends with an interactive MDX component. These
 * have no fixed duration like a video, so each gets a flat budget that covers
 * watching it and reading its captions.
 */
const INTERACTIVE_SECONDS: Record<string, number> = {
  SolarSystem: 45,
};

export function interactiveSeconds(markdown: string) {
  return Object.entries(INTERACTIVE_SECONDS).reduce((total, [name, seconds]) => {
    const uses = markdown.match(new RegExp(`<${name}\\b`, "g"))?.length ?? 0;
    return total + uses * seconds;
  }, 0);
}

export function readingMinutes(markdown: string) {
  const seconds =
    (countWords(markdown) / WORDS_PER_MINUTE) * 60 + interactiveSeconds(markdown);
  return Math.max(1, Math.ceil(seconds / 60));
}

export function videoSources(markdown: string) {
  const blocks = markdown.match(/<MediaContainer\b[\s\S]*?\/>/g) ?? [];
  return blocks.flatMap((block) => {
    if (!/\btype=["']video["']/.test(block)) return [];
    const src = block.match(/\bsrc=["']([^"']+)["']/);
    return src ? [src[1]] : [];
  });
}

/** Duration in seconds from an MP4 buffer, using the movie header. */
export function mp4DurationSeconds(data: Uint8Array) {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const duration = walk(view, 0, data.byteLength);
  return duration ?? 0;
}

function walk(view: DataView, start: number, end: number): number | null {
  let offset = start;
  while (offset + 8 <= end) {
    let size = view.getUint32(offset);
    const type = atomType(view, offset + 4);
    let header = 8;
    if (size === 1 && offset + 16 <= end) {
      size = Number(view.getBigUint64(offset + 8));
      header = 16;
    } else if (size === 0) {
      size = end - offset;
    }
    if (size < header || offset + size > end) break;
    const contentStart = offset + header;
    const contentEnd = offset + size;
    if (type === "moov") {
      return walk(view, contentStart, contentEnd);
    }
    if (type === "mvhd") {
      return parseMvhd(view, contentStart);
    }
    offset += size;
  }
  return null;
}

function parseMvhd(view: DataView, start: number) {
  const version = view.getUint8(start);
  if (version === 1) {
    const timescale = view.getUint32(start + 20);
    const duration = Number(view.getBigUint64(start + 24));
    return timescale > 0 ? duration / timescale : 0;
  }
  const timescale = view.getUint32(start + 12);
  const duration = view.getUint32(start + 16);
  return timescale > 0 ? duration / timescale : 0;
}

function videoBytes(src: string) {
  const match = Object.entries(videoFiles).find(([key]) => key.endsWith(src));
  if (!match) {
    throw new Error(`No bundled video for ${src}. Found: ${Object.keys(videoFiles).join(", ") || "none"}`);
  }
  const base64 = match[1].split(",")[1] ?? "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function atomType(view: DataView, offset: number) {
  return String.fromCharCode(
    view.getUint8(offset),
    view.getUint8(offset + 1),
    view.getUint8(offset + 2),
    view.getUint8(offset + 3),
  );
}

export function formatWatchTime(totalSeconds: number) {
  const seconds = Math.round(totalSeconds);
  if (seconds <= 0) return "";
  if (seconds < 60) return `${seconds} sec video`;
  const minutes = Math.max(1, Math.round(seconds / 60));
  return `${minutes} min video`;
}

export function formatTimeLabel(readingMins: number, videoSeconds: number) {
  const parts = [`${readingMins} min read`];
  const video = formatWatchTime(videoSeconds);
  if (video) parts.push(video);
  return parts.join(" · ");
}

export function timeRequired(readingMins: number, videoSeconds: number) {
  const total = readingMins * 60 + Math.round(videoSeconds);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return seconds > 0 ? `PT${minutes}M${seconds}S` : `PT${minutes}M`;
}

function isoVideoDuration(totalSeconds: number) {
  const seconds = Math.round(totalSeconds);
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  if (minutes <= 0) return `PT${remainder}S`;
  return remainder > 0 ? `PT${minutes}M${remainder}S` : `PT${minutes}M`;
}

const videoFiles = import.meta.glob("../../public/blog/*.mp4", {
  query: "?inline",
  import: "default",
  eager: true,
}) as Record<string, string>;

export function timingForPost(id: string, body?: string) {
  if (!body) {
    throw new Error(`Blog post ${id} has no body to measure`);
  }
  const minutes = readingMinutes(body);
  const clips = videoSources(body).flatMap((src) => {
    if (!src.startsWith("/") || src.includes("..")) return [];
    return [{ src, seconds: mp4DurationSeconds(videoBytes(src)) }];
  });
  const videoSeconds = clips.reduce((total, clip) => total + clip.seconds, 0);
  const clip = clips[0];
  return {
    timeLabel: formatTimeLabel(minutes, videoSeconds),
    timeRequired: timeRequired(minutes, videoSeconds),
    video: clip
      ? { src: clip.src, duration: isoVideoDuration(clip.seconds) }
      : null,
  };
}
