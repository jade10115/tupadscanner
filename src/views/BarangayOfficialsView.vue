<template>
  <AppLayout>
    <div class="p-4 sm:p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto">
      <!-- Top Header Card -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="h-1.5 w-full bg-gradient-to-r from-blue-900 via-indigo-600 to-amber-500"></div>
        <div class="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div class="space-y-1">
            <span class="text-xs font-bold uppercase tracking-widest text-blue-700">
              DOLE Region VIII &bull; Eligibility Database
            </span>
            <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900">
              Barangay Officials Profile Management
            </h1>
            <p class="text-xs sm:text-sm text-slate-500">
              Region VIII DILG Provincial &amp; City Directory for TUPAD Eligibility Verification
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <button
              v-if="selectedProvince"
              @click="clearProvinceSelection"
              class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold border border-slate-300 transition cursor-pointer"
            >
              &larr; Back to Provinces
            </button>

            <input
              type="file"
              ref="fileInput"
              class="hidden"
              @change="importExcel"
              accept=".xlsx,.xls"
            />
            <button
              @click="fileInput?.click()"
              :disabled="importing"
              class="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md transition cursor-pointer disabled:opacity-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span>{{ importing ? 'Importing...' : 'Import DILG Excel' }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- VIEW 1: PROVINCES SUMMARY OVERVIEW -->
      <div v-if="!selectedProvince" class="space-y-5">
        <!-- KPI Summary & Search Toolbar -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div class="lg:col-span-5 grid grid-cols-2 gap-3">
            <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
              <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Provinces / HUCs</p>
              <p class="text-2xl font-black text-slate-900 mt-1">{{ provinceSummaryList.length }}</p>
            </div>
            <div class="bg-gradient-to-br from-blue-900 to-indigo-900 text-white p-4 rounded-2xl shadow">
              <p class="text-[11px] font-bold uppercase tracking-wider text-blue-200">Total Officials</p>
              <p class="text-2xl font-black mt-1">{{ totalRegionalOfficials.toLocaleString() }}</p>
            </div>
          </div>

          <div class="lg:col-span-7 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="relative flex-1">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
              <input
                v-model.trim="provinceSearch"
                type="text"
                placeholder="Search province or city (e.g. Leyte, Tacloban, Samar)..."
                class="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
              <button
                v-if="provinceSearch"
                @click="provinceSearch = ''"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
                aria-label="Clear search"
              >
                &times;
              </button>
            </div>
            <span class="text-xs font-bold text-slate-500 whitespace-nowrap">
              Showing {{ filteredProvinces.length }} of {{ provinceSummaryList.length }}
            </span>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loadingProvinces" class="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-2">
          <div class="inline-block w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p class="text-xs text-slate-500 font-semibold">Loading provincial directory...</p>
        </div>

        <!-- Responsive Province Cards Grid -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          <div
            v-for="item in filteredProvinces"
            :key="item.id"
            @click="selectProvince(item)"
            class="group bg-white rounded-2xl p-5 shadow-sm border border-slate-200 hover:border-blue-400 hover:shadow-md transition flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Region VIII</span>
                <h2 class="text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-blue-700 transition truncate mt-0.5">
                  {{ item.province }}
                </h2>
              </div>
              <span class="px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-mono font-extrabold text-xs shrink-0">
                {{ Number(item.total_officials || 0).toLocaleString() }}
              </span>
            </div>

            <div class="space-y-1.5">
              <div class="flex justify-between text-[11px] font-semibold text-slate-500">
                <span>Registered Officials</span>
                <span>{{ getProvinceShare(item.total_officials) }}% of Region</span>
              </div>
              <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  :style="{ width: getProvinceShare(item.total_officials) + '%' }"
                  class="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full"
                ></div>
              </div>
            </div>

            <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span class="text-xs font-semibold text-slate-500">Click to browse directory</span>
              <span class="inline-flex items-center gap-1 text-xs font-extrabold text-blue-600 group-hover:translate-x-0.5 transition">
                View Officials &rarr;
              </span>
            </div>
          </div>

          <div
            v-if="filteredProvinces.length === 0"
            class="col-span-full bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-1"
          >
            <p class="text-sm font-bold text-slate-700">No provinces or cities found.</p>
            <p class="text-xs text-slate-500">Try a different search term or import a DILG Excel file.</p>
          </div>
        </div>
      </div>

      <!-- VIEW 2: DETAILED OFFICIALS DIRECTORY (SELECTED PROVINCE) -->
      <div v-else class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <!-- Selected Province Toolbar & Search Bar -->
        <div class="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-base sm:text-lg font-extrabold text-slate-900">
                {{ selectedProvince.province }}
              </h2>
              <span class="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 font-mono font-extrabold text-xs">
                {{ pagination.total.toLocaleString() }} Records
              </span>
            </div>
            <p class="text-xs text-slate-500 mt-0.5">
              Search by official name, position, barangay, or city/municipality
            </p>
          </div>

          <div class="relative w-full md:w-80">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              v-model.trim="officialSearch"
              @input="onOfficialSearchInput"
              type="text"
              placeholder="Search name, position, barangay, LGU..."
              class="w-full pl-10 pr-9 py-2.5 bg-white border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
            <button
              v-if="officialSearch"
              @click="clearOfficialSearch"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
              aria-label="Clear search"
            >
              &times;
            </button>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loadingOfficials" class="p-12 text-center space-y-2">
          <div class="inline-block w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p class="text-xs text-slate-500 font-semibold">Loading barangay officials...</p>
        </div>

        <!-- Mobile Card List (< sm) -->
        <div v-else class="sm:hidden divide-y divide-slate-200">
          <div v-for="item in displayedOfficials" :key="'m-' + item.id" class="p-4 space-y-2">
            <div class="flex items-start justify-between gap-2">
              <p class="font-extrabold text-sm text-slate-900">
                {{ formatFullName(item) }}
              </p>
              <button
                @click="deleteOfficial(item.id)"
                class="text-rose-600 hover:text-rose-800 font-bold text-xs shrink-0 cursor-pointer"
              >
                Delete
              </button>
            </div>
            <div>
              <span :class="positionBadgeClass(item.position)" class="inline-block px-2.5 py-0.5 rounded-md font-bold text-[11px]">
                {{ item.position || 'Official' }}
              </span>
            </div>
            <p class="text-xs text-slate-600">
              Brgy. <b>{{ item.barangay || '—' }}</b>, {{ item.city_municipality || '—' }}
            </p>
            <p class="text-[11px] text-slate-400">
              {{ item.province?.name || selectedProvince.province }}
            </p>
          </div>

          <div v-if="displayedOfficials.length === 0" class="p-8 text-center text-xs text-slate-400">
            No officials match your search.
          </div>
        </div>

        <!-- Desktop & Tablet Table (>= sm) -->
        <div v-if="!loadingOfficials" class="hidden sm:block overflow-x-auto max-h-[600px]">
          <table class="w-full text-left text-xs sm:text-sm border-collapse">
            <thead class="bg-slate-900 text-white text-xs uppercase tracking-wider sticky top-0 z-10">
              <tr>
                <th class="py-3.5 px-4 font-bold">Full Name</th>
                <th class="py-3.5 px-4 font-bold">Position</th>
                <th class="py-3.5 px-4 font-bold">Barangay</th>
                <th class="py-3.5 px-4 font-bold">City / Municipality</th>
                <th class="py-3.5 px-4 font-bold">Province</th>
                <th class="py-3.5 px-4 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              <tr v-for="item in displayedOfficials" :key="item.id" class="hover:bg-slate-50 transition">
                <td class="py-3 px-4 font-bold text-slate-900">
                  {{ formatFullName(item) }}
                </td>
                <td class="py-3 px-4">
                  <span :class="positionBadgeClass(item.position)" class="inline-block px-2.5 py-0.5 rounded-md font-bold text-[11px]">
                    {{ item.position || 'Official' }}
                  </span>
                </td>
                <td class="py-3 px-4 font-semibold text-slate-700">{{ item.barangay || '—' }}</td>
                <td class="py-3 px-4 text-slate-600">{{ item.city_municipality || '—' }}</td>
                <td class="py-3 px-4 text-slate-500">{{ item.province?.name || selectedProvince.province }}</td>
                <td class="py-3 px-4 text-right whitespace-nowrap">
                  <button
                    @click="deleteOfficial(item.id)"
                    class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition cursor-pointer"
                  >
                    Delete
                  </button>
                </td>
              </tr>
              <tr v-if="displayedOfficials.length === 0">
                <td colspan="6" class="py-10 text-center text-xs text-slate-400">
                  No officials found matching your criteria.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Footer -->
        <div
          v-if="pagination.last_page > 1"
          class="px-4 sm:px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600"
        >
          <span>
            Showing <b>{{ pagination.from }}</b> to <b>{{ pagination.to }}</b> of
            <b>{{ pagination.total.toLocaleString() }}</b> officials
            (Page {{ pagination.current_page }} of {{ pagination.last_page }})
          </span>
          <div class="flex items-center gap-2">
            <button
              @click="changePage(pagination.current_page - 1)"
              :disabled="pagination.current_page <= 1 || loadingOfficials"
              class="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 font-bold text-slate-700 disabled:opacity-40 cursor-pointer transition"
            >
              &larr; Prev
            </button>
            <button
              @click="changePage(pagination.current_page + 1)"
              :disabled="pagination.current_page >= pagination.last_page || loadingOfficials"
              class="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 font-bold text-slate-700 disabled:opacity-40 cursor-pointer transition"
            >
              Next &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import AppLayout from '../layouts/AppLayout.vue'
import { api } from '../stores/auth'
import Swal from 'sweetalert2'

const provinceSummaryList = ref<any[]>([])
const officials = ref<any[]>([])
const selectedProvince = ref<any | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

const loadingProvinces = ref(false)
const loadingOfficials = ref(false)
const importing = ref(false)

const provinceSearch = ref('')
const officialSearch = ref('')
let searchTimer: ReturnType<typeof setTimeout> | null = null

const pagination = ref({
  total: 0,
  current_page: 1,
  last_page: 1,
  from: 0,
  to: 0,
})

const totalRegionalOfficials = computed(() =>
  provinceSummaryList.value.reduce((sum, item) => sum + Number(item.total_officials || 0), 0)
)

const filteredProvinces = computed(() => {
  if (!provinceSearch.value) return provinceSummaryList.value
  const q = provinceSearch.value.toLowerCase()
  return provinceSummaryList.value.filter((item) =>
    String(item.province || '').toLowerCase().includes(q)
  )
})

const displayedOfficials = computed(() => {
  if (!officialSearch.value) return officials.value
  const q = officialSearch.value.toLowerCase()
  return officials.value.filter((item) =>
    `${item.first_name || ''} ${item.middle_name || ''} ${item.last_name || ''} ${item.suffix || ''} ${item.position || ''} ${item.barangay || ''} ${item.city_municipality || ''}`
      .toLowerCase()
      .includes(q)
  )
})

const getProvinceShare = (count: number) => {
  if (!totalRegionalOfficials.value) return 0
  return Math.max(1, Math.round((Number(count || 0) / totalRegionalOfficials.value) * 100))
}

const formatFullName = (item: any) =>
  [item.first_name, item.middle_name, item.last_name, item.suffix]
    .filter((v) => v && String(v).trim() !== '')
    .join(' ')

const positionBadgeClass = (position?: string) => {
  const p = String(position || '').toLowerCase()
  if (p.includes('punong barangay') || p.includes('captain')) {
    return 'bg-blue-100 text-blue-800 border border-blue-200'
  }
  if (p.includes('sk')) {
    return 'bg-amber-100 text-amber-800 border border-amber-200'
  }
  if (p.includes('secretary') || p.includes('treasurer')) {
    return 'bg-emerald-100 text-emerald-800 border border-emerald-200'
  }
  return 'bg-slate-100 text-slate-700 border border-slate-200'
}

const fetchProvinceSummary = async () => {
  loadingProvinces.value = true
  try {
    const res = await api.get('/barangay-officials/provinces')
    provinceSummaryList.value = Array.isArray(res.data) ? res.data : res.data?.data || []
  } catch (error) {
    console.error('Failed to fetch province summary:', error)
  } finally {
    loadingProvinces.value = false
  }
}

const selectProvince = async (provinceObj: any) => {
  selectedProvince.value = provinceObj
  officialSearch.value = ''
  await fetchOfficialsByProvince(provinceObj.id, 1)
}

const clearProvinceSelection = () => {
  selectedProvince.value = null
  officials.value = []
  officialSearch.value = ''
  fetchProvinceSummary()
}

const fetchOfficialsByProvince = async (provinceId: number, page = 1) => {
  loadingOfficials.value = true
  try {
    const res = await api.get('/barangay-officials', {
      params: {
        province_id: provinceId,
        page,
        search: officialSearch.value || undefined,
      },
    })

    const rows = Array.isArray(res.data) ? res.data : res.data?.data || []
    officials.value = rows

    pagination.value = {
      total: res.data?.total ?? rows.length,
      current_page: res.data?.current_page ?? page,
      last_page: res.data?.last_page ?? 1,
      from: res.data?.from ?? (rows.length > 0 ? 1 : 0),
      to: res.data?.to ?? rows.length,
    }
  } catch (error) {
    console.error('Failed to fetch officials:', error)
  } finally {
    loadingOfficials.value = false
  }
}

const onOfficialSearchInput = () => {
  if (!selectedProvince.value) return
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    if (selectedProvince.value) {
      fetchOfficialsByProvince(selectedProvince.value.id, 1)
    }
  }, 350)
}

const clearOfficialSearch = () => {
  officialSearch.value = ''
  if (selectedProvince.value) {
    fetchOfficialsByProvince(selectedProvince.value.id, 1)
  }
}

const changePage = (page: number) => {
  if (!selectedProvince.value) return
  if (page < 1 || page > pagination.value.last_page) return
  fetchOfficialsByProvince(selectedProvince.value.id, page)
}

const deleteOfficial = async (id: number) => {
  const result = await Swal.fire({
    title: 'Delete Official?',
    text: 'This action will permanently remove this official from the database.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#4b5563',
    confirmButtonText: 'Yes, delete',
  })

  if (!result.isConfirmed) return

  try {
    await api.delete(`/barangay-officials/${id}`)
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Official deleted',
      showConfirmButton: false,
      timer: 1600,
    })
    if (selectedProvince.value) {
      fetchOfficialsByProvince(selectedProvince.value.id, pagination.value.current_page)
    }
  } catch (error: any) {
    Swal.fire({
      icon: 'error',
      title: 'Delete Failed',
      text: error.response?.data?.message || 'Could not delete official.',
    })
  }
}

const importExcel = async (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const formData = new FormData()
  formData.append('excel_file', file)

  importing.value = true
  Swal.fire({
    title: 'Importing DILG Excel File...',
    text: 'Please wait while the data is being processed.',
    allowOutsideClick: false,
    allowEscapeKey: false,
    didOpen: () => {
      Swal.showLoading()
    },
  })

  try {
    const response = await api.post('/barangay-officials/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    Swal.fire({
      icon: 'success',
      title: 'Import Successful',
      text: response.data.message || 'Barangay officials imported successfully!',
      confirmButtonColor: '#059669',
    })

    if (selectedProvince.value) {
      fetchOfficialsByProvince(selectedProvince.value.id, 1)
    } else {
      fetchProvinceSummary()
    }
  } catch (error: any) {
    console.error('Import error:', error)
    const errorMessage = error.response?.data?.message || 'An error occurred during import. Check backend logs.'
    Swal.fire({
      icon: 'error',
      title: 'Import Failed',
      text: errorMessage,
    })
  } finally {
    importing.value = false
    if (fileInput.value) fileInput.value.value = ''
  }
}

onMounted(fetchProvinceSummary)
</script>