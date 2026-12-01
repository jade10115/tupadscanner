<template>
  <div class="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
    <!-- Top Header -->
    <header class="bg-slate-950 text-white border-b border-slate-800 px-4 sm:px-8 py-4 shadow">
      <div class="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="flex items-center gap-3">
          <div v-if="doleLogo || tupadLogo" class="flex items-center -space-x-1.5 shrink-0">
            <img v-if="doleLogo" :src="doleLogo" alt="DOLE Logo" class="w-10 h-10 rounded-full object-contain bg-white p-0.5" />
            <img v-if="tupadLogo" :src="tupadLogo" alt="TUPAD Logo" class="w-10 h-10 rounded-full object-contain bg-white p-0.5" />
          </div>
          <div>
            <span class="text-[11px] font-bold uppercase tracking-widest text-blue-400">DOLE Region VIII &bull; Field Office Portal</span>
            <h1 class="text-base sm:text-lg font-extrabold">TUPAD Beneficiary Encoding Portal</h1>
          </div>
        </div>
        <router-link to="/login" class="text-xs font-bold bg-slate-800 hover:bg-slate-700 px-3.5 py-2 rounded-xl self-start sm:self-auto">
          DOLE Staff Login
        </router-link>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <!-- STEP 1: SECRET KEY GATE -->
      <div v-if="!project" class="max-w-md mx-auto bg-white rounded-2xl shadow-lg border border-slate-200 p-7 space-y-5 mt-6">
        <div class="text-center space-y-1">
          <span class="text-xs font-extrabold uppercase tracking-wider text-blue-700">Authorized Field Office Access</span>
          <h2 class="text-xl font-extrabold text-slate-900">Enter Project Secret Key</h2>
          <p class="text-xs text-slate-500">Enter the secret key issued by your DOLE Field Office to encode beneficiaries.</p>
        </div>

        <form @submit.prevent="unlockProject" class="space-y-4">
          <div>
            <label class="block text-xs font-bold uppercase text-slate-700 mb-1">Project Secret Key *</label>
            <input
              v-model.trim="secretKey"
              type="text"
              placeholder="e.g. NLFO-2026-AB12CD"
              required
              class="w-full border border-slate-300 rounded-xl px-4 py-3 font-mono font-bold text-center uppercase tracking-wider text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label class="block text-xs font-bold uppercase text-slate-700 mb-1">Your Name / LGU Office</label>
            <input
              v-model.trim="encoderName"
              type="text"
              placeholder="e.g. PESO Alangalang"
              class="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            :disabled="verifying"
            class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow transition cursor-pointer disabled:opacity-50"
          >
            {{ verifying ? 'Verifying Key...' : 'Access Project Encoding' }}
          </button>
        </form>
      </div>

      <!-- STEP 2: ENCODING WORKSPACE WITH LIVE COUNT (5 / 100) -->
      <div v-else class="space-y-6">
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2.5 py-0.5 rounded bg-blue-900 text-white text-xs font-extrabold">{{ project.division }}</span>
              <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 font-mono font-extrabold text-xs border border-emerald-300">
                Encoded: {{ project.encoded_count }} / {{ project.target_beneficiaries }}
              </span>
            </div>
            <h2 class="text-xl font-extrabold text-slate-900 mt-1">{{ project.project_name }}</h2>
            <p class="text-xs text-slate-500">
              {{ project.location }}, {{ project.province }} &bull; Work: {{ project.nature_of_work.join(', ') }}
            </p>
          </div>

          <div class="flex gap-2">
            <button
              @click="project = null"
              class="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer"
            >
              Switch Project
            </button>
          </div>
        </div>

        <!-- Inline Encoding Form -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="bg-blue-900 text-white px-6 py-3.5 font-extrabold text-sm flex justify-between items-center">
            <span>{{ editingId ? 'Edit Encoded Beneficiary' : 'Encode New Beneficiary' }}</span>
            <span class="font-mono text-xs bg-white/15 px-2.5 py-0.5 rounded">
              {{ project.encoded_count }} / {{ project.target_beneficiaries }}
            </span>
          </div>

          <form @submit.prevent="submitBeneficiary" class="p-6 space-y-4 text-xs sm:text-sm">
            <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">First Name *</label>
                <input v-model.trim="form.first_name" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Middle Name</label>
                <input v-model.trim="form.middle_name" type="text" class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Last Name *</label>
                <input v-model.trim="form.last_name" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Extension (Jr/Sr)</label>
                <input v-model.trim="form.extension_name" type="text" class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Birthdate *</label>
                <input v-model="form.birthdate" type="date" required class="w-full border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Sex *</label>
                <select v-model="form.sex" required class="w-full border border-slate-300 rounded-xl px-3 py-2">
                  <option value="MALE">MALE</option>
                  <option value="FEMALE">FEMALE</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Civil Status *</label>
                <select v-model="form.civil_status" required class="w-full border border-slate-300 rounded-xl px-3 py-2">
                  <option value="SINGLE">SINGLE</option>
                  <option value="MARRIED">MARRIED</option>
                  <option value="WIDOW">WIDOW</option>
                  <option value="SEPARATED">SEPARATED</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Occupation</label>
                <input v-model.trim="form.occupation" type="text" class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Barangay *</label>
                <input v-model.trim="form.barangay" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">City / Municipality *</label>
                <input v-model.trim="form.city_municipality" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Type of ID *</label>
                <select v-model="form.id_type" required class="w-full border border-slate-300 rounded-xl px-3 py-2">
                  <option value="NATIONAL ID">NATIONAL ID</option>
                  <option value="VOTER'S ID">VOTER'S ID</option>
                  <option value="SENIOR ID">SENIOR ID</option>
                  <option value="BARANGAY ID">BARANGAY ID</option>
                  <option value="DRIVER'S LICENSE">DRIVER'S LICENSE</option>
                  <option value="PHILHEALTH">PHILHEALTH</option>
                  <option value="POSTAL ID">POSTAL ID</option>
                  <option value="UMID">UMID</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">ID Number *</label>
                <input v-model.trim="form.id_number" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Contact No.</label>
                <input v-model.trim="form.contact_number" type="text" class="w-full border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">GSIS Dependent Name *</label>
                <input v-model.trim="form.dependent_name" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
              <div>
                <label class="block text-xs font-extrabold text-blue-900 mb-1">Wage (₱) *</label>
                <input v-model.number="form.wage" type="number" step="0.01" required class="w-full border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold" />
              </div>
              <div>
                <label class="block text-xs font-extrabold text-amber-800 mb-1">PPE (₱) *</label>
                <input v-model.number="form.ppe" type="number" step="0.01" required class="w-full border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold" />
              </div>
            </div>

            <div class="flex justify-end gap-2 pt-2">
              <button
                v-if="editingId"
                type="button"
                @click="resetForm"
                class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Cancel Edit
              </button>
              <button
                type="submit"
                :disabled="saving || (!editingId && project.encoded_count >= project.target_beneficiaries)"
                class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                {{ saving ? 'Saving...' : editingId ? 'Update Beneficiary' : 'Save Beneficiary' }}
              </button>
            </div>
          </form>
        </div>

        <!-- Encoded List Table -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="px-6 py-3.5 bg-slate-800 text-white font-bold text-xs flex justify-between">
            <span>Encoded Beneficiaries List</span>
            <span>{{ beneficiaries.length }} / {{ project.target_beneficiaries }}</span>
          </div>
          <div class="overflow-x-auto max-h-[460px]">
            <table class="w-full text-left text-xs border-collapse">
              <thead class="bg-slate-100 text-slate-700 sticky top-0">
                <tr>
                  <th class="py-2.5 px-4">#</th>
                  <th class="py-2.5 px-4">Full Name</th>
                  <th class="py-2.5 px-4">Barangay</th>
                  <th class="py-2.5 px-4">ID</th>
                  <th class="py-2.5 px-4">Dependent</th>
                  <th class="py-2.5 px-4 text-right">Wage</th>
                  <th class="py-2.5 px-4 text-right">PPE</th>
                  <th class="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                <tr v-for="(b, idx) in beneficiaries" :key="b.id" class="hover:bg-slate-50">
                  <td class="py-2 px-4 font-mono font-bold">{{ idx + 1 }}</td>
                  <td class="py-2 px-4 font-bold">{{ b.first_name }} {{ b.middle_name }} {{ b.last_name }} {{ b.extension_name }}</td>
                  <td class="py-2 px-4 font-semibold text-blue-900">{{ b.barangay }}</td>
                  <td class="py-2 px-4">{{ b.id_type }} ({{ b.id_number }})</td>
                  <td class="py-2 px-4">{{ b.dependent_name }}</td>
                  <td class="py-2 px-4 text-right font-mono">₱{{ Number(b.wage).toLocaleString() }}</td>
                  <td class="py-2 px-4 text-right font-mono">₱{{ Number(b.ppe).toLocaleString() }}</td>
                  <td class="py-2 px-4 text-right space-x-2">
                    <button @click="editRow(b)" class="text-blue-600 font-bold cursor-pointer">Edit</button>
                    <button @click="deleteRow(b)" class="text-rose-600 font-bold cursor-pointer">Delete</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2'
import { doleLogo, tupadLogo } from '../utils/logos'

const publicApi = axios.create({
  baseURL: import.meta.env.DEV
    ? 'http://127.0.0.1:8000/api'
    : 'https://tupadscannerback.onrender.com/api',
})

const route = useRoute()
const secretKey = ref((route.query.key as string) || '')
const encoderName = ref('')
const verifying = ref(false)
const saving = ref(false)

const project = ref<any | null>(null)
const beneficiaries = ref<any[]>([])
const editingId = ref<number | null>(null)

const form = reactive({
  first_name: '',
  middle_name: '',
  last_name: '',
  extension_name: '',
  birthdate: '',
  barangay: '',
  city_municipality: '',
  id_type: 'NATIONAL ID',
  id_number: '',
  contact_number: '',
  occupation: 'LABORER',
  sex: 'MALE',
  civil_status: 'SINGLE',
  dependent_name: '',
  wage: 4800,
  ppe: 350,
})

const unlockProject = async () => {
  if (!secretKey.value) return
  verifying.value = true
  try {
    const res = await publicApi.post('/public/projects/verify-key', {
      secret_key: secretKey.value,
    })
    project.value = res.data.project
    beneficiaries.value = res.data.beneficiaries
    resetForm()
  } catch (err: any) {
    Swal.fire('Access Denied', err.response?.data?.message || 'Invalid Secret Key.', 'error')
  } finally {
    verifying.value = false
  }
}

const resetForm = () => {
  editingId.value = null
  if (!project.value) return
  Object.assign(form, {
    first_name: '',
    middle_name: '',
    last_name: '',
    extension_name: '',
    birthdate: '',
    barangay: '',
    city_municipality: project.value.location,
    id_type: 'NATIONAL ID',
    id_number: '',
    contact_number: '',
    occupation: 'LABORER',
    sex: 'MALE',
    civil_status: 'SINGLE',
    dependent_name: '',
    wage: Number(project.value.days) * Number(project.value.daily_wage),
    ppe: Number(project.value.ppe_rate),
  })
}

const submitBeneficiary = async () => {
  if (!project.value) return
  saving.value = true
  try {
    const payload = {
      ...form,
      secret_key: secretKey.value,
      encoder_name: encoderName.value,
      province: project.value.province,
      district: project.value.district,
    }

    if (editingId.value) {
      await publicApi.put(`/public/projects/beneficiaries/${editingId.value}`, payload)
    } else {
      await publicApi.post('/public/projects/beneficiaries', payload)
    }

    await unlockProject()
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: `Saved (${project.value.encoded_count} / ${project.value.target_beneficiaries})`,
      showConfirmButton: false,
      timer: 1500,
    })
  } catch (err: any) {
    Swal.fire('Error', err.response?.data?.message || 'Unable to save record.', 'error')
  } finally {
    saving.value = false
  }
}

const editRow = (b: any) => {
  editingId.value = b.id
  Object.assign(form, b)
}

const deleteRow = async (b: any) => {
  const res = await Swal.fire({
    title: 'Delete Beneficiary?',
    text: `Remove ${b.first_name} ${b.last_name}?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Delete',
  })
  if (!res.isConfirmed) return

  await publicApi.delete(`/public/projects/beneficiaries/${b.id}`, {
    data: { secret_key: secretKey.value },
  })
  await unlockProject()
}

onMounted(() => {
  if (secretKey.value) {
    unlockProject()
  }
})
</script>