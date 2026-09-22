<template>
  <AppLayout>
    <div class="p-8">
      <div class="flex justify-between items-center mb-6">
        <div>
          <h1 class="text-2xl font-bold text-gray-800">Barangay Officials Profile Management</h1>
          <p class="text-sm text-gray-500">Region VIII Provincial Directory Overview</p>
        </div>
        <div class="flex gap-2">
          <button 
            v-if="selectedProvince" 
            @click="clearProvinceSelection" 
            class="bg-gray-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-gray-700 transition"
          >
            ← Back to Provinces List
          </button>
          <input type="file" ref="fileInput" class="hidden" @change="importExcel" accept=".xlsx,.xls" />
          <button @click="fileInput?.click()" class="bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700 transition flex items-center gap-2">
            <span>📥</span> Import DILG Excel
          </button>
        </div>
      </div>

      <!-- PROVINCES SUMMARY TABLE (Main View) -->
      <div v-if="!selectedProvince" class="bg-white rounded-xl shadow overflow-hidden">
        <table class="w-full text-left text-sm">
          <thead class="bg-gray-800 text-white">
            <tr>
              <th class="p-3">Province / City</th>
              <th class="p-3">Total Registered Officials</th>
              <th class="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in provinceSummaryList" :key="item.id" class="border-b hover:bg-gray-50 transition">
              <td class="p-3 font-bold text-gray-800">{{ item.province }}</td>
              <td class="p-3">
                <span class="bg-blue-100 text-blue-800 font-semibold px-2.5 py-0.5 rounded-full text-xs">
                  {{ item.total_officials.toLocaleString() }} Officials
                </span>
              </td>
              <td class="p-3 text-right">
                <button 
                  @click="selectProvince(item)" 
                  class="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-blue-700 transition"
                >
                  View Officials →
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- DETAILED OFFICIALS TABLE (When a Province is Selected) -->
      <div v-else class="bg-white rounded-xl shadow overflow-hidden">
        <div class="p-4 bg-gray-100 border-b flex justify-between items-center">
          <h2 class="text-lg font-bold text-gray-800">
            Showing Officials for: <span class="text-blue-600">{{ selectedProvince.province }}</span>
          </h2>
          <span class="text-sm font-semibold text-gray-600">Total: {{ pagination.total }} records</span>
        </div>

        <table class="w-full text-left text-sm">
          <thead class="bg-gray-800 text-white">
            <tr>
              <th class="p-3">Name</th>
              <th class="p-3">Position</th>
              <th class="p-3">Barangay</th>
              <th class="p-3">City/Municipality</th>
              <th class="p-3">Province</th>
              <th class="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in officials" :key="item.id" class="border-b hover:bg-gray-50">
              <td class="p-3 font-semibold">{{ item.first_name }} {{ item.middle_name }} {{ item.last_name }} {{ item.suffix }}</td>
              <td class="p-3">{{ item.position }}</td>
              <td class="p-3">{{ item.barangay }}</td>
              <td class="p-3">{{ item.city_municipality }}</td>
              <td class="p-3">{{ item.province?.name }}</td>
              <td class="p-3">
                <button @click="deleteOfficial(item.id)" class="text-red-600 hover:underline">Delete</button>
              </td>
            </tr>
            <tr v-if="officials.length === 0">
              <td colspan="6" class="p-4 text-center text-gray-500">No officials found for this province.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AppLayout from '../layouts/AppLayout.vue'
import { api } from '../stores/auth'
import Swal from 'sweetalert2'

const provinceSummaryList = ref<any[]>([])
const officials = ref<any[]>([])
const selectedProvince = ref<any | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const pagination = ref({ total: 0, current_page: 1 })

const fetchProvinceSummary = async () => {
  try {
    const res = await api.get('/barangay-officials/provinces')
    provinceSummaryList.value = res.data
  } catch (error) {
    console.error('Failed to fetch province summary:', error)
  }
}

const selectProvince = async (provinceObj: any) => {
  selectedProvince.value = provinceObj
  fetchOfficialsByProvince(provinceObj.id)
}

const clearProvinceSelection = () => {
  selectedProvince.value = null
  officials.value = []
  fetchProvinceSummary()
}

const fetchOfficialsByProvince = async (provinceId: number) => {
  try {
    const res = await api.get('/barangay-officials', {
      params: { province_id: provinceId }
    })
    officials.value = res.data.data || res.data
    pagination.value.total = res.data.total || officials.value.length
  } catch (error) {
    console.error('Failed to fetch officials:', error)
  }
}

const deleteOfficial = async (id: number) => {
  const result = await Swal.fire({
    title: 'Are you sure?',
    text: 'This action will permanently delete this official.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#4b5563',
    confirmButtonText: 'Yes, delete'
  })

  if (result.isConfirmed) {
    try {
      await api.delete(`/barangay-officials/${id}`)
      Swal.fire('Deleted!', 'Official has been deleted.', 'success')
      if (selectedProvince.value) {
        fetchOfficialsByProvince(selectedProvince.value.id)
      }
    } catch (error: any) {
      Swal.fire({
        icon: 'error',
        title: 'Delete Failed',
        text: error.response?.data?.message || 'Could not delete official.'
      })
    }
  }
}

const importExcel = async (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const formData = new FormData()
  formData.append('excel_file', file)

  Swal.fire({
    title: 'Importing Excel File...',
    text: 'Please wait while the data is being processed.',
    allowOutsideClick: false,
    allowEscapeKey: false,
    didOpen: () => {
      Swal.showLoading()
    }
  })

  try {
    const response = await api.post('/barangay-officials/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    Swal.fire({
      icon: 'success',
      title: 'Import Successful',
      text: response.data.message || 'Barangay officials imported successfully!'
    })

    if (selectedProvince.value) {
      fetchOfficialsByProvince(selectedProvince.value.id)
    } else {
      fetchProvinceSummary()
    }
  } catch (error: any) {
    console.error('Import error:', error)
    
    const errorMessage = error.response?.data?.message || 'An error occurred during import. Check backend logs.'

    Swal.fire({
      icon: 'error',
      title: 'Import Failed',
      text: errorMessage
    })
  } finally {
    if (fileInput.value) fileInput.value.value = ''
  }
}

onMounted(fetchProvinceSummary)
</script>