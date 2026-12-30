import { parseYoutubeUrl, youtubeEmbedUrl } from "@/lib/blocks/youtube";

// Player do YouTube. Link ausente ou inválido não renderiza nada: quem avisa
// sobre link errado é o editor do admin.
export function YoutubeEmbed({ url, title }: { url?: string; title?: string }) {
  const video = parseYoutubeUrl(url ?? "");
  if (!video) return null;
  return (
    <iframe
      src={youtubeEmbedUrl(video)}
      title={title || "Vídeo do YouTube"}
      loading="lazy"
      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      allowFullScreen
      // Sem o referrer, o YouTube recusa a reprodução (erro 153).
      referrerPolicy="strict-origin-when-cross-origin"
      className="aspect-video w-full rounded-md border border-border-primary"
    />
  );
}
