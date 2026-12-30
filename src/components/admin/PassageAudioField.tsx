"use client";

import { useRef, useState } from "react";

import { TrashIcon } from "@/components/icons/TrashIcon";
import { Button } from "@/components/ui/Button";
import {
  LESSON_AUDIO_ACCEPT,
  uploadLessonAudio,
} from "@/lib/storage/lesson-audios";
import { toast } from "@/lib/toast/store";

// Áudio OPCIONAL do texto base, para exercícios de escuta. Mesmo fluxo do
// QuestionImageField: a URL vem do upload, então vai num hidden input
// CONTROLADO + flush imediato.
export function PassageAudioField({
  courseId,
  initialUrl = "",
  onFlush,
}: {
  courseId: string;
  initialUrl?: string;
  onFlush?: () => void;
}) {
  const hiddenRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(initialUrl);
  const [pending, setPending] = useState(false);

  function applyUrl(next: string) {
    setUrl(next);
    // Write imperativo: o flush lê o FormData antes do re-render.
    if (hiddenRef.current) hiddenRef.current.value = next;
    onFlush?.();
  }

  async function handleFile(file: File | undefined) {
    if (!file || pending) return;
    setPending(true);
    try {
      const res = await uploadLessonAudio(courseId, file);
      if (res.ok) {
        applyUrl(res.url);
        toast.success({ title: "Áudio enviado" });
      } else {
        toast.danger({ title: res.title, description: res.description });
      }
    } finally {
      setPending(false);
      // Sem isto, escolher o mesmo arquivo depois de um erro não dispara change.
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={hiddenRef}
        type="hidden"
        name="audio_url"
        value={url}
        readOnly
      />
      <input
        ref={fileRef}
        type="file"
        accept={LESSON_AUDIO_ACCEPT}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {url && (
        <audio
          key={url}
          controls
          preload="metadata"
          src={url}
          className="w-full"
        />
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={pending}
          onClick={() => fileRef.current?.click()}
        >
          {url ? "Trocar áudio" : "Adicionar áudio"}
        </Button>
        {url ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-danger"
            onClick={() => applyUrl("")}
            disabled={pending}
          >
            <TrashIcon className="h-4 w-4" /> Remover
          </Button>
        ) : (
          <span className="text-xs text-fg-tertiary">
            Opcional. MP3, M4A ou WAV, até 25 MB.
          </span>
        )}
      </div>
    </div>
  );
}
