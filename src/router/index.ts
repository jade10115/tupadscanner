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

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { title: 'Sign In | DOLE VIII TUPAD' } },
    { path: '/ppe-public', name: 'ppe-public', component: PublicPpeInventory, meta: { title: 'Public PPE Stock Monitor | DOLE VIII' } },
    { path: '/encode-project', name: 'encode-project', component: PublicProjectEncoderView, meta: { title: 'Field Office Beneficiary Encoder | DOLE VIII' } },
    { path: '/', name: 'scanner', component: ScannerView, meta: { requiresAuth: true, title: 'Scanner & Analytics | DOLE VIII TUPAD' } },
    { path: '/projects', name: 'projects', component: ProjectsView, meta: { requiresAuth: true, title: 'Projects & LOB Encoding | DOLE VIII TUPAD' } },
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

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.path === '/login' && auth.isAuthenticated) {
    return '/'
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return '/login'
  }

  if (to.meta.adminOnly && !auth.isAdmin) {
    return '/'
  }
})

router.afterEach((to) => {
  document.title = (to.meta.title as string) || 'DOLE Region VIII - TUPAD System'
  setTabFavicon(doleLogo)
})

export default router