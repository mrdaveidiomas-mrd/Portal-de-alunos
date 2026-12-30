"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils/cn";

// Quanto a imagem cresce, em relação ao tamanho que cabe na tela, ao aproximar.
const ZOOM_FACTOR = 2.5;

const barButtonCls =
  "inline-flex h-10 items-center justify-center rounded-md bg-bg-secondary px-3 text-sm font-medium text-fg-primary hover:bg-bg-tertiary";

// Área que a imagem de fato ocupa: com object-contain, o elemento preenche a tela
// e sobra espaço vazio em volta dela.
function visibleRect(image: HTMLImageElement) {
  const box = image.getBoundingClientRect();
  const ratio = image.naturalWidth / image.naturalHeight || box.width / box.height;
  const width = Math.min(box.width, box.height * ratio);
  const height = width / ratio;
  return {
    left: box.left + (box.width - width) / 2,
    top: box.top + (box.height - height) / 2,
    width,
    height,
  };
}

// Imagem com botão de tela cheia. Na tela cheia, um segundo toque aproxima: num
// celular em pé, uma imagem larga já ocupa toda a largura, então abrir em tela
// cheia sozinho não a deixaria maior.
export function ZoomableImage({
  src,
  alt = "",
  className,
  imageClassName,
}: {
  src: string;
  alt?: string;
  className?: string;
  imageClassName?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [open, setOpen] = useState(false);
  // Largura em px quando aproximada; null = ajustada à tela.
  const [zoomWidth, setZoomWidth] = useState<number | null>(null);
  // Ponto da imagem (0 a 1) que deve ficar no centro ao aproximar.
  const focusRef = useRef({ x: 0.5, y: 0.5 });

  // Só dá para rolar depois que a imagem já cresceu no DOM.
  useLayoutEffect(() => {
    const box = scrollRef.current;
    const image = imageRef.current;
    if (zoomWidth === null || !box || !image) return;
    const { x, y } = focusRef.current;
    box.scrollLeft =
      image.offsetLeft + image.offsetWidth * x - box.clientWidth / 2;
    box.scrollTop =
      image.offsetTop + image.offsetHeight * y - box.clientHeight / 2;
  }, [zoomWidth]);

  function openFullscreen() {
    setZoomWidth(null);
    setOpen(true);
    dialogRef.current?.showModal();
  }

  function toggleZoom(x = 0.5, y = 0.5) {
    const image = imageRef.current;
    if (!image) return;
    if (zoomWidth !== null) {
      setZoomWidth(null);
      return;
    }
    focusRef.current = { x, y };
    setZoomWidth(visibleRect(image).width * ZOOM_FACTOR);
  }

  function handleImageClick(e: React.MouseEvent<HTMLImageElement>) {
    const rect = visibleRect(e.currentTarget);
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    // Fora da parte visível é o fundo escuro: fecha.
    if (x < 0 || x > 1 || y < 0 || y > 1) dialogRef.current?.close();
    else toggleZoom(x, y);
  }

  return (
    <div className={cn("relative", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className={imageClassName} />
      {/* Cobre a imagem inteira: tocar em qualquer ponto dela abre. */}
      <button
        type="button"
        onClick={openFullscreen}
        aria-label="Ver imagem em tela cheia"
        title="Ver em tela cheia"
        className="absolute inset-0 cursor-zoom-in rounded-md"
      >
        <span className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-md border border-border-primary bg-bg-secondary text-fg-primary shadow-[var(--shadow-3)]">
          <ExpandIcon />
        </span>
      </button>

      {/* ESC fecha (nativo do <dialog>); `onClose` cobre todos os caminhos. */}
      <dialog
        ref={dialogRef}
        aria-label={alt || "Imagem em tela cheia"}
        onClose={() => {
          // O evento é assíncrono: se já reabriu, este aviso é da vez anterior.
          if (!dialogRef.current?.open) setOpen(false);
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-black/90 p-0"
      >
        {open && (
          <>
            <div
              ref={scrollRef}
              onClick={(e) => {
                if (e.target === e.currentTarget) dialogRef.current?.close();
              }}
              className="relative flex h-full w-full overflow-auto overscroll-contain"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imageRef}
                src={src}
                alt={alt}
                onClick={handleImageClick}
                style={zoomWidth !== null ? { width: zoomWidth } : undefined}
                className={cn(
                  // m-auto centraliza sem cortar as bordas quando há rolagem.
                  "m-auto",
                  zoomWidth !== null
                    ? "h-auto max-w-none shrink-0 cursor-zoom-out"
                    : "h-full w-full cursor-zoom-in object-contain",
                )}
              />
            </div>
            <div className="absolute right-3 top-3 flex gap-2">
              <button
                type="button"
                onClick={() => toggleZoom()}
                className={barButtonCls}
              >
                {zoomWidth !== null ? "Afastar" : "Aproximar"}
              </button>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className={barButtonCls}
              >
                Fechar
              </button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}

function ExpandIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  );
}
