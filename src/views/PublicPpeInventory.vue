<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
    <!-- Top Glassmorphic Public Header -->
    <header class="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800 shadow-md">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-inner shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="text-[11px] font-bold uppercase tracking-widest text-blue-300">DOLE Region VIII &bull; TSSD</span>
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Live Public View
              </span>
            </div>
            <h1 class="text-base sm:text-lg font-extrabold tracking-tight text-white">
              TUPAD PPE Live Stock &amp; Distribution Portal
            </h1>
          </div>
        </div>

        <div class="flex items-center gap-2.5 self-start sm:self-auto">
          <select
            v-model="selectedYear"
            @change="fetchPublicInventory"
            class="bg-slate-800 border border-slate-700 text-white text-xs font-bold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option :value="2025">2025</option>
            <option :value="2026">2026</option>
            <option :value="2027">2027</option>
          </select>

          <button
            @click="fetchPublicInventory"
            :disabled="loading"
            class="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer disabled:opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" :class="{ 'animate-spin': loading }" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>

          <router-link
            to="/login"
            class="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow transition"
          >
            Staff Login
          </router-link>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <!-- 3 RESPONSIVE KPI BOX-CARDS (SHIRTS, CAPS, IDs) -->
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        <!-- Shirts Card -->
        <div class="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white rounded-2xl p-6 shadow-lg">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-blue-200">Available Shirts</p>
              <p class="text-3xl sm:text-4xl font-black mt-2 tracking-tight">
                {{ formatNumber(summary.overall_shirts) }}
              </p>
            </div>
            <div class="p-3 bg-white/15 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-7 h-7 text-blue-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6.5 3.5L2 7l3 3 2.5-1.5V20h9V8.5L19 10l3-3-4.5-3.5a3.5 3.5 0 01-11 0z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 pt-3 border-t border-white/15 flex justify-between text-xs text-blue-100">
            <span>Long Sleeves: <b>{{ formatNumber(longSleevesBucket?.shirts || 0) }}</b></span>
            <span>Dri-Fit: <b>{{ formatNumber(driFitBucket?.shirts || 0) }}</b></span>
          </div>
        </div>

        <!-- Caps Card -->
        <div class="bg-gradient-to-br from-amber-600 via-amber-700 to-orange-800 text-white rounded-2xl p-6 shadow-lg">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-amber-100">Available Caps / Hats</p>
              <p class="text-3xl sm:text-4xl font-black mt-2 tracking-tight">
                {{ formatNumber(summary.overall_caps) }}
              </p>
            </div>
            <div class="p-3 bg-white/15 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-7 h-7 text-amber-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a9 9 0 0118 0v1H3v-1zm18 1h2a1 1 0 010 2H3a1 1 0 010-2h18z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 pt-3 border-t border-white/15 flex justify-between text-xs text-amber-100">
            <span>Old Cap: <b>{{ formatNumber(longSleevesBucket?.caps || 0) }}</b></span>
            <span>TUPAD Cap: <b>{{ formatNumber(driFitBucket?.caps || 0) }}</b></span>
          </div>
        </div>

        <!-- IDs Card -->
        <div class="bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-800 text-white rounded-2xl p-6 shadow-lg sm:col-span-2 lg:col-span-1">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-emerald-100">Available TUPAD IDs</p>
              <p class="text-3xl sm:text-4xl font-black mt-2 tracking-tight">
                {{ formatNumber(summary.overall_ids) }}
              </p>
            </div>
            <div class="p-3 bg-white/15 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-7 h-7 text-emerald-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 pt-3 border-t border-white/15 flex justify-between text-xs text-emerald-100">
            <span>New ID Stock: <b>{{ formatNumber(driFitBucket?.ids || 0) }}</b></span>
            <span>Read-Only Inventory</span>
          </div>
        </div>
      </section>

      <!-- DIVISION RELEASE MATRIX (RESPONSIVE HORIZONTAL SCROLL) -->
      <section class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold text-slate-800">{{ selectedYear }} Division Release Summary</h2>
            <p class="text-xs text-slate-500">Monthly PPE sets distributed per Field Office</p>
          </div>
          <span class="px-3 py-1 rounded-lg bg-blue-50 text-blue-800 font-bold border border-blue-200 text-xs self-start sm:self-auto">
            YTD Released: {{ formatNumber(totalReleasedYear) }}
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-xs text-right border-collapse">
            <thead>
              <tr class="bg-slate-800 text-white">
                <th class="py-3 px-4 text-left font-bold sticky left-0 bg-slate-800 z-10">Division</th>
                <th v-for="m in months" :key="m" class="py-3 px-3 font-bold">{{ m.slice(0, 3) }}</th>
                <th class="py-3 px-4 font-extrabold bg-slate-900">Total</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              <tr v-for="div in divisions" :key="div" class="hover:bg-slate-50">
                <td class="py-2.5 px-4 text-left sticky left-0 bg-white z-10 border-r border-slate-100">
                  <span :class="divisionBadgeClass(div)" class="inline-block px-2.5 py-0.5 rounded-md font-extrabold text-[11px]">
                    {{ div }}
                  </span>
                </td>
                <td v-for="mIdx in 12" :key="mIdx" class="py-2.5 px-3 font-mono text-slate-700">
                  <span v-if="(matrix[div]?.[mIdx] || 0) > 0" class="font-semibold text-slate-900">
                    {{ formatNumber(matrix[div]?.[mIdx] ?? 0) }}
                  </span>
                  <span v-else class="text-slate-300">-</span>
                </td>
                <td class="py-2.5 px-4 font-mono font-extrabold text-slate-900 bg-slate-50">
                  {{ formatNumber(getDivisionRowTotal(div)) }}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="bg-slate-100 font-extrabold text-slate-900 border-t-2 border-slate-300">
                <td class="py-3 px-4 text-left sticky left-0 bg-slate-100 z-10">TOTAL</td>
                <td v-for="mIdx in 12" :key="mIdx" class="py-3 px-3 font-mono">
                  {{ formatNumber(getMonthColTotal(mIdx)) }}
                </td>
                <td class="py-3 px-4 font-mono text-blue-700 bg-blue-50">
                  {{ formatNumber(totalReleasedYear) }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <!-- PUBLIC DISTRIBUTION & DELIVERY LOGS -->
      <section class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div class="flex items-center gap-2">
            <button
              @click="activeTab = 'releases'"
              :class="activeTab === 'releases' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              class="px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
            >
              LGU / Division Releases ({{ filteredReleases.length }})
            </button>
            <button
              @click="activeTab = 'deliveries'"
              :class="activeTab === 'deliveries' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              class="px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Delivered Stock ({{ deliveries.length }})
            </button>
          </div>

          <div v-if="activeTab === 'releases'" class="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            <select
              v-model="filterMonth"
              class="border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50"
            >
              <option value="all">All Months</option>
              <option v-for="(m, idx) in months" :key="idx" :value="idx + 1">{{ m }}</option>
            </select>
            <select
              v-model="filterDivision"
              class="border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50"
            >
              <option value="all">All Divisions</option>
              <option v-for="div in divisions" :key="div" :value="div">{{ div }}</option>
            </select>
            <input
              v-model.trim="searchQuery"
              type="text"
              placeholder="Search LGU or ADL..."
              class="col-span-2 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-700 sm:w-52 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <!-- Releases View: Responsive Cards on Mobile + Full Table on Desktop -->
        <div v-if="activeTab === 'releases'">
          <!-- Mobile Card List (< sm) -->
          <div class="sm:hidden divide-y divide-slate-200 max-h-[480px] overflow-y-auto">
            <div v-for="rel in filteredReleases" :key="'m-' + rel.id" class="p-4 space-y-2">
              <div class="flex items-center justify-between">
                <span :class="divisionBadgeClass(rel.division)" class="px-2.5 py-0.5 rounded font-bold text-[11px]">
                  {{ rel.division }}
                </span>
                <span class="text-[11px] text-slate-500">{{ formatDate(rel.date_released) }}</span>
              </div>
              <p class="font-extrabold text-sm text-slate-900">{{ rel.lgu_division }}</p>
              <p class="text-xs text-slate-500">ADL: {{ rel.adl_number || 'N/A' }} &bull; {{ rel.ppe_type }}</p>
              <div class="grid grid-cols-3 gap-2 pt-1 text-center font-mono text-xs">
                <div class="bg-blue-50 text-blue-900 rounded-lg py-1.5 font-bold">Shirts: {{ formatNumber(rel.shirts_deducted) }}</div>
                <div class="bg-amber-50 text-amber-900 rounded-lg py-1.5 font-bold">Caps: {{ formatNumber(rel.caps_deducted) }}</div>
                <div class="bg-emerald-50 text-emerald-900 rounded-lg py-1.5 font-bold">IDs: {{ formatNumber(rel.ids_deducted) }}</div>
              </div>
            </div>
            <div v-if="filteredReleases.length === 0" class="p-8 text-center text-xs text-slate-400">
              No PPE releases match your filter.
            </div>
          </div>

          <!-- Desktop/Tablet Table (>= sm) -->
          <div class="hidden sm:block overflow-x-auto max-h-[500px]">
            <table class="w-full text-left text-xs border-collapse">
              <thead class="bg-slate-800 text-white sticky top-0 z-10">
                <tr>
                  <th class="py-3 px-4 font-bold">Date Released</th>
                  <th class="py-3 px-4 font-bold">Division</th>
                  <th class="py-3 px-4 font-bold">ADL No.</th>
                  <th class="py-3 px-4 font-bold">LGU / Recipient</th>
                  <th class="py-3 px-4 font-bold">PPE Type</th>
                  <th class="py-3 px-4 text-right font-bold">Shirts</th>
                  <th class="py-3 px-4 text-right font-bold">Caps</th>
                  <th class="py-3 px-4 text-right font-bold">IDs</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                <tr v-for="rel in filteredReleases" :key="rel.id" class="hover:bg-slate-50">
                  <td class="py-3 px-4 text-slate-700 whitespace-nowrap">{{ formatDate(rel.date_released) }}</td>
                  <td class="py-3 px-4">
                    <span :class="divisionBadgeClass(rel.division)" class="px-2.5 py-0.5 rounded font-bold text-[11px]">
                      {{ rel.division }}
                    </span>
                  </td>
                  <td class="py-3 px-4 font-mono text-slate-600">{{ rel.adl_number || '—' }}</td>
                  <td class="py-3 px-4 font-semibold text-slate-800">{{ rel.lgu_division }}</td>
                  <td class="py-3 px-4 text-slate-600">{{ rel.ppe_type }}</td>
                  <td class="py-3 px-4 text-right font-mono font-bold text-slate-900">{{ formatNumber(rel.shirts_deducted) }}</td>
                  <td class="py-3 px-4 text-right font-mono font-bold text-slate-900">{{ formatNumber(rel.caps_deducted) }}</td>
                  <td class="py-3 px-4 text-right font-mono font-bold text-slate-900">{{ formatNumber(rel.ids_deducted) }}</td>
                </tr>
                <tr v-if="filteredReleases.length === 0">
                  <td colspan="8" class="py-8 text-center text-slate-400">No PPE releases found for the selected filter.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Delivered Stock View -->
        <div v-else class="overflow-x-auto max-h-[500px]">
          <table class="w-full text-left text-xs border-collapse">
            <thead class="bg-emerald-900 text-white sticky top-0 z-10">
              <tr>
                <th class="py-3 px-4 font-bold">Date Added</th>
                <th class="py-3 px-4 font-bold">Batch / Type</th>
                <th class="py-3 px-4 text-right font-bold">Shirts Added</th>
                <th class="py-3 px-4 text-right font-bold">Caps Added</th>
                <th class="py-3 px-4 text-right font-bold">IDs Added</th>
                <th class="py-3 px-4 font-bold">Remarks</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              <tr v-for="del in deliveries" :key="del.id" class="hover:bg-slate-50">
                <td class="py-3 px-4 font-semibold text-slate-800">{{ formatDate(del.date_added) }}</td>
                <td class="py-3 px-4 font-bold text-slate-700">{{ del.ppe_type }}</td>
                <td class="py-3 px-4 text-right font-mono font-extrabold text-emerald-700">+{{ formatNumber(del.shirts_added) }}</td>
                <td class="py-3 px-4 text-right font-mono font-extrabold text-emerald-700">+{{ formatNumber(del.caps_added) }}</td>
                <td class="py-3 px-4 text-right font-mono font-extrabold text-emerald-700">+{{ formatNumber(del.ids_added) }}</td>
                <td class="py-3 px-4 text-slate-500">{{ del.remarks || '—' }}</td>
              </tr>
              <tr v-if="deliveries.length === 0">
                <td colspan="6" class="py-8 text-center text-slate-400">No delivered PPE records logged yet.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-slate-200 py-4 px-4 text-center text-xs text-slate-500">
      Department of Labor and Employment &bull; Regional Office No. VIII &bull; Public Read-Only PPE Stock Monitor
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import axios from 'axios'

const publicApi = axios.create({
  baseURL: import.meta.env.DEV
    ? 'http://127.0.0.1:8000/api'
    : 'https://tupadscannerback.onrender.com/api',
})

const divisions = ['NLFO', 'WLFO', 'SLFO', 'SFO', 'ESFO', 'NSFO', 'Region']
const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const selectedYear = ref<number>(new Date().getFullYear())
const loading = ref<boolean>(false)
const activeTab = ref<'releases' | 'deliveries'>('releases')
const filterMonth = ref<number | 'all'>('all')
const filterDivision = ref<string>('all')
const searchQuery = ref<string>('')

const summary = reactive({
  overall_shirts: 0,
  overall_caps: 0,
  overall_ids: 0,
  buckets: [] as any[],
})

const matrix = ref<Record<string, Record<number, number>>>({})
const releases = ref<any[]>([])
const deliveries = ref<any[]>([])
const totalReleasedYear = ref<number>(0)

const longSleevesBucket = computed(() =>
  summary.buckets.find((b) => b.category === 'LONG_SLEEVES_OLD_CAP')
)
const driFitBucket = computed(() =>
  summary.buckets.find((b) => b.category === 'DRIFIT_TUPAD_CAP')
)

const filteredReleases = computed(() => {
  return releases.value.filter((r) => {
    if (filterMonth.value !== 'all') {
      const m = new Date(r.date_released).getMonth() + 1
      if (m !== filterMonth.value) return false
    }
    if (filterDivision.value !== 'all' && r.division !== filterDivision.value) {
      return false
    }
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      const hay = `${r.lgu_division} ${r.adl_number || ''} ${r.ppe_type} ${r.division}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const fetchPublicInventory = async () => {
  loading.value = true
  try {
    const res = await publicApi.get(`/public/ppe-inventory?year=${selectedYear.value}`)
    summary.overall_shirts = res.data.summary.overall_shirts
    summary.overall_caps = res.data.summary.overall_caps
    summary.overall_ids = res.data.summary.overall_ids
    summary.buckets = res.data.summary.buckets
    matrix.value = res.data.matrix
    releases.value = res.data.releases
    deliveries.value = res.data.deliveries
    totalReleasedYear.value = res.data.total_released_year
  } catch (e) {
    console.error('Failed to load public PPE inventory:', e)
  } finally {
    loading.value = false
  }
}

const getDivisionRowTotal = (div: string) => {
  const row = matrix.value[div] || {}
  return Object.values(row).reduce((sum, val) => sum + Number(val || 0), 0)
}

const getMonthColTotal = (monthIdx: number) => {
  return divisions.reduce((sum, div) => sum + Number(matrix.value[div]?.[monthIdx] || 0), 0)
}

const formatNumber = (val: number | string) => Number(val || 0).toLocaleString('en-US')

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-PH', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

const divisionBadgeClass = (div: string) => {
  switch (div) {
    case 'NLFO':
      return 'bg-red-600 text-white'
    case 'WLFO':
      return 'bg-blue-600 text-white'
    case 'SLFO':
      return 'bg-emerald-600 text-white'
    case 'SFO':
      return 'bg-slate-200 text-slate-800'
    case 'ESFO':
      return 'bg-yellow-300 text-slate-900'
    case 'NSFO':
      return 'bg-fuchsia-600 text-white'
    case 'Region':
      return 'bg-orange-500 text-white'
    default:
      return 'bg-slate-700 text-white'
  }
}

onMounted(() => {
  fetchPublicInventory()
})
</script>