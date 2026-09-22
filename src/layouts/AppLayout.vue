<template>
  <div class="flex h-screen bg-gray-100 font-sans">
    <!-- Sidebar -->
    <aside class="w-64 bg-slate-900 text-white flex flex-col">
      <div class="p-5 text-xl font-bold border-b border-slate-700">
        TUPAD Detector
      </div>
      <nav class="flex-1 p-4 space-y-2">
        <router-link to="/" class="block px-4 py-2.5 rounded hover:bg-slate-800" active-class="bg-blue-600 font-semibold">
          🔍 Scanner & Analytics
        </router-link>

        <template v-if="auth.isAdmin">
          <div class="pt-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Admin Management</div>
          <router-link to="/officials" class="block px-4 py-2.5 rounded hover:bg-slate-800" active-class="bg-blue-600 font-semibold">
            🏛️ Barangay Officials
          </router-link>
          <router-link to="/beneficiaries" class="block px-4 py-2.5 rounded hover:bg-slate-800" active-class="bg-blue-600 font-semibold">
            👥 TUPAD Beneficiaries
          </router-link>
          <router-link to="/users" class="block px-4 py-2.5 rounded hover:bg-slate-800" active-class="bg-blue-600 font-semibold">
            👤 User Accounts
          </router-link>
        </template>
      </nav>

      <div class="p-4 border-t border-slate-700 flex justify-between items-center">
        <div>
          <p class="text-sm font-medium">{{ auth.user?.name }}</p>
          <span class="text-xs bg-slate-700 px-2 py-0.5 rounded uppercase">{{ auth.user?.role }}</span>
        </div>
        <button @click="handleLogout" class="text-red-400 hover:text-red-300 text-sm font-bold">
          Logout
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 overflow-y-auto">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

const handleLogout = async () => {
  await auth.logout()
  router.push('/login')
}
</script>