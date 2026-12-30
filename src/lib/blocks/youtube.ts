// Interpreta o link do YouTube colado pelo admin. Guardamos o link como foi
// digitado, mas ele nunca vai direto para o <iframe>: só o id validado entra na
// URL de incorporação.

const HOSTS = new Set([
  "youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
]);

export interface YoutubeVideo {
  id: string;
  // Segundo inicial, quando o link traz "t=" (ex.: 90, 90s, 1m30s).
  start: number;
}

function parseStart(value: string | null): number {
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(value ?? "");
  if (!m) return 0;
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

export function parseYoutubeUrl(raw: string): YoutubeVideo | null {
  const text = raw.trim();
  if (!text) return null;

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "");
  const [first = "", second = ""] = url.pathname.split("/").filter(Boolean);
  let id = "";
  if (host === "youtu.be") id = first;
  else if (HOSTS.has(host)) {
    id = ["shorts", "embed", "live"].includes(first)
      ? second
      : (url.searchParams.get("v") ?? "");
  }
  if (!/^[\w-]{11}$/.test(id)) return null;

  const start = url.searchParams.get("t") ?? url.searchParams.get("start");
  return { id, start: parseStart(start) };
}

// youtube-nocookie: não grava cookies de rastreio antes de o aluno dar play.
export function youtubeEmbedUrl({ id, start }: YoutubeVideo): string {
  const query = start > 0 ? `?rel=0&start=${start}` : "?rel=0";
  return `https://www.youtube-nocookie.com/embed/${id}${query}`;
}
