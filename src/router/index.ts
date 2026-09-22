import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

import LoginView from '../layouts/LoginView.vue'
import ScannerView from '../views/ScannerView.vue'
import BarangayOfficialsView from '../views/BarangayOfficialsView.vue'
import TupadBeneficiariesView from '../views/TupadBeneficiariesView.vue'
import UserManagementView from '../views/UserManagementView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', name: 'login', component: LoginView },
    { path: '/', name: 'scanner', component: ScannerView, meta: { requiresAuth: true } },
    { path: '/officials', name: 'officials', component: BarangayOfficialsView, meta: { requiresAuth: true, adminOnly: true } },
    { path: '/beneficiaries', name: 'beneficiaries', component: TupadBeneficiariesView, meta: { requiresAuth: true, adminOnly: true } },
    { path: '/users', name: 'users', component: UserManagementView, meta: { requiresAuth: true, adminOnly: true } },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  // 1. Prevent infinite loop if already logged in and visiting /login
  if (to.path === '/login' && auth.isAuthenticated) {
    return '/'
  }

  // 2. Redirect unauthenticated users to /login
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return '/login'
  }

  // 3. Restrict admin routes
  if (to.meta.adminOnly && !auth.isAdmin) {
    return '/'
  }
})

export default router