import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { SfButton, SfIconClose } from '@storefront-ui/react'

const MIN_SCALE = 1
const MAX_SCALE = 4

interface ProductImageLightboxProps {
  images: string[]
  initialIndex: number
  alt: string
  open: boolean
  onClose: () => void
}

export function ProductImageLightbox({
  images,
  initialIndex,
  alt,
  open,
  onClose,
}: ProductImageLightboxProps) {
  const [index, setIndex] = useState(initialIndex)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const dragRef = useRef<{ startX: number; startY: number; ox: number; oy: number } | null>(null)
  const pinchRef = useRef<{ dist: number; scale: number } | null>(null)

  const safeIndex = Math.min(index, Math.max(images.length - 1, 0))
  const currentSrc = images[safeIndex]
  const hasMultiple = images.length > 1

  const resetTransform = useCallback(() => {
    setScale(1)
    setOffset({ x: 0, y: 0 })
  }, [])

  useEffect(() => {
    if (!open) return
    setIndex(initialIndex)
    resetTransform()
  }, [open, initialIndex, resetTransform])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && hasMultiple && scale <= 1) {
        setIndex((i) => (i <= 0 ? images.length - 1 : i - 1))
        resetTransform()
      }
      if (e.key === 'ArrowRight' && hasMultiple && scale <= 1) {
        setIndex((i) => (i >= images.length - 1 ? 0 : i + 1))
        resetTransform()
      }
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, hasMultiple, images.length, scale, resetTransform])

  const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s))

  const zoomBy = (delta: number) => {
    setScale((s) => {
      const next = clampScale(s + delta)
      if (next <= 1) setOffset({ x: 0, y: 0 })
      return next
    })
  }

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY < 0 ? 0.25 : -0.25
    zoomBy(delta)
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (scale <= 1) return
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      ox: offset.x,
      oy: offset.y,
    }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current || scale <= 1) return
    setOffset({
      x: dragRef.current.ox + (e.clientX - dragRef.current.startX),
      y: dragRef.current.oy + (e.clientY - dragRef.current.startY),
    })
  }

  const onPointerUp = () => {
    dragRef.current = null
  }

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      pinchRef.current = { dist: Math.hypot(dx, dy), scale }
    }
  }

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchRef.current) {
      e.preventDefault()
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      const dist = Math.hypot(dx, dy)
      const ratio = dist / pinchRef.current.dist
      const next = clampScale(pinchRef.current.scale * ratio)
      setScale(next)
      if (next <= 1) setOffset({ x: 0, y: 0 })
    }
  }

  const onTouchEnd = () => {
    pinchRef.current = null
  }

  const goPrev = () => {
    setIndex((i) => (i <= 0 ? images.length - 1 : i - 1))
    resetTransform()
  }

  const goNext = () => {
    setIndex((i) => (i >= images.length - 1 ? 0 : i + 1))
    resetTransform()
  }

  if (!open || !currentSrc) return null

  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col bg-neutral-950/95">
      <div className="flex items-center justify-between px-3 py-3 safe-top">
        <span className="text-sm text-white/80">
          {hasMultiple ? `${safeIndex + 1} / ${images.length}` : 'Vista ampliada'}
        </span>
        <SfButton
          variant="tertiary"
          square
          className="!text-white hover:!bg-white/10"
          aria-label="Cerrar"
          onClick={onClose}
        >
          <SfIconClose />
        </SfButton>
      </div>

      <div
        className="flex-1 relative flex items-center justify-center overflow-hidden touch-none"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        {hasMultiple && scale <= 1 ? (
          <>
            <button
              type="button"
              className="absolute left-2 z-10 w-10 h-10 rounded-full bg-white/15 text-white text-xl"
              aria-label="Imagen anterior"
              onClick={goPrev}
            >
              ‹
            </button>
            <button
              type="button"
              className="absolute right-2 z-10 w-10 h-10 rounded-full bg-white/15 text-white text-xl"
              aria-label="Imagen siguiente"
              onClick={goNext}
            >
              ›
            </button>
          </>
        ) : null}

        <div
          className="max-w-full max-h-[70dvh] cursor-grab active:cursor-grabbing"
          onWheel={onWheel}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onDoubleClick={() => {
            if (scale > 1) resetTransform()
            else setScale(2)
          }}
        >
          <img
            src={currentSrc}
            alt={`${alt} - imagen ${safeIndex + 1}`}
            className="max-w-[min(100vw,32rem)] max-h-[70dvh] w-auto h-auto object-contain select-none"
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
              transition: dragRef.current || pinchRef.current ? 'none' : 'transform 0.15s ease-out',
            }}
            draggable={false}
          />
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          className="w-11 h-11 rounded-full bg-white/15 text-white text-xl font-medium"
          aria-label="Alejar"
          onClick={() => zoomBy(-0.5)}
        >
          −
        </button>
        <button
          type="button"
          className="min-w-[4.5rem] h-11 rounded-full bg-white/15 text-white text-sm font-medium px-3"
          onClick={resetTransform}
        >
          {Math.round(scale * 100)}%
        </button>
        <button
          type="button"
          className="w-11 h-11 rounded-full bg-white/15 text-white text-xl font-medium"
          aria-label="Acercar"
          onClick={() => zoomBy(0.5)}
        >
          +
        </button>
      </div>

      <p className="text-center text-xs text-white/50 pb-3 px-4">
        Pellizca o usa +/− para zoom · Arrastra para mover · Doble clic para alternar
      </p>
    </div>,
    document.body,
  )
}
