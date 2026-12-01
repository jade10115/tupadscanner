<template>
  <AppLayout>
    <div class="p-4 sm:p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto">
      <!-- Header & Quick Stats Bar -->
      <div class="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span class="text-xs font-bold uppercase tracking-widest text-blue-600">
            DOLE Region VIII &bull; Access Control
          </span>
          <h1 class="text-2xl font-extrabold text-slate-900 mt-0.5">System User Management</h1>
          <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
            Create and manage staff accounts for TUPAD verification and PPE inventory operations
          </p>
        </div>

        <!-- Role Counter Pills -->
        <div class="grid grid-cols-3 sm:flex items-center gap-2.5">
          <div class="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-center sm:text-left">
            <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Users</p>
            <p class="text-lg font-black text-slate-900">{{ users.length }}</p>
          </div>
          <div class="bg-indigo-50 border border-indigo-200 rounded-xl px-3.5 py-2 text-center sm:text-left">
            <p class="text-[10px] font-bold uppercase tracking-wider text-indigo-500">Admins</p>
            <p class="text-lg font-black text-indigo-900">{{ adminCount }}</p>
          </div>
          <div class="bg-blue-50 border border-blue-200 rounded-xl px-3.5 py-2 text-center sm:text-left">
            <p class="text-[10px] font-bold uppercase tracking-wider text-blue-500">Staff</p>
            <p class="text-lg font-black text-blue-900">{{ standardUserCount }}</p>
          </div>
        </div>
      </div>

      <!-- Main Responsive Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Create User Form Card -->
        <div class="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden lg:sticky lg:top-6">
          <div class="bg-gradient-to-r from-blue-900 to-indigo-900 px-6 py-4 text-white flex items-center gap-3">
            <div class="p-2 bg-white/15 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-blue-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
              </svg>
            </div>
            <div>
              <h2 class="text-base font-extrabold tracking-tight">Add New Account</h2>
              <p class="text-[11px] text-blue-200">Register a new system operator</p>
            </div>
          </div>

          <form @submit.prevent="createUser" class="p-6 space-y-4">
            <!-- Full Name -->
            <div>
              <label for="user-name" class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Full Name *
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                </div>
                <input
                  id="user-name"
                  v-model.trim="form.name"
                  type="text"
                  placeholder="e.g. Juan Dela Cruz"
                  :disabled="submitting"
                  required
                  class="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 transition focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15 focus:outline-none disabled:opacity-60"
                />
              </div>
            </div>

            <!-- Email Address -->
            <div>
              <label for="user-email" class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Email Address *
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                </div>
                <input
                  id="user-email"
                  v-model.trim="form.email"
                  type="email"
                  placeholder="staff@dole.gov.ph"
                  :disabled="submitting"
                  required
                  class="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 transition focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15 focus:outline-none disabled:opacity-60"
                />
              </div>
            </div>

            <!-- Password -->
            <div>
              <label for="user-password" class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Password *
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                  </svg>
                </div>
                <input
                  id="user-password"
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="Minimum 6 characters"
                  minlength="6"
                  :disabled="submitting"
                  required
                  class="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 transition focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  tabindex="-1"
                  @click="showPassword = !showPassword"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition cursor-pointer"
                >
                  <svg v-if="!showPassword" xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Role Selector -->
            <div>
              <label for="user-role" class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Access Role *
              </label>
              <select
                id="user-role"
                v-model="form.role"
                :disabled="submitting"
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 transition focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15 focus:outline-none disabled:opacity-60"
              >
                <option value="user">User (Scanner Access Only)</option>
                <option value="admin">Admin (Full System &amp; Inventory Access)</option>
              </select>
              <p class="text-[11px] text-slate-400 mt-1.5">
                {{
                  form.role === 'admin'
                    ? 'Can manage officials, beneficiaries, PPE inventory, and user accounts.'
                    : 'Can run LOB duplicate and barangay official eligibility scans.'
                }}
              </p>
            </div>

            <!-- Submit Button -->
            <button
              type="submit"
              :disabled="submitting"
              class="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-[0.99] text-white text-sm font-bold py-3 px-4 rounded-xl transition-all shadow-md shadow-blue-600/20 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              <svg v-if="submitting" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{{ submitting ? 'Creating Account...' : 'Create User Account' }}</span>
            </button>
          </form>
        </div>

        <!-- Users Directory Card -->
        <div class="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <!-- Search & Filter Toolbar -->
          <div class="p-4 sm:px-6 sm:py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 class="text-base font-extrabold text-slate-800">
                Registered Accounts ({{ filteredUsers.length }})
              </h2>
              <p class="text-xs text-slate-500">Active users authorized to sign in</p>
            </div>

            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <select
                v-model="roleFilter"
                class="border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admins Only</option>
                <option value="user">Users Only</option>
              </select>

              <div class="relative">
                <input
                  v-model.trim="searchQuery"
                  type="text"
                  placeholder="Search name or email..."
                  class="w-full sm:w-56 pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              </div>
            </div>
          </div>

          <!-- Loading Skeleton -->
          <div v-if="loading" class="p-8 text-center text-xs text-slate-500 space-y-2">
            <div class="inline-block w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p>Loading system users...</p>
          </div>

          <!-- Mobile Card List (< sm) -->
          <div v-else class="sm:hidden divide-y divide-slate-200">
            <div v-for="u in filteredUsers" :key="'mobile-' + u.id" class="p-4 flex items-center justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <div
                  :class="u.role === 'admin' ? 'bg-indigo-600 text-white' : 'bg-blue-100 text-blue-800'"
                  class="w-10 h-10 rounded-xl font-extrabold text-xs flex items-center justify-center shrink-0"
                >
                  {{ getInitials(u.name) }}
                </div>
                <div class="min-w-0">
                  <p class="font-bold text-sm text-slate-900 truncate">{{ u.name }}</p>
                  <p class="text-xs text-slate-500 truncate">{{ u.email }}</p>
                </div>
              </div>
              <span
                :class="
                  u.role === 'admin'
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200'
                "
                class="px-2.5 py-1 rounded-lg border text-[11px] font-extrabold uppercase tracking-wider shrink-0"
              >
                {{ u.role }}
              </span>
            </div>

            <div v-if="filteredUsers.length === 0" class="p-8 text-center text-xs text-slate-400">
              No user accounts match your search.
            </div>
          </div>

          <!-- Desktop & Tablet Table (>= sm) -->
          <div v-if="!loading" class="hidden sm:block overflow-x-auto max-h-[600px]">
            <table class="w-full text-left text-sm border-collapse">
              <thead class="bg-slate-800 text-white text-xs uppercase tracking-wider sticky top-0 z-10">
                <tr>
                  <th class="py-3.5 px-5 font-bold">User</th>
                  <th class="py-3.5 px-5 font-bold">Email Address</th>
                  <th class="py-3.5 px-5 text-right font-bold">Role</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                <tr v-for="u in filteredUsers" :key="u.id" class="hover:bg-slate-50/90 transition">
                  <td class="py-3.5 px-5">
                    <div class="flex items-center gap-3">
                      <div
                        :class="u.role === 'admin' ? 'bg-indigo-600 text-white' : 'bg-blue-100 text-blue-800'"
                        class="w-9 h-9 rounded-xl font-extrabold text-xs flex items-center justify-center shrink-0"
                      >
                        {{ getInitials(u.name) }}
                      </div>
                      <span class="font-bold text-slate-900">{{ u.name }}</span>
                    </div>
                  </td>
                  <td class="py-3.5 px-5 text-slate-600 text-xs sm:text-sm">{{ u.email }}</td>
                  <td class="py-3.5 px-5 text-right">
                    <span
                      :class="
                        u.role === 'admin'
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      "
                      class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-extrabold uppercase tracking-wider"
                    >
                      <span
                        :class="u.role === 'admin' ? 'bg-indigo-600' : 'bg-slate-500'"
                        class="w-1.5 h-1.5 rounded-full"
                      ></span>
                      {{ u.role }}
                    </span>
                  </td>
                </tr>
                <tr v-if="filteredUsers.length === 0">
                  <td colspan="3" class="py-10 text-center text-xs text-slate-400">
                    No user accounts found matching your filter.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Swal from 'sweetalert2'
import AppLayout from '../layouts/AppLayout.vue'
import { api } from '../stores/auth.ts'

interface User {
  id: number
  name: string
  email: string
  role: string
}

const users = ref<User[]>([])
const loading = ref(false)
const submitting = ref(false)
const showPassword = ref(false)
const searchQuery = ref('')
const roleFilter = ref<'all' | 'admin' | 'user'>('all')

const form = ref({
  name: '',
  email: '',
  password: '',
  role: 'user',
})

const adminCount = computed(() => users.value.filter((u) => u.role === 'admin').length)
const standardUserCount = computed(() => users.value.filter((u) => u.role !== 'admin').length)

const filteredUsers = computed(() => {
  return users.value.filter((u) => {
    if (roleFilter.value !== 'all' && u.role !== roleFilter.value) {
      return false
    }
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      const matchesName = u.name?.toLowerCase().includes(q)
      const matchesEmail = u.email?.toLowerCase().includes(q)
      if (!matchesName && !matchesEmail) return false
    }
    return true
  })
})

const getInitials = (name: string) => {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0] ?? ''
  const last = parts[parts.length - 1] ?? ''
  if (parts.length === 1) return first.slice(0, 2).toUpperCase()
  return (first.charAt(0) + last.charAt(0)).toUpperCase()
}

const fetchUsers = async () => {
  loading.value = true
  try {
    const res = await api.get('/users')
    users.value = Array.isArray(res.data) ? res.data : res.data?.data || []
  } catch (error: any) {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'error',
      title: error.response?.data?.message || 'Failed to load user accounts.',
      showConfirmButton: false,
      timer: 2500,
    })
  } finally {
    loading.value = false
  }
}

const createUser = async () => {
  if (submitting.value) return
  submitting.value = true

  try {
    await api.post('/users', form.value)
    const createdName = form.value.name
    form.value = { name: '', email: '', password: '', role: 'user' }
    showPassword.value = false
    await fetchUsers()

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: `Account created for ${createdName}!`,
      showConfirmButton: false,
      timer: 1800,
      timerProgressBar: true,
    })
  } catch (error: any) {
    const validationErrors = error.response?.data?.errors
    const firstValidationMsg = validationErrors
      ? (Object.values(validationErrors).flat()[0] as string)
      : null

    Swal.fire({
      icon: 'error',
      title: 'Could Not Create User',
      text: firstValidationMsg || error.response?.data?.message || 'Please check the form details and try again.',
      confirmButtonColor: '#2563eb',
    })
  } finally {
    submitting.value = false
  }
}

onMounted(fetchUsers)
</script>