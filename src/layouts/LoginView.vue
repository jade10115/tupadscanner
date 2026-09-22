<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-900 p-4">
    <div class="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
      <div class="text-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">TUPAD System Login</h2>
        <p class="text-sm text-gray-500 mt-1">Please sign in to continue</p>
      </div>

      <div v-if="errorMessage" class="mb-4 p-3 bg-red-100 border border-red-200 text-red-600 rounded-lg text-sm">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
          <input 
            type="email" 
            v-model="email" 
            placeholder="admin@example.com" 
            required 
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-gray-800"
          />
        </div>

        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-1">Password</label>
          <input 
            type="password" 
            v-model="password" 
            placeholder="••••••••" 
            required 
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-gray-800"
          />
        </div>

        <button 
          type="submit" 
          class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition duration-200 shadow-md"
        >
          Sign In
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const email = ref('admin@example.com')
const password = ref('')
const errorMessage = ref('')

const authStore = useAuthStore()
const router = useRouter()

const handleLogin = async () => {
  errorMessage.value = ''
  try {
    await authStore.login({
      email: email.value,
      password: password.value,
    })
    
    // Redirect to root route
    router.push('/').then(() => {
      // Fallback reload if router route isn't caught
      if (window.location.pathname === '/login') {
        window.location.href = '/'
      }
    })
  } catch (err: any) {
    errorMessage.value = err.response?.data?.message || 'Login failed'
  }
}
</script>