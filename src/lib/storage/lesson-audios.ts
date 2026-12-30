import { createClient } from "@/lib/supabase/browser";

// Upload para o bucket `lesson-audios`. Mesmo modelo de lesson-images.ts: vai
// direto do browser para o Storage, e os limites reais moram na RLS e no bucket.

const MAX_BYTES = 25 * 1024 * 1024; // espelha o file_size_limit do bucket

// Cada navegador informa um mime diferente para o mesmo formato (M4A chega como
// audio/x-m4a, WAV como audio/x-wav…). Normalizamos para o que o bucket aceita.
const FORMAT_BY_TYPE: Record<string, { ext: string; contentType: string }> = {
  "audio/mpeg": { ext: "mp3", contentType: "audio/mpeg" },
  "audio/mp3": { ext: "mp3", contentType: "audio/mpeg" },
  "audio/mp4": { ext: "m4a", contentType: "audio/mp4" },
  "audio/m4a": { ext: "m4a", contentType: "audio/mp4" },
  "audio/x-m4a": { ext: "m4a", contentType: "audio/mp4" },
  "audio/wav": { ext: "wav", contentType: "audio/wav" },
  "audio/x-wav": { ext: "wav", contentType: "audio/wav" },
  "audio/wave": { ext: "wav", contentType: "audio/wav" },
};

export const LESSON_AUDIO_ACCEPT = ".mp3,.m4a,.wav";

export type LessonAudioUpload =
  | { ok: true; url: string }
  | { ok: false; title: string; description: string };

export async function uploadLessonAudio(
  courseId: string,
  file: File,
): Promise<LessonAudioUpload> {
  const format = FORMAT_BY_TYPE[file.type];
  if (!format) {
    return {
      ok: false,
      title: "Formato não suportado",
      description: "Use MP3, M4A ou WAV.",
    };
  }
  if (file.size > MAX_BYTES) {
    return {
      ok: false,
      title: "Áudio muito grande",
      description: "O limite é 25 MB.",
    };
  }

  const supabase = createClient();
  // Path agrupado por curso + nome único: trocar o áudio de um bloco nunca
  // sobrescreve o de outro, e não precisa de cache-busting.
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `${courseId}/${unique}.${format.ext}`;

  // Para Blob/File, o storage-js envia o mime do próprio objeto e ignora
  // `contentType`; por isso o arquivo é reembalado com o mime normalizado.
  const body = new Blob([file], { type: format.contentType });
  const { error } = await supabase.storage
    .from("lesson-audios")
    .upload(path, body, { cacheControl: "3600", upsert: false });
  if (error) {
    return {
      ok: false,
      title: "Não consegui enviar o áudio",
      description: error.message,
    };
  }

  const { data } = supabase.storage.from("lesson-audios").getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}
