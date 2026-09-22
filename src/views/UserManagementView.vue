<template>
  <AppLayout>
    <div class="p-8">
      <h1 class="text-2xl font-bold text-gray-800 mb-6">System User Management</h1>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Create User Form -->
        <div class="bg-white p-6 rounded-xl shadow h-fit">
          <h2 class="text-lg font-bold mb-4">Add New User</h2>
          <form @submit.prevent="createUser" class="space-y-3">
            <div>
              <label class="text-xs font-semibold">Name</label>
              <input v-model="form.name" type="text" class="w-full border rounded p-2" required />
            </div>
            <div>
              <label class="text-xs font-semibold">Email</label>
              <input v-model="form.email" type="email" class="w-full border rounded p-2" required />
            </div>
            <div>
              <label class="text-xs font-semibold">Password</label>
              <input v-model="form.password" type="password" class="w-full border rounded p-2" required />
            </div>
            <div>
              <label class="text-xs font-semibold">Role</label>
              <select v-model="form.role" class="w-full border rounded p-2">
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 transition">
              Create User
            </button>
          </form>
        </div>

        <!-- Users List Table -->
        <div class="md:col-span-2 bg-white rounded-xl shadow overflow-hidden">
          <table class="w-full text-left text-sm">
            <thead class="bg-gray-800 text-white">
              <tr>
                <th class="p-3">Name</th>
                <th class="p-3">Email</th>
                <th class="p-3">Role</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in users" :key="u.id" class="border-b hover:bg-gray-50">
                <td class="p-3 font-semibold">{{ u.name }}</td>
                <td class="p-3">{{ u.email }}</td>
                <td class="p-3 uppercase text-xs font-bold">{{ u.role }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AppLayout from '../layouts/AppLayout.vue'
import { api } from '../stores/auth.ts'

interface User {
  id: number
  name: string
  email: string
  role: string
}

const users = ref<User[]>([])
const form = ref({
  name: '',
  email: '',
  password: '',
  role: 'user'
})

const fetchUsers = async () => {
  try {
    const res = await api.get('/users')
    users.value = res.data
  } catch (error) {
    console.error('Failed to fetch users:', error)
  }
}

const createUser = async () => {
  try {
    await api.post('/users', form.value)
    form.value = { name: '', email: '', password: '', role: 'user' }
    fetchUsers()
  } catch (error) {
    console.error('Failed to create user:', error)
  }
}

onMounted(fetchUsers)
</script>