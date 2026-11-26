import type { Lesson, TechTrack } from '@/types'
import { HTML_LESSONS } from './lessons-html'
import { CSS_LESSONS } from './lessons-css'
import { JS_LESSONS } from './lessons-js'
import { VUE_LESSONS } from './lessons-vue'

export interface TrackMeta {
  id: TechTrack
  title: string
  arabicName: string
  shortDesc: string
  colorHex: string
  badgeClass: string
}

export const TRACKS_META: TrackMeta[] = [
  {
    id: 'html',
    title: 'HTML5',
    arabicName: 'البنية الدلالية HTML',
    shortDesc: 'هيكل صفحات الويب، الوسوم الدلالية، النماذج، وإمكانية الوصول.',
    colorHex: '#62D9E8',
    badgeClass: 'badge-cyan'
  },
  {
    id: 'css',
    title: 'CSS3',
    arabicName: 'التصميم والتخطيط CSS',
    shortDesc: 'المحددات، نموذج الصندوق، Flexbox و Grid، التجاوب، والحركات.',
    colorHex: '#9A78FF',
    badgeClass: 'badge-purple'
  },
  {
    id: 'javascript',
    title: 'JavaScript',
    arabicName: 'البرمجة والمنطق JS',
    shortDesc: 'المتغيرات، الحلقات، المصفوفات، الدوال، DOM، التخزين، و Async/Fetch.',
    colorHex: '#EAC45C',
    badgeClass: 'badge-gold'
  },
  {
    id: 'vue',
    title: 'Vue 3',
    arabicName: 'واجهات Vue 3 الحديثة',
    shortDesc: 'Composition API، التفاعلية، المكونات، Props/Emits، وبناء التطبيقات.',
    colorHex: '#3DDC97',
    badgeClass: 'badge-success'
  }
]

export const ALL_LESSONS: Lesson[] = [
  ...HTML_LESSONS,
  ...CSS_LESSONS,
  ...JS_LESSONS,
  ...VUE_LESSONS
]

export function getLessonById(id: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id)
}

export function getLessonsByTrack(track: TechTrack): Lesson[] {
  return ALL_LESSONS.filter((l) => l.track === track).sort((a, b) => a.order - b.order)
}

export function getNextLesson(currentId: string): Lesson | undefined {
  const idx = ALL_LESSONS.findIndex((l) => l.id === currentId)
  if (idx === -1 || idx + 1 >= ALL_LESSONS.length) return undefined
  return ALL_LESSONS[idx + 1]
}
