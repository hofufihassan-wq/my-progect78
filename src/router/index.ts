import { createRouter, createWebHashHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
      meta: { title: 'لوحة التحكم' }
    },
    {
      path: '/roadmap',
      name: 'roadmap',
      component: () => import('@/views/RoadmapView.vue'),
      meta: { title: 'خريطة التعلم' }
    },
    {
      path: '/lessons/:id?',
      name: 'lesson',
      component: () => import('@/views/LessonView.vue'),
      meta: { title: 'الدروس التفاعلية' }
    },
    {
      path: '/simulator',
      name: 'simulator',
      component: () => import('@/views/SimulatorView.vue'),
      meta: { title: 'المحاكي المتقدم' }
    },
    {
      path: '/explainer',
      name: 'explainer',
      component: () => import('@/views/ExplainerView.vue'),
      meta: { title: 'شرح الكود سطراً بسطر' }
    },
    {
      path: '/labs',
      name: 'labs',
      component: () => import('@/views/LabsView.vue'),
      meta: { title: 'مختبرات البرمجة' }
    },
    {
      path: '/dictionary',
      name: 'dictionary',
      component: () => import('@/views/DictionaryView.vue'),
      meta: { title: 'القاموس الذكي' }
    },
    {
      path: '/projects',
      name: 'projects',
      component: () => import('@/views/ProjectsView.vue'),
      meta: { title: 'المشاريع العملية' }
    },
    {
      path: '/thinking',
      name: 'thinking',
      component: () => import('@/views/ThinkingView.vue'),
      meta: { title: 'التفكير البرمجي' }
    },
    {
      path: '/debug',
      name: 'debug',
      component: () => import('@/views/DebugView.vue'),
      meta: { title: 'اكتشاف الأخطاء' }
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/views/SettingsView.vue'),
      meta: { title: 'الإعدادات' }
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ],
  scrollBehavior() {
    return { top: 0, behavior: 'smooth' }
  }
})
