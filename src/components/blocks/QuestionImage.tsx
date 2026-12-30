import { ZoomableImage } from "@/components/blocks/ZoomableImage";

// Imagem opcional que acompanha o enunciado de uma pergunta. Altura limitada
// para que a imagem não empurre as alternativas para fora da tela; quem precisa
// de detalhe abre em tela cheia. Alt ausente vira "" (imagem decorativa), como
// no ImageBlock.
export function QuestionImage({ url, alt }: { url?: string; alt?: string }) {
  if (!url) return null;
  return (
    <ZoomableImage
      src={url}
      alt={alt}
      className="w-fit max-w-full"
      imageClassName="h-auto max-h-80 w-auto max-w-full rounded-md border border-border-primary object-contain"
    />
  );
}
