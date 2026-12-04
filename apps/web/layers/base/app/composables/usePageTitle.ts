import type { MaybeRefOrGetter } from 'vue'

/**
 * A title for the header that is only known at run time, such as the e-NCF of an emitted invoice (approved
 * design: "Facturas › E310000000001"). `definePageMeta({ title })` is fixed when the page is built, so the
 * page passes its title here and the layout shows it instead. Leaving the page clears it.
 */
export function usePageTitle(title: MaybeRefOrGetter<string | null>) {
  const pageTitle = usePageTitleState()
  watchEffect(() => {
    pageTitle.value = toValue(title)
  })
  onScopeDispose(() => {
    pageTitle.value = null
  })
}

/** The title the layout reads; null means "use `definePageMeta({ title })`". */
export function usePageTitleState() {
  return useState<string | null>('layout:page-title', () => null)
}
