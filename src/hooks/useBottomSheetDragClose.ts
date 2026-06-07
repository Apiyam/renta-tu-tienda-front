import { useCallback, useEffect, useRef } from 'react'

const CLOSE_THRESHOLD_PX = 96

export function useBottomSheetDragClose(onClose: () => void, enabled = true) {
  const drawerRef = useRef<HTMLElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const dragState = useRef({
    active: false,
    startY: 0,
    offsetY: 0,
  })

  const resetTransform = useCallback(() => {
    const drawer = drawerRef.current
    if (!drawer) return
    drawer.style.transition = 'transform 0.25s ease-out'
    drawer.style.transform = 'translateY(0)'
    const onEnd = () => {
      drawer.style.transition = ''
      drawer.removeEventListener('transitionend', onEnd)
    }
    drawer.addEventListener('transitionend', onEnd)
  }, [])

  useEffect(() => {
    if (!enabled) return
    const drawer = drawerRef.current
    if (!drawer) return

    drawer.style.transform = ''
    drawer.style.transition = ''
  }, [enabled])

  useEffect(() => {
    if (!enabled) return
    const drawer = drawerRef.current
    const scrollEl = scrollRef.current
    if (!drawer) return

    const canStartDrag = (target: EventTarget | null) => {
      if ((target as HTMLElement | null)?.closest?.('[data-drawer-handle]')) return true
      if (!scrollEl || scrollEl.scrollTop <= 0) return true
      return false
    }

    const onTouchStart = (event: TouchEvent) => {
      if (!canStartDrag(event.target)) return
      dragState.current = {
        active: true,
        startY: event.touches[0].clientY,
        offsetY: 0,
      }
    }

    const onTouchMove = (event: TouchEvent) => {
      if (!dragState.current.active) return

      const deltaY = event.touches[0].clientY - dragState.current.startY

      if (scrollEl && scrollEl.scrollTop > 0 && deltaY < 0) {
        dragState.current.active = false
        drawer.style.transform = ''
        drawer.style.transition = ''
        return
      }

      if (deltaY <= 0) {
        dragState.current.offsetY = 0
        drawer.style.transform = ''
        return
      }

      event.preventDefault()
      dragState.current.offsetY = deltaY
      drawer.style.transition = 'none'
      drawer.style.transform = `translateY(${deltaY}px)`
    }

    const finishDrag = () => {
      if (!dragState.current.active) return
      const { offsetY } = dragState.current
      dragState.current.active = false

      if (offsetY >= CLOSE_THRESHOLD_PX) {
        drawer.style.transition = 'transform 0.22s ease-in'
        drawer.style.transform = 'translateY(100%)'
        const onEnd = () => {
          drawer.removeEventListener('transitionend', onEnd)
          drawer.style.transform = ''
          drawer.style.transition = ''
          onClose()
        }
        drawer.addEventListener('transitionend', onEnd)
        return
      }

      resetTransform()
    }

    drawer.addEventListener('touchstart', onTouchStart, { passive: true })
    drawer.addEventListener('touchmove', onTouchMove, { passive: false })
    drawer.addEventListener('touchend', finishDrag)
    drawer.addEventListener('touchcancel', finishDrag)

    return () => {
      drawer.removeEventListener('touchstart', onTouchStart)
      drawer.removeEventListener('touchmove', onTouchMove)
      drawer.removeEventListener('touchend', finishDrag)
      drawer.removeEventListener('touchcancel', finishDrag)
    }
  }, [enabled, onClose, resetTransform])

  return { drawerRef, scrollRef }
}
