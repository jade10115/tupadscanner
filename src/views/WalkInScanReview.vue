<template>
  <div v-if="modelValue" class="fixed inset-0 z-[60] bg-slate-950/70 flex items-center justify-center p-2 sm:p-4">
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-[1600px] h-[94vh] flex flex-col overflow-hidden border border-slate-200">
      <!-- Header -->
      <div class="bg-teal-800 text-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
        <div class="min-w-0">
          <h3 class="font-extrabold text-base">Scan PDF &rarr; Add to LOB</h3>
          <p class="text-[11px] text-teal-100 truncate">{{ project?.project_name }}</p>
        </div>
        <button @click="requestClose" class="text-teal-100 hover:text-white font-bold text-2xl leading-none cursor-pointer">&times;</button>
      </div>

      <!-- STAGE 1: UPLOAD -->
      <div v-if="stage === 'upload'" class="flex-1 overflow-y-auto p-6">
        <div class="max-w-2xl mx-auto space-y-4">
          <label
            @dragover.prevent="dragOver = true"
            @dragleave.prevent="dragOver = false"
            @drop.prevent="onDrop"
            :class="dragOver ? 'border-teal-500 bg-teal-50' : 'border-slate-300 bg-slate-50'"
            class="block border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition"
          >
            <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" class="hidden" @change="onFilesPicked" />
            <p class="text-3xl mb-2">📄</p>
            <p class="text-sm font-extrabold text-slate-800">Drop scanned PDF(s) here, or click to browse</p>
            <p class="text-xs text-slate-500 mt-1">PDF, JPG or PNG &bull; one form per page</p>
          </label>

          <div v-if="files.length" class="border border-slate-200 rounded-xl divide-y divide-slate-200">
            <div v-for="(f, i) in files" :key="f.name + i" class="px-3.5 py-2 flex items-center justify-between text-xs">
              <span class="font-semibold text-slate-800 truncate">{{ f.name }}</span>
              <span class="flex items-center gap-3 shrink-0">
                <span class="text-slate-500">{{ (f.size / 1024 / 1024).toFixed(2) }} MB</span>
                <button @click="files.splice(i, 1)" class="text-rose-600 font-bold cursor-pointer">Remove</button>
              </span>
            </div>
          </div>

          <div v-if="scanErrors.length" class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
            <p v-for="(e, i) in scanErrors" :key="i">&bull; {{ e }}</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              @click="startManual"
              :disabled="files.length === 0 || preparing"
              class="py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-sm cursor-pointer disabled:opacity-40"
            >
              {{ preparing ? 'Preparing...' : '⌨ Enter Manually (free)' }}
            </button>
            <button
              @click="startScan"
              :disabled="files.length === 0 || preparing"
              class="py-3 rounded-xl bg-white border-2 border-teal-700 text-teal-800 hover:bg-teal-50 font-extrabold text-sm cursor-pointer disabled:opacity-40"
            >
              🤖 Read Handwriting (AI)
            </button>
          </div>

          <div class="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-[11px] text-teal-900 space-y-1">
            <p class="font-extrabold">Enter Manually (free, nothing leaves this system)</p>
            <p>Each PDF page becomes a blank record. Type the fields while the scanned page is shown beside them. Age, contact number, required fields and duplicates are checked for you.</p>
            <p class="font-extrabold pt-1">Read Handwriting (AI)</p>
            <p>Needs an AI reader API key configured on the server (GEMINI_API_KEY). If it is not set up, use manual entry.</p>
          </div>

          <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 space-y-1">
            <p class="font-extrabold">For best results</p>
            <p>&bull; Scan at 300 DPI, black &amp; white or grayscale, pages straight and uncropped.</p>
            <p>&bull; Nothing is saved until you tick &ldquo;Verified against scan&rdquo; and click Save.</p>
          </div>
        </div>
      </div>

      <!-- STAGE 2: SCANNING (AI) -->
      <div v-else-if="stage === 'scanning'" class="flex-1 flex items-center justify-center p-6">
        <div class="w-full max-w-lg text-center space-y-4">
          <p class="text-sm font-extrabold text-slate-800">Reading handwriting...</p>
          <div class="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all"
                 :style="{ width: progress.total ? (progress.done / progress.total) * 100 + '%' : '5%' }"></div>
          </div>
          <p class="text-xs text-slate-500">{{ progress.done }} / {{ progress.total || '?' }} pages &bull; {{ progress.label }}</p>
          <button @click="cancelRequested = true" :disabled="cancelRequested"
                  class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer disabled:opacity-50">
            {{ cancelRequested ? 'Stopping after this batch...' : 'Stop' }}
          </button>
        </div>
      </div>

      <!-- STAGE 3: REVIEW / ENTRY -->
      <template v-else>
        <div v-if="scanErrors.length" class="px-4 py-2 bg-amber-50 border-b border-amber-200 text-[11px] text-amber-900 shrink-0">
          <b>{{ scanErrors.length }} problem(s):</b>
          <span v-for="(e, i) in scanErrors" :key="i" class="block">&bull; {{ e }}</span>
        </div>
        <div v-if="manualMode" class="px-4 py-2 bg-teal-50 border-b border-teal-200 text-[11px] text-teal-900 shrink-0">
          <b>Manual entry:</b> type each form's details while viewing the scanned page on the right. Use &ldquo;Skip this page&rdquo; for blank pages.
        </div>

        <div class="flex-1 min-h-0 flex flex-col lg:flex-row">
          <!-- LIST -->
          <aside class="lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col max-h-56 lg:max-h-none">
            <div class="p-3 border-b border-slate-200 space-y-2 bg-slate-50">
              <div class="grid grid-cols-3 gap-1.5 text-center text-[10px] font-extrabold">
                <span class="rounded-lg bg-emerald-100 text-emerald-800 py-1">{{ counts.ready }} ready</span>
                <span class="rounded-lg bg-amber-100 text-amber-800 py-1">{{ counts.review }} check</span>
                <span class="rounded-lg bg-rose-100 text-rose-800 py-1">{{ counts.error }} to fill</span>
              </div>
              <select v-model="filterMode" class="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-bold bg-white">
                <option value="all">Show all ({{ drafts.length }})</option>
                <option value="attention">Needs attention only</option>
                <option value="ready">Ready only</option>
              </select>
              <p v-if="blankSkipped" class="text-[10px] text-slate-500">{{ blankSkipped }} blank page(s) skipped.</p>
            </div>
            <div class="flex-1 overflow-y-auto divide-y divide-slate-100">
              <button
                v-for="d in visibleDrafts"
                :key="d.uid"
                @click="selectedUid = d.uid"
                :class="d.uid === selectedUid ? 'bg-teal-50' : 'hover:bg-slate-50'"
                class="w-full text-left px-3 py-2.5 flex items-start gap-2 cursor-pointer"
              >
                <span :class="statusDot(d)" class="mt-1 w-2.5 h-2.5 rounded-full shrink-0"></span>
                <span class="min-w-0 flex-1">
                  <span class="block text-xs font-bold text-slate-900 truncate">
                    <template v-if="d.data.last_name || d.data.first_name">
                      {{ d.data.last_name || '(no last name)' }}, {{ d.data.first_name || '(no first name)' }}
                    </template>
                    <template v-else>(Page {{ d.page }} &mdash; not filled)</template>
                  </span>
                  <span class="block text-[10px] text-slate-500 truncate">p.{{ d.page }} &bull; {{ d.source }}</span>
                </span>
                <span v-if="d.include" class="text-[10px] font-extrabold text-teal-700">✓</span>
              </button>
              <p v-if="visibleDrafts.length === 0" class="p-4 text-center text-xs text-slate-400">Nothing to show.</p>
            </div>
          </aside>

          <!-- EDITOR + PREVIEW -->
          <div class="flex-1 min-w-0 min-h-0 flex flex-col xl:flex-row">
            <section v-if="sel" class="flex-1 min-w-0 overflow-y-auto p-4 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                  <button @click="step(-1)" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold cursor-pointer">&larr; Prev</button>
                  <button @click="step(1)" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold cursor-pointer">Next &rarr;</button>
                  <button @click="removeDraft(sel)" class="px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer">Skip this page</button>
                  <span class="text-[11px] font-bold text-slate-500">Page {{ sel.page }} &bull; {{ sel.source }}</span>
                </div>
                <label class="inline-flex items-center gap-2 text-xs font-extrabold px-3 py-1.5 rounded-lg border"
                       :class="statusOf(sel) === 'error' ? 'border-rose-200 bg-rose-50 text-rose-400' : 'border-teal-300 bg-teal-50 text-teal-900 cursor-pointer'">
                  <input type="checkbox" v-model="sel.include" :disabled="statusOf(sel) === 'error'" class="rounded text-teal-600" />
                  Verified against scan &mdash; include
                </label>
              </div>

              <div v-if="sel.issues.length" class="rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs overflow-hidden">
                <div v-for="(iss, i) in sel.issues" :key="i"
                     :class="iss.level === 'error' ? 'bg-rose-50 text-rose-800' : 'bg-amber-50 text-amber-900'"
                     class="px-3 py-1.5 flex gap-2">
                  <b class="shrink-0">{{ iss.level === 'error' ? 'Fix' : 'Check' }} &middot; {{ labelOf(iss.field) }}:</b>
                  <span>{{ iss.message }}</span>
                </div>
              </div>
              <div v-else class="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs px-3 py-2 font-bold">
                No problems detected. Still compare the fields with the scan before including.
              </div>

              <div v-for="g in fieldGroups" :key="g.title" class="rounded-xl border border-slate-200 p-3">
                <p class="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">{{ g.title }}</p>
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <LocationPicker
                    v-if="g.title === 'Address'"
                    :data="sel.data"
                    :class-for="locClass"
                    :district-choices="allowedDistricts"
                    @edit="onLocEdit"
                  />
                  <template v-else>
                  <div v-for="f in g.fields" :key="f.key" :class="f.wide ? 'col-span-2' : ''">
                    <label class="block text-[11px] font-bold text-slate-600 mb-0.5">{{ f.label }}</label>
                    <select
                      v-if="f.options"
                      :value="sel.data[f.key]"
                      @change="onEdit(sel, f.key, evVal($event), false)"
                      :class="fieldClass(sel, f.key)"
                      class="w-full border rounded-lg px-2.5 py-1.5 text-xs bg-white"
                    >
                      <option value="">&mdash;</option>
                      <option v-for="o in f.options" :key="o" :value="o">{{ o }}</option>
                    </select>
                    <input
                      v-else
                      :type="f.type || 'text'"
                      :value="sel.data[f.key]"
                      :readonly="f.readonly"
                      @input="onEdit(sel, f.key, evVal($event), !f.type)"
                      :class="[fieldClass(sel, f.key), f.readonly ? 'bg-slate-100' : 'bg-white', f.mono ? 'font-mono' : '']"
                      class="w-full border rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  </template>
                </div>
              </div>
            </section>
            <section v-else class="flex-1 flex items-center justify-center text-xs text-slate-400">Select a form from the list.</section>

            <!-- Scan preview -->
            <section v-if="sel" class="xl:w-[42%] shrink-0 border-t xl:border-t-0 xl:border-l border-slate-200 bg-slate-100 flex flex-col min-h-[340px]">
              <div class="px-3 py-1.5 bg-slate-200 text-[11px] font-bold text-slate-700 flex items-center justify-between">
                <span>Scanned page {{ sel.page }}</span>
                <a :href="previewSrc(sel)" target="_blank" class="text-teal-800 underline">Open in new tab</a>
              </div>
              <iframe v-if="sel.preview.kind === 'pdf'" :key="sel.uid" :src="previewSrc(sel)" class="flex-1 w-full bg-white"></iframe>
              <div v-else class="flex-1 overflow-auto bg-white">
                <img :src="sel.preview.url" class="w-full" alt="Scanned form" />
              </div>
            </section>
          </div>
        </div>

        <!-- Footer -->
        <div class="shrink-0 border-t border-slate-200 bg-slate-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <button @click="includeAllReady" class="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold cursor-pointer">Tick all &ldquo;ready&rdquo;</button>
            <button @click="restart" class="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold cursor-pointer">Add more files</button>
          </div>
          <button
            @click="saveApproved"
            :disabled="saving || counts.selected === 0"
            class="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs cursor-pointer disabled:opacity-40"
          >
            {{ saving ? 'Saving...' : `Save ${counts.selected} approved beneficiar${counts.selected === 1 ? 'y' : 'ies'}` }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onBeforeUnmount } from 'vue'
import Swal from 'sweetalert2'
import { PDFDocument } from 'pdf-lib'
import { api } from '../stores/auth'
import LocationPicker from '../components/LocationPicker.vue'

const props = defineProps<{ modelValue: boolean; project: any | null }>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'saved', payload: { saved: number }): void
}>()

interface Issue { field: string; level: 'error' | 'warn'; message: string }
interface Draft {
  uid: string
  source: string
  page: number
  form_code: string
  include: boolean
  manual: boolean
  data: Record<string, any>
  issues: Issue[]
  preview: { kind: 'pdf' | 'image'; url: string; page: number }
}
interface Job {
  blob: Blob
  fileName: string
  source: string
  offset: number
  count: number
  kind: 'pdf' | 'image'
  url: string
}
interface FieldDef {
  key: string
  label: string
  type?: string
  options?: string[]
  wide?: boolean
  readonly?: boolean
  mono?: boolean
}

const BATCH_PAGES = 3

const ID_TYPES = ['NATIONAL ID', "VOTER'S ID", 'SENIOR ID', 'BARANGAY ID', "DRIVER'S LICENSE", 'PHILHEALTH', 'POSTAL ID', 'UMID', 'OTHERS']

const fieldGroups: { title: string; fields: FieldDef[] }[] = [
  {
    title: 'Name',
    fields: [
      { key: 'last_name', label: 'Last Name' },
      { key: 'first_name', label: 'First Name' },
      { key: 'middle_name', label: 'Middle Name' },
      { key: 'extension_name', label: 'Extension' },
    ],
  },
  {
    title: 'Personal',
    fields: [
      { key: 'birthdate', label: 'Birthdate', type: 'date' },
      { key: 'age', label: 'Age (auto)', readonly: true, type: 'text', mono: true },
      { key: 'sex', label: 'Sex', options: ['MALE', 'FEMALE'] },
      { key: 'civil_status', label: 'Civil Status', options: ['SINGLE', 'MARRIED', 'WIDOW', 'SEPARATED'] },
      { key: 'occupation', label: 'Occupation' },
      { key: 'avg_monthly_income', label: 'Avg. Monthly Income', type: 'number', mono: true },
    ],
  },
  {
    title: 'Address',
    fields: [
      { key: 'barangay', label: 'Barangay' },
      { key: 'city_municipality', label: 'City / Municipality' },
      { key: 'province', label: 'Province' },
      { key: 'district', label: 'District' },
    ],
  },
  {
    title: 'ID & Contact',
    fields: [
      { key: 'id_type', label: 'Type of ID', options: ID_TYPES },
      { key: 'id_number', label: 'ID Number', mono: true },
      { key: 'contact_number', label: 'Contact No.', type: 'tel', mono: true },
      { key: 'epayment_account', label: 'E-payment / Account No.', type: 'tel', mono: true },
    ],
  },
  {
    title: 'Program',
    fields: [
      { key: 'beneficiary_type', label: 'Type of Beneficiary', options: ['UNDEREMPLOYED', 'SELF-EMPLOYED', 'DISPLACED', 'OTHERS', 'TUPAD'] },
      { key: 'is_4ps', label: '4Ps Beneficiary', options: ['YES', 'NO'] },
      { key: 'exited_4ps', label: '4Ps Exited', options: ['YES', 'NO', 'N/A'] },
      { key: 'interested_wage_employment', label: 'Interested in Wage/Self-Employment', options: ['YES', 'NO'] },
      { key: 'dependent_name', label: 'Name of 1 Dependent', wide: true },
      { key: 'skills_training', label: 'Skills Training Needed', wide: true },
    ],
  },
]

const labelMap: Record<string, string> = { _form: 'Form code', _note: 'Reader note', target: 'Project target' }
fieldGroups.forEach((g) => g.fields.forEach((f) => (labelMap[f.key] = f.label)))
const labelOf = (key: string) => labelMap[key] || key

// ---- state ----
const stage = ref<'upload' | 'scanning' | 'review'>('upload')
const files = ref<File[]>([])
const dragOver = ref(false)
const preparing = ref(false)
const progress = reactive({ done: 0, total: 0, label: '' })
const scanErrors = ref<string[]>([])
const cancelRequested = ref(false)
const drafts = ref<Draft[]>([])
const selectedUid = ref<string | null>(null)
const filterMode = ref<'all' | 'attention' | 'ready'>('all')
const saving = ref(false)
const blankSkipped = ref(0)
let objectUrls: string[] = []

// ---- helpers ----
const evVal = (e: Event) => (e.target as HTMLInputElement | HTMLSelectElement).value
const makeUid = () => `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
const isPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name)

const calcAge = (iso: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '')
  if (!m) return ''
  const b = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  const t = new Date()
  let a = t.getFullYear() - b.getFullYear()
  const md = t.getMonth() - b.getMonth()
  if (md < 0 || (md === 0 && t.getDate() < b.getDate())) a--
  return a >= 0 && a < 130 ? String(a) : ''
}

const statusOf = (d: Draft): 'error' | 'review' | 'ready' =>
  d.issues.some((i) => i.level === 'error') ? 'error' : d.issues.length ? 'review' : 'ready'

const statusDot = (d: Draft) => {
  const s = statusOf(d)
  return s === 'error' ? 'bg-rose-500' : s === 'review' ? 'bg-amber-400' : 'bg-emerald-500'
}

const issueFor = (d: Draft, key: string) => {
  const list = d.issues.filter((i) => i.field === key)
  if (list.some((i) => i.level === 'error')) return 'error'
  if (list.length) return 'warn'
  return ''
}
const fieldClass = (d: Draft, key: string) => {
  const s = issueFor(d, key)
  return s === 'error'
    ? 'border-rose-400 ring-2 ring-rose-200'
    : s === 'warn'
      ? 'border-amber-400 ring-2 ring-amber-200'
      : 'border-slate-300'
}

const previewSrc = (d: Draft) =>
  d.preview.kind === 'pdf' ? `${d.preview.url}#page=${d.preview.page}&view=FitH&toolbar=0&navpanes=0` : d.preview.url

// Manual-entry validation (mirrors the server's required fields)
const clientIssues = (d: Draft): Issue[] => {
  const x = d.data
  const out: Issue[] = []
  const err = (field: string, message: string) => out.push({ field, level: 'error', message })
  const warn = (field: string, message: string) => out.push({ field, level: 'warn', message })

  if (!x.last_name) err('last_name', 'Last name is required.')
  if (!x.first_name) err('first_name', 'First name is required.')

  if (!x.birthdate) {
    err('birthdate', 'Birthdate is required.')
  } else if (!x.age) {
    err('birthdate', 'Birthdate is not a valid past date.')
  } else {
    const a = Number(x.age)
    if (a < 15 || a > 110) err('birthdate', `Age computes to ${a}, which is outside the allowed range. Check the year.`)
    else if (a < 18) warn('birthdate', `Age computes to ${a}. Confirm the beneficiary meets the minimum age.`)
  }

  if (!x.sex) err('sex', 'Select sex.')
  if (!x.civil_status) err('civil_status', 'Select civil status.')
  if (!x.barangay) err('barangay', 'Barangay is required.')
  if (!x.city_municipality) err('city_municipality', 'City / municipality is required.')
  if (!x.province) err('province', 'Province is required.')
  if (!x.id_type) err('id_type', 'Select the type of ID.')
  if (!x.id_number) err('id_number', 'ID number is required.')
  if (!x.dependent_name) err('dependent_name', 'Dependent name is required (GSIS micro-insurance).')
  if (x.contact_number && !/^09\d{9}$/.test(String(x.contact_number))) {
    warn('contact_number', 'Expected 11 digits starting with 09.')
  }
  if (x.id_type === 'NATIONAL ID' && x.id_number && String(x.id_number).replace(/\D/g, '').length !== 16) {
    warn('id_number', 'National ID numbers have 16 digits.')
  }
  return out
}

// ---- computed ----
const sel = computed(() => drafts.value.find((d) => d.uid === selectedUid.value) || null)
const manualMode = computed(() => drafts.value.length > 0 && drafts.value.every((d) => d.manual))

const visibleDrafts = computed(() =>
  drafts.value.filter((d) => {
    const s = statusOf(d)
    if (filterMode.value === 'attention') return s !== 'ready'
    if (filterMode.value === 'ready') return s === 'ready'
    return true
  })
)

const counts = computed(() => {
  let ready = 0, review = 0, error = 0, selected = 0
  for (const d of drafts.value) {
    const s = statusOf(d)
    if (s === 'ready') ready++
    else if (s === 'review') review++
    else error++
    if (d.include && s !== 'error') selected++
  }
  return { ready, review, error, selected }
})

// ---- upload handling ----
const addFiles = (list: FileList | File[]) => {
  const ok = Array.from(list).filter((f) => isPdf(f) || /\.(jpe?g|png)$/i.test(f.name))
  files.value = [...files.value, ...ok]
}
const onFilesPicked = (e: Event) => {
  const input = e.target as HTMLInputElement
  if (input.files) addFiles(input.files)
  input.value = ''
}
const onDrop = (e: DragEvent) => {
  dragOver.value = false
  if (e.dataTransfer?.files) addFiles(e.dataTransfer.files)
}

// ---------------------------------------------------------------------
// MANUAL ENTRY (free, no API key, nothing leaves this system)
// ---------------------------------------------------------------------
// Project coverage: lgu = one municipality, province = any LGU in the province, region = any LGU in Region VIII
const scope = computed<string>(() => String(props.project?.location_scope ?? 'lgu'))
// districts a "district" project covers, e.g. ['2ND'] or ['1ST', '2ND']
const allowedDistricts = computed<string[]>(() =>
  scope.value === 'district'
    ? String(props.project?.district ?? '').split(',').map((d) => d.trim().toUpperCase()).filter(Boolean)
    : []
)

const blankData = (): Record<string, any> => ({
  last_name: '', first_name: '', middle_name: '', extension_name: '',
  birthdate: '', age: '', sex: '', civil_status: '', occupation: '', avg_monthly_income: '',
  barangay: '',
  city_municipality: scope.value === 'lgu' ? String(props.project?.location ?? '').toUpperCase() : '',
  province: scope.value === 'region' ? '' : String(props.project?.province ?? '').toUpperCase(),
  district:
    scope.value === 'lgu'
      ? String(props.project?.district ?? '').toUpperCase()
      : allowedDistricts.value.length === 1
        ? (allowedDistricts.value[0] ?? '')
        : '',
  id_type: '', id_number: '', contact_number: '', epayment_account: '',
  beneficiary_type: '', is_4ps: '', exited_4ps: '',
  dependent_name: '', interested_wage_employment: '', skills_training: '',
})

const startManual = async () => {
  if (!props.project || files.value.length === 0) return
  preparing.value = true
  scanErrors.value = []

  for (const f of files.value) {
    try {
      const url = URL.createObjectURL(f)
      objectUrls.push(url)
      let pages = 1
      if (isPdf(f)) {
        const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true })
        pages = doc.getPageCount()
      }
      for (let p = 1; p <= pages; p++) {
        const d: Draft = {
          uid: makeUid(),
          source: f.name,
          page: p,
          form_code: '',
          include: false,
          manual: true,
          data: blankData(),
          issues: [],
          preview: { kind: isPdf(f) ? 'pdf' : 'image', url, page: p },
        }
        d.issues = clientIssues(d)
        drafts.value.push(d)
      }
    } catch (e) {
      scanErrors.value.push(`${f.name}: could not be opened (password-protected or damaged file?).`)
    }
  }

  files.value = []
  preparing.value = false
  if (drafts.value.length) {
    stage.value = 'review'
    selectedUid.value = drafts.value[0]?.uid ?? null
  } else if (!scanErrors.value.length) {
    scanErrors.value.push('No pages were found in the uploaded file(s).')
  }
}

// ---------------------------------------------------------------------
// AI READING (needs a reader API key configured on the server)
// ---------------------------------------------------------------------
const splitPdf = async (file: File): Promise<Job[]> => {
  const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true })
  const total = src.getPageCount()
  const base = file.name.replace(/\.pdf$/i, '')
  const jobs: Job[] = []
  for (let i = 0; i < total; i += BATCH_PAGES) {
    const out = await PDFDocument.create()
    const idx = Array.from({ length: Math.min(BATCH_PAGES, total - i) }, (_, k) => i + k)
    const pages = await out.copyPages(src, idx)
    pages.forEach((p) => out.addPage(p))
    const bytes = await out.save()
    jobs.push({
      blob: new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' }),
      fileName: `${base}_p${i + 1}-${i + idx.length}.pdf`,
      source: file.name,
      offset: i,
      count: idx.length,
      kind: 'pdf',
      url: '',
    })
  }
  return jobs
}

const scanOne = async (job: Job) => {
  const fd = new FormData()
  fd.append('scan_file', job.blob, job.fileName)
  fd.append('page_offset', String(job.offset))
  let lastErr: any = null
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await api.post(`/projects/${props.project!.id}/scan-forms`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300000,
      })
      return res.data
    } catch (err: any) {
      lastErr = err
      const st = err.response?.status
      if (st && st >= 400 && st < 500 && st !== 429) break
      if (st === 500 && String(err.response?.data?.message || '').includes('not configured')) break
    }
  }
  throw lastErr
}

const toDraft = (f: any, job: Job): Draft => ({
  uid: makeUid(),
  source: job.source,
  page: f.page,
  form_code: f.form_code || '',
  include: (f.issues || []).length === 0,
  manual: false,
  data: { ...(f.data || {}) },
  issues: f.issues || [],
  preview: { kind: job.kind, url: job.url, page: Math.max(1, f.page - job.offset) },
})

const startScan = async () => {
  if (!props.project || files.value.length === 0) return
  stage.value = 'scanning'
  cancelRequested.value = false
  scanErrors.value = []
  blankSkipped.value = 0
  progress.done = 0
  progress.total = 0
  progress.label = 'Preparing pages...'

  const jobs: Job[] = []
  for (const f of files.value) {
    try {
      if (isPdf(f)) {
        jobs.push(...(await splitPdf(f)))
      } else {
        jobs.push({ blob: f, fileName: f.name, source: f.name, offset: 0, count: 1, kind: 'image', url: '' })
      }
    } catch (e) {
      scanErrors.value.push(`${f.name}: could not be opened (password-protected or damaged PDF?).`)
    }
  }
  progress.total = jobs.reduce((s, j) => s + j.count, 0)

  for (const job of jobs) {
    if (cancelRequested.value) break
    job.url = URL.createObjectURL(job.blob)
    objectUrls.push(job.url)
    progress.label = `${job.source}, pages ${job.offset + 1}-${job.offset + job.count}`
    try {
      const data = await scanOne(job)
      blankSkipped.value += data.blank_pages || 0
      for (const f of data.forms || []) drafts.value.push(toDraft(f, job))
    } catch (err: any) {
      const msg: string = err.response?.data?.message || err.message || 'scan failed'
      if (msg.includes('not configured')) {
        scanErrors.value.push('The AI reader is not set up on the server (no API key). Use "Enter Manually (free)" instead.')
        break
      }
      scanErrors.value.push(`${job.source} pages ${job.offset + 1}-${job.offset + job.count}: ${msg}`)
    }
    progress.done += job.count
  }

  if (drafts.value.length) {
    files.value = []
    stage.value = 'review'
    const first = drafts.value.find((d) => statusOf(d) !== 'ready') ?? drafts.value[0]
    if (first) selectedUid.value = first.uid
  } else {
    stage.value = 'upload'
    if (!scanErrors.value.length) scanErrors.value.push('No filled forms were found in the uploaded file(s).')
  }
}

// ---- review actions ----
const onEdit = (d: Draft, key: string, raw: string, upper: boolean) => {
  let v = upper ? raw.toUpperCase() : raw
  if (key === 'contact_number') v = v.replace(/\D/g, '')
  d.data[key] = v

  if (key === 'birthdate') {
    d.data.age = calcAge(v)
  }

  if (d.manual) {
    d.issues = clientIssues(d)
    if (statusOf(d) === 'error') d.include = false
  } else {
    d.issues = d.issues.filter((i) => i.field !== key)
    if (key === 'birthdate') d.issues = d.issues.filter((i) => i.field !== 'age')
  }
}

// location dropdowns (province -> LGU -> barangay -> district)
const locClass = (key: string) => (sel.value ? fieldClass(sel.value, key) : 'border-slate-300')
const onLocEdit = (key: string, value: string) => {
  if (sel.value) onEdit(sel.value, key, value, false)
}

const step = (dir: number) => {
  const list = visibleDrafts.value
  if (!list.length) return
  const i = list.findIndex((d) => d.uid === selectedUid.value)
  const next = list[(i + dir + list.length) % list.length]
  if (next) selectedUid.value = next.uid
}

const removeDraft = (d: Draft) => {
  const idx = drafts.value.findIndex((x) => x.uid === d.uid)
  if (idx === -1) return
  drafts.value.splice(idx, 1)
  if (drafts.value.length === 0) {
    stage.value = 'upload'
    selectedUid.value = null
    return
  }
  const nx = drafts.value[Math.min(idx, drafts.value.length - 1)]
  if (nx) selectedUid.value = nx.uid
}

const includeAllReady = () => {
  drafts.value.forEach((d) => {
    if (statusOf(d) === 'ready') d.include = true
  })
}

const saveApproved = async () => {
  if (!props.project) return
  const chosen = drafts.value.filter((d) => d.include && statusOf(d) !== 'error')
  if (!chosen.length) return

  const ok = await Swal.fire({
    title: `Save ${chosen.length} beneficiar${chosen.length === 1 ? 'y' : 'ies'}?`,
    text: 'They will be added to this project. Make sure each one was compared with its scanned form.',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Save',
    confirmButtonColor: '#0d9488',
  })
  if (!ok.isConfirmed) return

  saving.value = true
  const savedUids = new Set<string>()
  const failedMap = new Map<string, Record<string, string>>()
  let fatal = ''

  try {
    for (let i = 0; i < chosen.length; i += 100) {
      const slice = chosen.slice(i, i + 100)
      const res = await api.post(`/projects/${props.project.id}/beneficiaries/bulk-store`, {
        records: slice.map((d) => ({ uid: d.uid, ...d.data })),
      })
      const failed = new Map<string, Record<string, string>>(
        (res.data.failed || []).map((f: any) => [f.uid, f.errors])
      )
      slice.forEach((d) => {
        if (failed.has(d.uid)) failedMap.set(d.uid, failed.get(d.uid) as Record<string, string>)
        else savedUids.add(d.uid)
      })
    }
  } catch (err: any) {
    fatal = err.response?.data?.message || 'Failed to save beneficiaries.'
  }

  drafts.value = drafts.value.filter((d) => !savedUids.has(d.uid))
  drafts.value.forEach((d) => {
    const errs = failedMap.get(d.uid)
    if (errs) {
      d.include = false
      d.issues = Object.entries(errs).map(([field, message]) => ({
        field: field.replace(/^records\.\d+\./, ''),
        level: 'error' as const,
        message: String(message),
      }))
    }
  })
  saving.value = false

  if (savedUids.size) emit('saved', { saved: savedUids.size })

  if (fatal) {
    Swal.fire('Save Failed', fatal, 'error')
  } else if (failedMap.size) {
    Swal.fire('Partly saved', `${savedUids.size} saved. ${failedMap.size} need fixing; they are marked in red.`, 'warning')
  }

  if (drafts.value.length === 0) {
    cleanup()
    emit('update:modelValue', false)
  } else if (!drafts.value.some((d) => d.uid === selectedUid.value)) {
    selectedUid.value = drafts.value[0]?.uid ?? null
  }
}

// ---- lifecycle ----
const cleanup = () => {
  objectUrls.forEach((u) => URL.revokeObjectURL(u))
  objectUrls = []
  drafts.value = []
  files.value = []
  scanErrors.value = []
  selectedUid.value = null
  stage.value = 'upload'
  filterMode.value = 'all'
  blankSkipped.value = 0
  preparing.value = false
}

const restart = () => {
  stage.value = 'upload'
}

const requestClose = async () => {
  if (stage.value === 'scanning') {
    cancelRequested.value = true
    return
  }
  if (drafts.value.length) {
    const r = await Swal.fire({
      title: 'Discard unsaved forms?',
      text: `${drafts.value.length} form(s) have not been saved.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      confirmButtonText: 'Discard',
    })
    if (!r.isConfirmed) return
  }
  cleanup()
  emit('update:modelValue', false)
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) cleanup()
  }
)

onBeforeUnmount(() => objectUrls.forEach((u) => URL.revokeObjectURL(u)))
</script>