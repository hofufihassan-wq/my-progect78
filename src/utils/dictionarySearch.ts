import type { DictionaryTerm, TechTrack } from '@/types'

export function normalizeArabic(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670]/g, '') // remove tashkeel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim()
    .toLowerCase()
}

export function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  if (m === 0) return n
  if (n === 0) return m
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j)
  for (let i = 1; i <= m; i++) {
    let prev = dp[0]
    dp[0] = i
    for (let j = 1; j <= n; j++) {
      const temp = dp[j]
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost)
      prev = temp
    }
  }
  return dp[n]
}

export interface SearchHit {
  term: DictionaryTerm
  score: number
  matchReason: string
}

/**
 * Ranked dictionary search supporting Arabic normalization, exact code symbols (===, v-model, =>),
 * partial queries, semantic aliases, and minor typo tolerance.
 */
export function searchDictionary(
  terms: DictionaryTerm[],
  rawQuery: string,
  category: TechTrack | 'all' = 'all'
): SearchHit[] {
  const filteredByCategory = category === 'all' ? terms : terms.filter((t) => t.category === category)
  const query = rawQuery.trim()
  if (!query) {
    return filteredByCategory.map((term) => ({
      term,
      score: 1,
      matchReason: 'عرض التصنيف'
    }))
  }

  const qLower = query.toLowerCase()
  const qNormAr = normalizeArabic(query)
  const isSymbolicQuery = /[^a-zA-Z0-9\u0600-\u06FF\s]/.test(query)

  const hits: SearchHit[] = []

  for (const term of filteredByCategory) {
    let score = 0
    let matchReason = ''

    const tLower = term.term.toLowerCase()
    const arTitleNorm = normalizeArabic(term.arabicTitle)
    const arSimpleNorm = normalizeArabic(term.simpleDefinition)
    const aliasesLower = term.aliases.map((a) => a.toLowerCase())
    const aliasesNormAr = term.aliases.map((a) => normalizeArabic(a))

    // 1. Exact term or symbol match (e.g., "===", "v-model", "filter")
    if (tLower === qLower || term.id.toLowerCase() === qLower) {
      score = 120
      matchReason = 'مطابقة دقيقة للمصطلح'
    } else if (aliasesLower.includes(qLower) || aliasesNormAr.includes(qNormAr)) {
      score = 105
      matchReason = 'مطابقة دقيقة للاسم البديل'
    } else if (arTitleNorm === qNormAr) {
      score = 102
      matchReason = 'مطابقة دقيقة للعنوان العربي'
    }
    // 2. Prefix match
    else if (tLower.startsWith(qLower) || tLower.replace(/[^a-z0-9-]/g, '').startsWith(qLower)) {
      score = 88
      matchReason = 'يبدأ بالمصطلح'
    } else if (arTitleNorm.startsWith(qNormAr)) {
      score = 84
      matchReason = 'يبدأ بالعنوان العربي'
    }
    // 3. Substring / symbol containment (keeps hyphens & operators intact!)
    else if (tLower.includes(qLower) || term.syntax.toLowerCase().includes(qLower)) {
      score = isSymbolicQuery ? 92 : 76
      matchReason = isSymbolicQuery ? 'مطابقة الرمز البرمجي' : 'مطابقة جزئية في المصطلح'
    } else if (aliasesLower.some((a) => a.includes(qLower)) || aliasesNormAr.some((a) => a.includes(qNormAr))) {
      score = 72
      matchReason = 'مطابقة في الكلمات المفتاحية'
    } else if (arTitleNorm.includes(qNormAr)) {
      score = 68
      matchReason = 'مطابقة في العنوان العربي'
    } else if (arSimpleNorm.includes(qNormAr) || normalizeArabic(term.technicalDefinition).includes(qNormAr)) {
      score = 48
      matchReason = 'ذُكر داخل الشرح'
    }
    // 4. Typo tolerance (Levenshtein distance <= 2 for queries of length >= 3)
    else if (qLower.length >= 3) {
      const distTerm = levenshtein(qLower, tLower.replace(/\(\)$/, ''))
      const bestAliasDist = Math.min(
        99,
        ...aliasesLower.map((a) => levenshtein(qLower, a)),
        ...aliasesNormAr.map((a) => levenshtein(qNormAr, a))
      )
      const minDist = Math.min(distTerm, bestAliasDist)
      if (minDist <= 2) {
        score = 42 - minDist * 8
        matchReason = 'تصحيح إملائي مقترح'
      }
    }

    // Boost core foundational term when semantic alias matches (e.g., "مصفوفة" -> Array first, then methods)
    if (score > 0 && aliasesNormAr.some((a) => a === qNormAr) && term.kind === 'بنية بيانات') {
      score += 12
    }

    if (score > 0) {
      hits.push({ term, score, matchReason })
    }
  }

  return hits.sort((a, b) => b.score - a.score || a.term.term.localeCompare(b.term.term))
}
