<template>
  <AppLayout>
    <div class="p-8 space-y-8">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold text-gray-800">TUPAD Beneficiaries Management & Security Scanner</h1>
        <button @click="openModal()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold transition">
          + Add Beneficiary
        </button>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div class="bg-blue-900 text-white p-5 rounded-xl shadow">
          <p class="text-xs font-bold uppercase tracking-wider opacity-80">Total Processed</p>
          <p class="text-3xl font-extrabold mt-2">{{ scanStats.totalProcessed }}</p>
        </div>
        <div class="bg-pink-700 text-white p-5 rounded-xl shadow">
          <p class="text-xs font-bold uppercase tracking-wider opacity-80">Female Availments</p>
          <p class="text-3xl font-extrabold mt-2">{{ scanStats.femaleCount }}</p>
        </div>
        <div class="bg-amber-600 text-white p-5 rounded-xl shadow">
          <p class="text-xs font-bold uppercase tracking-wider opacity-80">Senior Citizens (>= 60)</p>
          <p class="text-3xl font-extrabold mt-2">{{ scanStats.seniorCount }}</p>
        </div>
        <div class="bg-red-800 text-white p-5 rounded-xl shadow">
          <p class="text-xs font-bold uppercase tracking-wider opacity-80">Barangay Officials</p>
          <p class="text-3xl font-extrabold mt-2">{{ scanStats.officialCount }}</p>
        </div>
        <div class="bg-emerald-700 text-white p-5 rounded-xl shadow">
          <p class="text-xs font-bold uppercase tracking-wider opacity-80">Valid Staged Records</p>
          <p class="text-3xl font-extrabold mt-2">{{ validRows.length }}</p>
        </div>
      </div>

      <!-- LOB Scanner Controls -->
      <div class="bg-white p-6 rounded-xl shadow space-y-4 border">
        <h2 class="text-lg font-bold text-gray-800 border-b pb-2">Scan LOB File for Duplicates & Barangay Official Ineligibility</h2>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">Batch Start Date *</label>
            <input v-model="scanForm.start_date" type="date" class="w-full border rounded-lg p-2.5 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">Province Filter (Optional)</label>
            <input v-model="scanForm.province" type="text" placeholder="e.g. Leyte" class="w-full border rounded-lg p-2.5 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">Upload LOB Excel File *</label>
            <input type="file" @change="handleFileUpload" accept=".xlsx,.xls" class="w-full border rounded-lg p-2 text-sm" />
          </div>
          <div class="flex gap-2">
            <button @click="runDuplicateScan" :disabled="scanning" class="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2.5 rounded-lg font-bold transition disabled:opacity-50">
              {{ scanning ? 'Scanning...' : 'Run Integrated Scan' }}
            </button>
            <button @click="uploadToDatabase" :disabled="uploading || validRows.length === 0 || duplicates.length > 0" class="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-lg font-bold transition disabled:opacity-50 disabled:cursor-not-allowed">
              {{ uploading ? 'Uploading...' : 'Upload Valid Records' }}
            </button>
          </div>
        </div>

        <!-- Warning Alert Banners -->
        <div v-if="duplicates.length > 0" class="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded text-sm space-y-1">
          <p class="font-bold">Blocked from Uploading:</p>
          <p>{{ duplicates.length }} ineligible records detected (1-Year duplicates or Barangay Officials). Resolve before uploading.</p>
        </div>
        <div v-if="duplicates.length === 0 && (seniors.length > 0 || minors.length > 0)" class="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-4 rounded text-sm">
          <strong>Warning:</strong> Found {{ seniors.length }} Senior Citizens and {{ minors.length }} Minors in the batch. Verification recommended.
        </div>
      </div>

      <!-- Logs Section for Ineligible Records & Warnings -->
      <div v-if="hasScanResults" class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Ineligible Records Table -->
        <div class="bg-white rounded-xl shadow overflow-hidden border border-red-200">
          <div class="bg-red-600 text-white p-3 font-bold text-sm flex justify-between">
            <span>Blocked / Ineligible Records</span>
            <span>[{{ duplicates.length }}]</span>
          </div>
          <div class="max-h-64 overflow-y-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-gray-100 sticky top-0">
                <tr>
                  <th class="p-2">Row</th>
                  <th class="p-2">Name</th>
                  <th class="p-2">Reason / Flag</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(d, i) in duplicates" :key="i" class="border-b hover:bg-red-50">
                  <td class="p-2 font-bold">{{ d.row_number }}</td>
                  <td class="p-2 font-semibold">{{ d.first_name }} {{ d.middle_name }} {{ d.last_name }} {{ d.suffix }}</td>
                  <td class="p-2 text-red-600 font-medium">{{ d.reason }}</td>
                </tr>
                <tr v-if="duplicates.length === 0">
                  <td colspan="3" class="p-4 text-center text-gray-500">No blocked records detected.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Seniors & Minors Warnings Table -->
        <div class="bg-white rounded-xl shadow overflow-hidden border border-amber-200">
          <div class="bg-amber-600 text-white p-3 font-bold text-sm flex justify-between">
            <span>Age Warnings (Seniors & Minors)</span>
            <span>[{{ seniors.length + minors.length }}]</span>
          </div>
          <div class="max-h-64 overflow-y-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-gray-100 sticky top-0">
                <tr>
                  <th class="p-2">Row</th>
                  <th class="p-2">Name</th>
                  <th class="p-2">Age</th>
                  <th class="p-2">Warning Type</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(s, i) in seniors" :key="'s-' + i" class="border-b hover:bg-amber-50">
                  <td class="p-2 font-bold">{{ s.row_number }}</td>
                  <td class="p-2 font-semibold">{{ s.first_name }} {{ s.middle_name }} {{ s.last_name }} {{ s.suffix }}</td>
                  <td class="p-2">{{ s.age }}</td>
                  <td class="p-2 text-amber-700 font-semibold">Senior Citizen (>=60)</td>
                </tr>
                <tr v-for="(m, i) in minors" :key="'m-' + i" class="border-b hover:bg-amber-50">
                  <td class="p-2 font-bold">{{ m.row_number }}</td>
                  <td class="p-2 font-semibold">{{ m.first_name }} {{ m.middle_name }} {{ m.last_name }} {{ m.suffix }}</td>
                  <td class="p-2">{{ m.age }}</td>
                  <td class="p-2 text-red-600 font-semibold">Minor (&lt;18)</td>
                </tr>
                <tr v-if="seniors.length === 0 && minors.length === 0">
                  <td colspan="4" class="p-4 text-center text-gray-500">No age warnings detected.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Main Database Beneficiaries Table -->
      <div class="bg-white rounded-xl shadow border overflow-hidden">
        <div class="p-4 bg-gray-50 border-b flex justify-between items-center">
          <h2 class="font-bold text-gray-700">TUPAD Master Database Records</h2>
          <input v-model="search" @input="fetchBeneficiaries(1)" type="text" placeholder="Search by name..." class="border rounded-lg px-3 py-1.5 text-sm w-64" />
        </div>
        <table class="w-full text-left text-sm">
          <thead class="bg-gray-800 text-white">
            <tr>
              <th class="p-3">Name</th>
              <th class="p-3">Birthdate</th>
              <th class="p-3">Sex</th>
              <th class="p-3">Age</th>
              <th class="p-3">Start Date</th>
              <th class="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in beneficiaries.data" :key="item.id" class="border-b hover:bg-gray-50">
              <td class="p-3 font-semibold">{{ item.first_name }} {{ item.middle_name }} {{ item.last_name }} {{ item.suffix }}</td>
              <td class="p-3">{{ item.birthdate || 'N/A' }}</td>
              <td class="p-3">{{ item.sex }}</td>
              <td class="p-3">{{ item.age }}</td>
              <td class="p-3">{{ item.start_date }}</td>
              <td class="p-3 text-right space-x-2">
                <button @click="editItem(item)" class="text-blue-600 font-semibold hover:underline">Edit</button>
                <button @click="deleteItem(item.id)" class="text-red-600 font-semibold hover:underline">Delete</button>
              </td>
            </tr>
            <tr v-if="!beneficiaries.data || beneficiaries.data.length === 0">
              <td colspan="6" class="p-6 text-center text-gray-500">No records found.</td>
            </tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div class="p-4 bg-gray-50 border-t flex justify-between items-center text-xs text-gray-600" v-if="beneficiaries.total > 0">
          <span>Showing {{ beneficiaries.from }} to {{ beneficiaries.to }} of {{ beneficiaries.total }} records</span>
          <div class="space-x-1">
            <button @click="changePage(beneficiaries.current_page - 1)" :disabled="!beneficiaries.prev_page_url" class="px-3 py-1 border rounded disabled:opacity-50">Prev</button>
            <button @click="changePage(beneficiaries.current_page + 1)" :disabled="!beneficiaries.next_page_url" class="px-3 py-1 border rounded disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Create / Edit Modal -->
    <div v-if="showModal" class="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 space-y-4">
        <h2 class="text-lg font-bold text-gray-800 border-b pb-2">
          {{ isEditing ? 'Edit Beneficiary Record' : 'Add New Beneficiary' }}
        </h2>
        <form @submit.prevent="saveBeneficiary" class="space-y-3 text-xs font-semibold">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label>First Name *</label>
              <input v-model="form.first_name" type="text" class="w-full border rounded p-2 mt-1" required />
            </div>
            <div>
              <label>Middle Name</label>
              <input v-model="form.middle_name" type="text" class="w-full border rounded p-2 mt-1" />
            </div>
            <div>
              <label>Last Name *</label>
              <input v-model="form.last_name" type="text" class="w-full border rounded p-2 mt-1" required />
            </div>
            <div>
              <label>Extension / Suffix</label>
              <input v-model="form.suffix" type="text" class="w-full border rounded p-2 mt-1" placeholder="Jr., Sr., III" />
            </div>
            <div>
              <label>Birthdate</label>
              <input v-model="form.birthdate" type="date" class="w-full border rounded p-2 mt-1" />
            </div>
            <div>
              <label>Sex *</label>
              <select v-model="form.sex" class="w-full border rounded p-2 mt-1">
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </div>
            <div>
              <label>Age *</label>
              <input v-model.number="form.age" type="number" class="w-full border rounded p-2 mt-1" min="0" required />
            </div>
            <div>
              <label>Start Date *</label>
              <input v-model="form.start_date" type="date" class="w-full border rounded p-2 mt-1" required />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-4 border-t">
            <button type="button" @click="closeModal" class="px-4 py-2 border rounded text-gray-600 font-bold">Cancel</button>
            <button type="submit" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold">
              {{ isEditing ? 'Update' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import AppLayout from '../layouts/AppLayout.vue'
import { api } from '../stores/auth.ts'

interface Beneficiary {
  id?: number
  first_name: string
  middle_name?: string
  last_name: string
  suffix?: string
  birthdate?: string
  sex: 'M' | 'F'
  age: number
  start_date: string
}

const beneficiaries = ref<any>({ data: [], total: 0 })
const search = ref('')
const selectedFile = ref<File | null>(null)
const scanning = ref(false)
const uploading = ref(false)
const hasScanResults = ref(false)

const scanForm = reactive({
  start_date: new Date().toISOString().substring(0, 10),
  province: ''
})

const scanStats = reactive({
  totalProcessed: 0,
  femaleCount: 0,
  seniorCount: 0,
  officialCount: 0
})

const duplicates = ref<any[]>([])
const seniors = ref<any[]>([])
const minors = ref<any[]>([])
const validRows = ref<any[]>([])

const showModal = ref(false)
const isEditing = ref(false)
const currentId = ref<number | null>(null)

const defaultForm = (): Beneficiary => ({
  first_name: '',
  middle_name: '',
  last_name: '',
  suffix: '',
  birthdate: '',
  sex: 'M',
  age: 18,
  start_date: new Date().toISOString().substring(0, 10)
})

const form = reactive<Beneficiary>(defaultForm())

const fetchBeneficiaries = async (page = 1) => {
  try {
    const res = await api.get('/tupad-beneficiaries', {
      params: { page, search: search.value }
    })
    beneficiaries.value = res.data
  } catch (err) {
    console.error('Failed to load beneficiaries:', err)
  }
}

const changePage = (page: number) => {
  fetchBeneficiaries(page)
}

const handleFileUpload = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    selectedFile.value = target.files[0]
  }
}

const runDuplicateScan = async () => {
  if (!selectedFile.value) {
    alert('Please select an Excel file first.')
    return
  }

  const formData = new FormData()
  formData.append('lob_file', selectedFile.value)
  formData.append('start_date', scanForm.start_date)
  if (scanForm.province) {
    formData.append('province', scanForm.province)
  }

  scanning.value = true
  hasScanResults.value = false

  try {
    const res = await api.post('/scan-tupad-duplicates', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    scanStats.totalProcessed = res.data.total_processed
    scanStats.femaleCount = res.data.female_count
    scanStats.seniorCount = res.data.senior_count
    scanStats.officialCount = res.data.official_count

    duplicates.value = res.data.duplicates
    seniors.value = res.data.seniors
    minors.value = res.data.minors
    validRows.value = res.data.valid_rows

    hasScanResults.value = true
  } catch (err) {
    alert('Failed to scan file. Check console/logs.')
    console.error(err)
  } finally {
    scanning.value = false
  }
}

const uploadToDatabase = async () => {
  if (duplicates.value.length > 0) {
    alert('Upload blocked! Remove ineligible beneficiaries (duplicates / barangay officials) before importing.')
    return
  }

  if (seniors.value.length > 0 || minors.value.length > 0) {
    const confirmUpload = confirm(`Warning: File contains ${seniors.value.length} Seniors and ${minors.value.length} Minors. Proceed?`)
    if (!confirmUpload) return
  }

  uploading.value = true
  try {
    await api.post('/upload-tupad-beneficiaries', {
      beneficiaries: validRows.value
    })

    alert(`Successfully saved ${validRows.value.length} beneficiaries to database!`)
    validRows.value = []
    hasScanResults.value = false
    fetchBeneficiaries()
  } catch (err) {
    alert('Failed to import records.')
    console.error(err)
  } finally {
    uploading.value = false
  }
}

const openModal = () => {
  isEditing.value = false
  currentId.value = null
  Object.assign(form, defaultForm())
  showModal.value = true
}

const editItem = (item: Beneficiary) => {
  isEditing.value = true
  currentId.value = item.id || null
  Object.assign(form, item)
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const saveBeneficiary = async () => {
  try {
    if (isEditing.value && currentId.value) {
      await api.put(`/tupad-beneficiaries/${currentId.value}`, form)
    } else {
      await api.post('/tupad-beneficiaries', form)
    }
    closeModal()
    fetchBeneficiaries()
  } catch (err) {
    alert('Failed to save beneficiary record.')
    console.error(err)
  }
}

const deleteItem = async (id?: number) => {
  if (!id) return
  if (!confirm('Are you sure you want to delete this beneficiary record?')) return

  try {
    await api.delete(`/tupad-beneficiaries/${id}`)
    fetchBeneficiaries()
  } catch (err) {
    alert('Failed to delete beneficiary record.')
    console.error(err)
  }
}

onMounted(() => {
  fetchBeneficiaries()
})
</script>