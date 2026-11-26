import type { DictionaryTerm } from '@/types'
import { DICT_HTML_CSS } from './dictionary-html-css'
import { DICT_JS } from './dictionary-js'
import { DICT_VUE } from './dictionary-vue'

export const ALL_DICTIONARY_TERMS: DictionaryTerm[] = [
  ...DICT_HTML_CSS,
  ...DICT_JS,
  ...DICT_VUE
]

export function getTermById(id: string): DictionaryTerm | undefined {
  return ALL_DICTIONARY_TERMS.find((t) => t.id === id)
}
