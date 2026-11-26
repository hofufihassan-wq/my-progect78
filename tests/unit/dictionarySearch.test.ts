import { describe, expect, it } from 'vitest'
import { ALL_DICTIONARY_TERMS } from '@/data/dictionary'
import { searchDictionary, normalizeArabic } from '@/utils/dictionarySearch'

describe('Dictionary Search Engine', () => {
  it('normalizes Arabic alef, taa marbuta, and diacritics properly', () => {
    expect(normalizeArabic('أَدَاةٌ')).toBe('اداه')
    expect(normalizeArabic('إضافة')).toBe('اضافه')
  })

  it('finds Array and related terms when searching Arabic "مصفوفة"', () => {
    const hits = searchDictionary(ALL_DICTIONARY_TERMS, 'مصفوفة')
    expect(hits.length).toBeGreaterThan(3)
    expect(hits[0].term.id).toBe('js-array')
  })

  it('preserves symbols and finds strict equality when searching "==="', () => {
    const hits = searchDictionary(ALL_DICTIONARY_TERMS, '===')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits[0].term.id).toBe('js-strict-equality')
  })

  it('preserves hyphens and finds v-model cleanly when searching "v-model"', () => {
    const hits = searchDictionary(ALL_DICTIONARY_TERMS, 'v-model')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits[0].term.id).toBe('vue-v-model')
  })

  it('supports arrow operator "=>" lookup', () => {
    const hits = searchDictionary(ALL_DICTIONARY_TERMS, '=>')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits[0].term.id).toBe('js-arrow-function')
  })

  it('handles minor English typos via Levenshtein distance', () => {
    const hits = searchDictionary(ALL_DICTIONARY_TERMS, 'fliter')
    expect(hits.some((h) => h.term.id === 'js-filter')).toBe(true)
  })

  it('filters strictly by category when provided', () => {
    const hits = searchDictionary(ALL_DICTIONARY_TERMS, '', 'vue')
    expect(hits.length).toBeGreaterThan(10)
    expect(hits.every((h) => h.term.category === 'vue')).toBe(true)
  })
})
