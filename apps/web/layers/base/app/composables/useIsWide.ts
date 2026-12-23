/**
 * Whether the screen is at least `md` wide (48rem), kept up to date when the window is resized or the
 * phone is turned. A view with a wide and a phone version creates only the one it shows: hiding the other
 * with CSS still makes the phone build it (ADR 0229).
 *
 * The server does not know the width, so it is false until the page is mounted. Use it for content that
 * only appears after that, such as loaded data; for the server's HTML keep the `md:` classes.
 */
export function useIsWide() {
  const isWide = ref(false)
  let media: MediaQueryList | undefined
  const update = () => {
    isWide.value = media?.matches ?? false
  }
  onMounted(() => {
    media = window.matchMedia('(min-width: 48rem)')
    media.addEventListener('change', update)
    update()
  })
  onBeforeUnmount(() => media?.removeEventListener('change', update))
  return readonly(isWide)
}
