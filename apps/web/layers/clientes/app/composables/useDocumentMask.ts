import { computed, ref, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type { DocumentType } from '@ecf/shared'
import {
  digitsOf,
  formatDocument,
  maxDocumentDigits,
  nextDocumentInput,
} from '../clientes/document-mask'

/**
 * The mask of the document field as a composable (S11): bind `display` to the input, call
 * `onInput` with what the user typed, and save `digits`. It follows the document type (ADR 0095).
 */
export function useDocumentMask(
  type: MaybeRefOrGetter<DocumentType>,
  initialDigits = '',
) {
  const typed = ref(digitsOf(initialDigits))

  // Read through the current type, so changing the type cuts or re-formats the same digits.
  const digits = computed(() =>
    typed.value.slice(0, maxDocumentDigits(toValue(type))),
  )
  const display = computed(() => formatDocument(toValue(type), digits.value))

  function onInput(raw: string): void {
    typed.value = nextDocumentInput(toValue(type), raw, display.value).digits
  }

  function reset(newDigits = ''): void {
    typed.value = digitsOf(newDigits)
  }

  return { digits, display, onInput, reset }
}
