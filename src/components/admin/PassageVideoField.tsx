"use client";

import { useState } from "react";

import { YoutubeEmbed } from "@/components/blocks/YoutubeEmbed";
import { parseYoutubeUrl } from "@/lib/blocks/youtube";

const inputCls =
  "h-10 w-full rounded-md border border-border-primary bg-bg-primary px-3 text-sm text-fg-primary";

// Link OPCIONAL de vídeo do YouTube, com pré-visualização. É um input com
// `name`, então o `onChange` do <form> do BlockForm já dispara o autosave.
export function PassageVideoField({ initialUrl = "" }: { initialUrl?: string }) {
  const [url, setUrl] = useState(initialUrl);
  const invalid = url.trim().length > 0 && !parseYoutubeUrl(url);

  return (
    <div className="flex flex-col gap-2">
      <input
        name="video_url"
        inputMode="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Link do vídeo no YouTube (opcional)"
        aria-label="Link do vídeo no YouTube"
        aria-invalid={invalid}
        className={inputCls}
      />
      {invalid && (
        <p role="alert" className="text-xs text-danger">
          Não reconheci esse link, e o vídeo não vai aparecer para o aluno. Use o
          endereço do vídeo no YouTube.
        </p>
      )}
      <YoutubeEmbed url={url} />
    </div>
  );
}
