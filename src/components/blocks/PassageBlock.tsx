import { QuestionImage } from "@/components/blocks/QuestionImage";
import { RichTextBlock } from "@/components/blocks/RichTextBlock";
import type { PassageData } from "@/lib/blocks/schemas";

// O editor grava "<p></p>" quando o admin não escreve nada.
function hasText(html: string): boolean {
  return html.replace(/<[^>]*>/g, "").trim().length > 0;
}

// Texto base: o enunciado comum a uma ou mais perguntas, em texto, áudio,
// imagem ou uma combinação deles. Quem o coloca na mesma página das perguntas
// é o PartStepper (ver lib/blocks/pages.ts).
export function PassageBlock({ data }: { data: PassageData }) {
  return (
    <div className="flex flex-col gap-3">
      {data.title && (
        <h4 className="font-medium text-fg-primary">{data.title}</h4>
      )}
      {data.audioUrl && (
        <audio
          key={data.audioUrl}
          controls
          preload="metadata"
          src={data.audioUrl}
          aria-label={data.title || "Áudio do exercício"}
          className="w-full"
        />
      )}
      <QuestionImage url={data.imageUrl} alt={data.imageAlt} />
      {hasText(data.text) && <RichTextBlock data={{ text: data.text }} />}
    </div>
  );
}
