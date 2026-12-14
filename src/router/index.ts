import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { doleLogo } from '../utils/logos'

import LoginView from '../layouts/LoginView.vue'
import ScannerView from '../views/ScannerView.vue'
import BarangayOfficialsView from '../views/BarangayOfficialsView.vue'
import TupadBeneficiariesView from '../views/TupadBeneficiariesView.vue'
import UserManagementView from '../views/UserManagementView.vue'
import Inventory from '../views/Inventory.vue'
import PublicPpeInventory from '../views/PublicPpeInventory.vue'
import ProjectsView from '../views/ProjectsView.vue'
import PublicProjectEncoderView from '../views/PublicProjectEncoderView.vue'
import CalendarView from '../views/CalendarView.vue'
import LandingView from '../views/LandingView.vue'
import LandingAdminView from '../views/LandingAdminView.vue'
import CsmFormView from '../views/CsmFormView.vue'
import CsmResultsView from '../views/CsmResultsView.vue'
import CsmPublicView from '../views/CsmPublicView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'landing-root', component: LandingView, meta: { title: 'DOLE Region VIII - Eastern Visayas | Programs, Jobs & Services' } },
    { path: '/home', name: 'landing', component: LandingView, meta: { title: 'DOLE Region VIII - Eastern Visayas | Programs, Jobs & Services' } },
    { path: '/landing', redirect: '/home' },
    { path: '/csm-public', name: 'csm-public', component: CsmPublicView, meta: { title: 'Client Satisfaction Results | DOLE Region VIII' } },
    { path: '/csm', name: 'csm-form', component: CsmFormView, meta: { title: 'Client Satisfaction Measurement | DOLE Region VIII' } },
    { path: '/login', name: 'login', component: LoginView, meta: { title: 'Sign In | DOLE VIII TUPAD' } },
    { path: '/ppe-public', name: 'ppe-public', component: PublicPpeInventory, meta: { title: 'Public PPE Stock Monitor | DOLE VIII' } },
    { path: '/encode-project', name: 'encode-project', component: PublicProjectEncoderView, meta: { title: 'Field Office Beneficiary Encoder | DOLE VIII' } },
    { path: '/scanner', name: 'scanner', component: ScannerView, meta: { requiresAuth: true, title: 'Scanner & Analytics | DOLE VIII TUPAD' } },
    { path: '/projects', name: 'projects', component: ProjectsView, meta: { requiresAuth: true, title: 'Projects & LOB Encoding | DOLE VIII TUPAD' } },
    { path: '/csm-results', name: 'csm-results', component: CsmResultsView, meta: { requiresAuth: true, title: 'Client Satisfaction Results | DOLE VIII TUPAD' } },
    { path: '/calendar', name: 'calendar', component: CalendarView, meta: { requiresAuth: true, title: 'Calendar of Activities | DOLE VIII TUPAD' } },
    { path: '/admin/landing', name: 'landing-admin', component: LandingAdminView, meta: { requiresAuth: true, adminOnly: true, title: 'Landing Page Editor | DOLE VIII TUPAD' } },
    { path: '/officials', name: 'officials', component: BarangayOfficialsView, meta: { requiresAuth: true, adminOnly: true, title: 'Barangay Officials | DOLE VIII TUPAD' } },
    { path: '/beneficiaries', name: 'beneficiaries', component: TupadBeneficiariesView, meta: { requiresAuth: true, adminOnly: true, title: 'TUPAD Beneficiaries | DOLE VIII TUPAD' } },
    { path: '/users', name: 'users', component: UserManagementView, meta: { requiresAuth: true, adminOnly: true, title: 'User Management | DOLE VIII TUPAD' } },
    { path: '/inventory', name: 'inventory', component: Inventory, meta: { requiresAuth: true, adminOnly: true, title: 'PPE Inventory | DOLE VIII TUPAD' } },
  ],
})

const setTabFavicon = (iconUrl: string) => {
  if (!iconUrl) return
  let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  link.href = iconUrl
}

setTabFavicon(doleLogo)

router.beforeEach((to, from) => {
  const auth = useAuthStore()

  if (to.path === '/login' && auth.isAuthenticated) {
    return '/scanner'
  }

  // right after signing in, go to the system instead of the public landing page
  if (to.path === '/' && from.path === '/login' && auth.isAuthenticated) {
    return '/scanner'
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return '/login'
  }

  if (to.meta.adminOnly && !auth.isAdmin) {
    return '/scanner'
  }
})

router.afterEach((to) => {
  document.title = (to.meta.title as string) || 'DOLE Region VIII - TUPAD System'
  setTabFavicon(doleLogo)
})

export default router