-- =====================================================================
-- Bucket `lesson-audios`: áudios enviados pelo admin para exercícios de
-- escuta (bloco `passage`, que agrupa uma ou mais perguntas).
--
-- Separado do `tts-audio`, que é cache gerado pela função tts e só recebe
-- escrita via service_role. Mesmo modelo de `lesson-images`: só o ADMIN
-- escreve (material didático) e a leitura é pública, porque o <audio> do
-- navegador carrega a URL sem token.
--
-- Convenção de path: lesson-audios/<course_id>/<arquivo>.
--
-- O upload vai DIRETO do browser para o Storage, então os limites de tamanho
-- e mime moram no BUCKET: é a fronteira que o cliente não contorna. Só MP3,
-- M4A e WAV: OGG/WebM não tocam em iPhones mais antigos.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values (
    'lesson-audios',
    'lesson-audios',
    true,
    26214400, -- 25 MB
    array['audio/mpeg', 'audio/mp4', 'audio/wav']
  )
  on conflict (id) do update
    set
      public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- drop + create deixa a migration reaplicável sem duplicar policies.
drop policy if exists "lesson_audios_admin_insert" on storage.objects;
create policy "lesson_audios_admin_insert" on storage.objects
  for insert to authenticated
  with check ( bucket_id = 'lesson-audios' and private.is_admin() );

drop policy if exists "lesson_audios_admin_update" on storage.objects;
create policy "lesson_audios_admin_update" on storage.objects
  for update to authenticated
  using ( bucket_id = 'lesson-audios' and private.is_admin() )
  with check ( bucket_id = 'lesson-audios' and private.is_admin() );

drop policy if exists "lesson_audios_admin_delete" on storage.objects;
create policy "lesson_audios_admin_delete" on storage.objects
  for delete to authenticated
  using ( bucket_id = 'lesson-audios' and private.is_admin() );

-- Leitura pública: o aluno (e o <audio>, sem token) precisa ouvir o material.
drop policy if exists "lesson_audios_public_read" on storage.objects;
create policy "lesson_audios_public_read" on storage.objects
  for select to anon, authenticated
  using ( bucket_id = 'lesson-audios' );
