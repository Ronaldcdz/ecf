import { fitScale } from '../facturas/invoice-preview'

/**
 * Scales a fixed-width block (the invoice sheets) down to the width of its container (T7, board 06).
 * Bind `viewer` (the container, as wide as the space available) and `content` (the block, at its natural
 * size) with `ref`; apply `scale` as a transform on `content` and `scaledHeight` as the height of a wrapper,
 * because a transform does not change the space the block takes in the layout.
 * Browser only: the refs are null while the modal is closed, so nothing is observed on the server.
 */
export function useFitToWidth() {
  const viewer = ref<HTMLElement | null>(null)
  const content = ref<HTMLElement | null>(null)
  const viewerWidth = ref(0)
  const contentHeight = ref(0)

  watch(
    [viewer, content],
    ([viewerEl, contentEl], _old, onCleanup) => {
      if (!viewerEl || !contentEl) return
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.target === viewerEl)
            viewerWidth.value = entry.contentRect.width
          else contentHeight.value = entry.contentRect.height
        }
      })
      observer.observe(viewerEl)
      observer.observe(contentEl)
      onCleanup(() => observer.disconnect())
    },
    { flush: 'post' },
  )

  const scale = computed(() => fitScale(viewerWidth.value))
  // Undefined at full size: the block simply takes its own height.
  const scaledHeight = computed(() =>
    scale.value === 1 || contentHeight.value === 0
      ? undefined
      : `${contentHeight.value * scale.value}px`,
  )

  return { viewer, content, scale, scaledHeight }
}
