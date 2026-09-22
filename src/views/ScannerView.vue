<template>
  <AppLayout>
    <div class="p-8 space-y-8">
      <h1 class="text-2xl font-bold text-gray-800">TUPAD Verification & Scanner System</h1>

      <!-- Integrated Stats Cards (Image 1) -->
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

      <!-- Integrated LOB Scanner Controls (Replaces Image 2) -->
      <div class="bg-white p-6 rounded-xl shadow space-y-4 border border-gray-200">
        <h2 class="text-lg font-bold text-gray-800 border-b pb-2">Scan LOB File for Duplicates & Barangay Official Ineligibility</h2>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">Batch Start Date *</label>
            <input v-model="scanForm.start_date" type="date" class="w-full border rounded-lg p-2.5 text-sm" required />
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
            <button 
              @click="runDuplicateScan" 
              :disabled="scanning" 
              class="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2.5 rounded-lg font-bold transition disabled:opacity-50"
            >
              {{ scanning ? 'Scanning...' : 'Run Integrated Scan' }}
            </button>
            <button 
              @click="uploadToDatabase" 
              :disabled="uploading || validRows.length === 0 || duplicates.length > 0" 
              class="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-lg font-bold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ uploading ? 'Uploading...' : 'Upload Valid Records' }}
            </button>
          </div>
        </div>

        <!-- Warning Banners -->
        <div v-if="duplicates.length > 0" class="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded text-sm space-y-1">
          <p class="font-bold">Blocked from Uploading:</p>
          <p>{{ duplicates.length }} ineligible records detected (1-Year duplicates or Barangay Officials). Resolve before uploading.</p>
        </div>
        <div v-if="duplicates.length === 0 && (seniors.length > 0 || minors.length > 0)" class="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-4 rounded text-sm">
          <strong>Warning:</strong> Found {{ seniors.length }} Senior Citizens and {{ minors.length }} Minors in the batch. Verification recommended.
        </div>
      </div>

      <!-- Scan Results Section: Ineligible Records & Age Warnings -->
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

        <!-- Age Warnings Table -->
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

      <!-- Standalone Barangay Official Cross-Checker Utility -->
      <div class="bg-white p-6 rounded-xl shadow-md border border-gray-100">
        <h2 class="text-lg font-bold text-amber-800 mb-2">🏛️ Standalone Barangay Official Cross-Checker</h2>
        <p class="text-xs text-gray-500 mb-4">Quick standalone lookup to verify if individuals on an LOB file are active Barangay Officials in a specific province.</p>

        <form @submit.prevent="runOfficialScan" class="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">Target Province *</label>
            <select v-model="selectedProvince" class="w-full border rounded-lg p-2.5 text-sm text-gray-800" required>
              <option value="" disabled>Select Province</option>
              <option v-for="prov in parsedProvinces" :key="prov" :value="prov">{{ prov }}</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 mb-1">LOB Excel File *</label>
            <input 
              type="file" 
              ref="officialFileInput"
              @change="handleOfficialFileChange" 
              class="w-full border rounded-lg p-2 text-sm text-gray-800" 
              accept=".xlsx,.xls" 
              required 
            />
          </div>

          <button 
            type="submit" 
            class="bg-amber-600 text-white py-2.5 px-4 rounded-lg hover:bg-amber-700 font-bold transition shadow disabled:opacity-50" 
            :disabled="loadingOfficial"
          >
            {{ loadingOfficial ? 'Cross-Checking...' : 'Check Barangay Officials' }}
          </button>
        </form>

        <!-- Standalone Official Results -->
        <div v-if="officialResults" class="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg space-y-2">
          <h3 class="text-amber-900 font-bold text-sm">Detected Barangay Officials ({{ selectedProvince }})</h3>
          <div v-for="oh in officialResults.officials_hard" :key="'oh'+oh.id" class="p-2.5 bg-amber-100 text-amber-900 rounded font-mono text-xs border border-amber-300">
            🔴 <b>HARD MATCH (Row {{ oh.row_number }}):</b> {{ oh.first_name }} {{ oh.middle_name }} {{ oh.last_name }} {{ oh.suffix }} — <b>{{ oh.position }}</b> ({{ oh.barangay }}, {{ oh.city_municipality }})
          </div>
          <div v-for="os in officialResults.officials_soft" :key="'os'+os.id" class="p-2.5 bg-yellow-100 text-yellow-900 rounded font-mono text-xs border border-yellow-300">
            🟠 <b>SOFT MATCH (Row {{ os.row_number }}):</b> {{ os.first_name }} {{ os.last_name }} — <b>{{ os.position }}</b> ({{ os.barangay }}, {{ os.city_municipality }})
          </div>
          <p v-if="!officialResults.officials_hard?.length && !officialResults.officials_soft?.length" class="text-xs text-gray-600">
            No barangay officials from {{ selectedProvince }} detected.
          </p>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import Swal from 'sweetalert2'
import AppLayout from '../layouts/AppLayout.vue'
import { api } from '../stores/auth'

// Integrated Scanner State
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

// Standalone Official Scanner State
const rawProvinces = ref<any[]>([])
const selectedProvince = ref('')
const officialFile = ref<File | null>(null)
const officialFileInput = ref<HTMLInputElement | null>(null)
const loadingOfficial = ref(false)
const officialResults = ref<any>(null)

const parsedProvinces = computed(() => {
  return rawProvinces.value.map(p => (typeof p === 'object' ? p.province : p))
})

const handleFileUpload = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    selectedFile.value = target.files[0]
  }
}

const handleOfficialFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  officialFile.value = target.files?.[0] || null
}

const fetchProvinces = async () => {
  try {
    const res = await api.get('/barangay-officials/provinces')
    rawProvinces.value = res.data
  } catch (e) {
    console.error('Failed to load provinces:', e)
  }
}

const runDuplicateScan = async () => {
  if (!selectedFile.value) {
    Swal.fire({ title: 'Missing File', text: 'Please select an Excel file first.', icon: 'warning' })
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
  Swal.fire({ title: 'Scanning LOB File...', allowOutsideClick: false, didOpen: () => Swal.showLoading() })

  try {
    const res = await api.post('/scan-tupad-duplicates', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    scanStats.totalProcessed = res.data.total_processed || 0
    scanStats.femaleCount = res.data.female_count || 0
    scanStats.seniorCount = res.data.senior_count || 0
    scanStats.officialCount = res.data.official_count || 0

    duplicates.value = res.data.duplicates || []
    seniors.value = res.data.seniors || []
    minors.value = res.data.minors || []
    validRows.value = res.data.valid_rows || []

    hasScanResults.value = true

    const dupesCount = duplicates.value.length
    Swal.fire({
      title: 'Scan Complete!',
      html: `<p>Processed <b>${scanStats.totalProcessed}</b> rows.</p><p class="mt-2 font-bold ${dupesCount > 0 ? 'text-red-600' : 'text-emerald-600'}">${dupesCount} ineligible records blocked.</p>`,
      icon: dupesCount > 0 ? 'warning' : 'success'
    })
  } catch (err: any) {
    Swal.fire({ title: 'Scan Failed', text: err.response?.data?.message || 'Failed to scan file.', icon: 'error' })
    console.error(err)
  } finally {
    scanning.value = false
  }
}

const uploadToDatabase = async () => {
  if (duplicates.value.length > 0) {
    Swal.fire({ title: 'Upload Blocked', text: 'Remove ineligible beneficiaries (duplicates / barangay officials) before importing.', icon: 'error' })
    return
  }

  if (seniors.value.length > 0 || minors.value.length > 0) {
    const result = await Swal.fire({
      title: 'Age Warnings',
      text: `File contains ${seniors.value.length} Seniors and ${minors.value.length} Minors. Proceed?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Upload'
    })
    if (!result.isConfirmed) return
  }

  uploading.value = true
  Swal.fire({ title: 'Uploading Beneficiaries...', allowOutsideClick: false, didOpen: () => Swal.showLoading() })

  try {
    await api.post('/upload-tupad-beneficiaries', {
      beneficiaries: validRows.value
    })

    Swal.fire({ title: 'Success!', text: `Successfully saved ${validRows.value.length} beneficiaries to database!`, icon: 'success' })
    validRows.value = []
    hasScanResults.value = false
  } catch (err: any) {
    Swal.fire({ title: 'Import Failed', text: err.response?.data?.message || 'Failed to import records.', icon: 'error' })
    console.error(err)
  } finally {
    uploading.value = false
  }
}

const runOfficialScan = async () => {
  if (!officialFile.value || !selectedProvince.value) {
    Swal.fire({ title: 'Missing Details', text: 'Select a province and attach a file.', icon: 'warning' })
    return
  }

  loadingOfficial.value = true
  Swal.fire({ title: 'Checking Barangay Officials...', allowOutsideClick: false, didOpen: () => Swal.showLoading() })

  const formData = new FormData()
  formData.append('lob_file', officialFile.value)
  formData.append('province', selectedProvince.value)

  try {
    const res = await api.post('/scanner/scan-officials', formData)
    officialResults.value = res.data.results
    const totalHits = (officialResults.value.officials_hard?.length || 0) + (officialResults.value.officials_soft?.length || 0)

    Swal.fire({
      title: 'Scan Complete!',
      html: `<p>Processed <b>${res.data.total_processed}</b> rows.</p><p class="mt-2 font-bold text-amber-600">${totalHits} matches found.</p>`,
      icon: totalHits > 0 ? 'warning' : 'success'
    })
  } catch (e: any) {
    Swal.fire({ title: 'Scan Failed', text: e.response?.data?.message || 'An error occurred during scanning.', icon: 'error' })
  } finally {
    loadingOfficial.value = false
  }
}

onMounted(() => {
  fetchProvinces()
})
</script>