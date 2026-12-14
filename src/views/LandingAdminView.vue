<template>
  <AppLayout>
    <div class="p-3 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-[1400px] mx-auto">
      <!-- Header -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="h-1.5 w-full bg-gradient-to-r from-blue-900 via-indigo-600 to-amber-500"></div>
        <div class="p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-widest text-blue-800">Admin &bull; Public Website</span>
            <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">Landing Page Editor</h1>
            <p class="text-xs sm:text-sm text-slate-500 mt-0.5">Update the news slideshow, updates, job posts, programs, flagship, offices and the org chart shown on the public page.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <a href="/home" target="_blank" class="px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold">Preview public page ↗</a>
            <button type="button" @click="openCreate" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm cursor-pointer">
              + Add {{ TYPES[activeType].label }}
            </button>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-2 overflow-x-auto">
        <div class="flex gap-1.5 min-w-max">
          <button
            v-for="t in typeKeys"
            :key="t"
            type="button"
            @click="activeType = t"
            :class="activeType === t ? 'bg-blue-900 text-white shadow' : 'text-slate-700 hover:bg-slate-100'"
            class="px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer"
          >
            {{ TYPES[t].plural }}
            <span :class="activeType === t ? 'bg-white/20' : 'bg-slate-200'" class="ml-1 px-1.5 py-0.5 rounded-md text-[10px]">{{ countOf(t) }}</span>
          </button>
        </div>
      </div>

      <p v-if="TYPES[activeType].tip" class="text-xs text-slate-600 bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5">💡 {{ TYPES[activeType].tip }}</p>

      <!-- List -->
      <div v-if="loading" class="bg-white rounded-2xl p-10 text-center text-xs text-slate-500 border border-slate-200">Loading...</div>
      <div v-else-if="visibleItems.length === 0" class="bg-white rounded-2xl p-10 text-center text-sm text-slate-500 border border-dashed border-slate-300">
        Nothing here yet. Click <b>+ Add {{ TYPES[activeType].label }}</b> to create one.
      </div>
      <div v-else class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <article
          v-for="it in visibleItems"
          :key="it.id"
          :class="it.is_published ? 'border-slate-200' : 'border-dashed border-slate-300 opacity-70'"
          class="bg-white rounded-2xl border shadow-sm p-4 flex flex-col gap-2"
        >
          <div class="flex items-start gap-3">
            <img v-if="it.image_url" :src="it.image_url" alt="" class="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200" />
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-1.5 mb-1">
                <span :class="it.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'" class="px-2 py-0.5 rounded text-[10px] font-extrabold">{{ it.is_published ? 'Published' : 'Hidden' }}</span>
                <span v-if="activeType === 'program' && it.meta?.outcome" class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-extrabold">{{ it.meta.outcome }}</span>
                <span v-if="it.published_at" class="text-[10px] font-semibold text-slate-500">{{ it.published_at }}</span>
                <span class="text-[10px] font-mono text-slate-400">#{{ it.sort_order }}</span>
              </div>
              <h3 class="text-sm font-extrabold text-slate-900 leading-snug break-words">{{ it.title }}</h3>
              <p v-if="it.subtitle" class="text-[11px] font-semibold text-blue-800 break-words">{{ it.subtitle }}</p>
              <p v-if="activeType === 'staff'" class="text-[11px] text-slate-500">Reports to: {{ parentName(it) }}</p>
              <p v-if="activeType === 'job' && it.meta?.deadline" class="text-[11px] text-slate-500">Deadline: {{ it.meta.deadline }}</p>
              <p v-if="activeType === 'office' && it.meta?.lat" class="text-[11px] text-slate-500">📍 {{ it.meta.lat }}, {{ it.meta.lng }}</p>
            </div>
          </div>
          <div class="flex flex-wrap gap-1.5 pt-1 mt-auto">
            <button type="button" @click="openEdit(it)" class="px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-[11px] font-bold cursor-pointer">Edit</button>
            <button type="button" @click="toggle(it)" class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-bold cursor-pointer">{{ it.is_published ? 'Hide' : 'Publish' }}</button>
            <button type="button" @click="remove(it)" class="px-3 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 text-[11px] font-bold cursor-pointer ml-auto">Delete</button>
          </div>
        </article>
      </div>
    </div>

    <!-- Editor modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4" @mousedown.self="closeModal">
        <form @submit.prevent="save" class="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[94dvh] flex flex-col overflow-hidden">
          <div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
            <h3 class="text-base font-extrabold text-slate-900">{{ form.id ? 'Edit' : 'New' }} {{ cfg.label }}</h3>
            <button type="button" @click="closeModal" aria-label="Close" class="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div class="p-5 space-y-4 overflow-y-auto">
            <div>
              <label class="lbl">{{ cfg.titleLabel }} *</label>
              <input v-model.trim="form.title" required maxlength="255" type="text" class="inp" />
            </div>

            <div v-if="cfg.subtitleLabel">
              <label class="lbl">{{ cfg.subtitleLabel }}</label>
              <input v-model.trim="form.subtitle" maxlength="255" type="text" class="inp" />
            </div>

            <div v-if="cfg.bodyLabel">
              <label class="lbl">{{ cfg.bodyLabel }}</label>
              <textarea v-model="form.body" rows="5" class="inp"></textarea>
            </div>

            <!-- type-specific fields -->
            <div v-for="f in cfg.fields" :key="f.key">
              <label class="lbl">{{ f.label }}</label>

              <select v-if="f.kind === 'select'" v-model="meta[f.key]" class="inp">
                <option v-for="o in f.options" :key="o.value" :value="o.value">{{ o.label }}</option>
              </select>

              <select v-else-if="f.kind === 'parent'" v-model="meta[f.key]" class="inp">
                <option :value="null">— Top of the chart (no one above) —</option>
                <option v-for="p in parentChoices" :key="p.id" :value="p.id">{{ p.title }}{{ p.subtitle ? ' — ' + p.subtitle : '' }}</option>
              </select>

              <textarea v-else-if="f.kind === 'lines'" v-model="linesText[f.key]" rows="4" :placeholder="f.placeholder" class="inp"></textarea>
              <textarea v-else-if="f.kind === 'textarea'" v-model="meta[f.key]" rows="3" :placeholder="f.placeholder" class="inp"></textarea>

              <input v-else-if="f.kind === 'number'" v-model.number="meta[f.key]" type="number" step="any" :placeholder="f.placeholder" class="inp" />
              <input v-else-if="f.kind === 'date'" v-model="meta[f.key]" type="date" class="inp" />
              <input v-else v-model.trim="meta[f.key]" type="text" :placeholder="f.placeholder" class="inp" />

              <p v-if="f.help" class="mt-1 text-[11px] text-slate-500">{{ f.help }}</p>
            </div>

            <div v-if="cfg.showLink">
              <label class="lbl">{{ cfg.linkLabel || 'Link (optional)' }}</label>
              <input v-model.trim="form.link_url" type="url" placeholder="https://..." class="inp" />
            </div>

            <!-- image -->
            <div v-if="cfg.showImage">
              <label class="lbl">{{ cfg.imageLabel || 'Photo (optional)' }}</label>
              <div class="flex items-start gap-3">
                <div class="w-24 h-24 shrink-0 rounded-xl border border-slate-300 bg-slate-50 overflow-hidden flex items-center justify-center text-[10px] text-slate-400 text-center">
                  <img v-if="form.image_url" :src="form.image_url" alt="Preview" class="w-full h-full object-cover" />
                  <span v-else>No image</span>
                </div>
                <div class="flex-1 space-y-2 min-w-0">
                  <input type="file" accept="image/*" @change="onImagePick" class="block w-full text-xs text-slate-600 file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-blue-900 file:text-white file:font-bold file:cursor-pointer" />
                  <input v-if="!form.image_url || !form.image_url.startsWith('data:')" v-model.trim="form.image_url" type="url" placeholder="…or paste an image link (https://...)" class="inp" />
                  <button v-if="form.image_url" type="button" @click="form.image_url = ''" class="text-[11px] font-bold text-rose-700 underline cursor-pointer">Remove image</button>
                  <p v-if="imageNote" class="text-[11px] text-slate-500">{{ imageNote }}</p>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div v-if="cfg.showDate">
                <label class="lbl">{{ cfg.dateLabel || 'Date' }}</label>
                <input v-model="form.published_at" type="date" class="inp" />
              </div>
              <div>
                <label class="lbl">Order (small = first)</label>
                <input v-model.number="form.sort_order" type="number" min="0" class="inp" />
              </div>
              <label class="flex items-center gap-2.5 cursor-pointer select-none sm:self-end sm:pb-2.5">
                <input v-model="form.is_published" type="checkbox" class="w-4 h-4 rounded border-slate-300 text-blue-800" />
                <span class="text-sm font-semibold text-slate-700">Show on public page</span>
              </label>
            </div>
          </div>

          <div class="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 shrink-0">
            <button type="button" @click="closeModal" class="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer">Cancel</button>
            <button type="submit" :disabled="saving" class="px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50">{{ saving ? 'Saving...' : 'Save' }}</button>
          </div>
        </form>
      </div>
    </Teleport>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import Swal from 'sweetalert2'
import AppLayout from '../layouts/AppLayout.vue'
import { api } from '../stores/auth'

type TypeKey = 'news' | 'update' | 'job' | 'program' | 'flagship' | 'office' | 'staff'

interface Item {
  id: number
  type: string
  title: string
  subtitle: string | null
  body: string | null
  image_url: string | null
  link_url: string | null
  meta: Record<string, any> | null
  sort_order: number
  is_published: boolean
  published_at: string | null
}

interface FieldDef {
  key: string
  label: string
  kind: 'text' | 'textarea' | 'lines' | 'select' | 'number' | 'date' | 'parent'
  options?: { value: string; label: string }[]
  placeholder?: string
  help?: string
}

interface TypeDef {
  label: string
  plural: string
  tip?: string
  titleLabel: string
  subtitleLabel?: string
  bodyLabel?: string
  showImage?: boolean
  imageLabel?: string
  imageMax?: number
  showLink?: boolean
  linkLabel?: string
  showDate?: boolean
  dateLabel?: string
  fields: FieldDef[]
}

const OUTCOME_OPTIONS = [
  { value: 'OO1', label: 'OO1 – Employment Facilitation' },
  { value: 'OO2', label: "OO2 – Workers' Rights & Industrial Peace" },
  { value: 'OO3', label: 'OO3 – Social Protection & Livelihood' }
]

const TYPES: Record<TypeKey, TypeDef> = {
  news: {
    label: 'News slide',
    plural: 'News Slideshow',
    tip: 'Every published news item becomes a slide in the hero slideshow (latest first, up to 8). A photo makes the slide look best (landscape, 16:10).',
    titleLabel: 'Headline',
    subtitleLabel: 'Tag (e.g. News, Event, Flagship)',
    bodyLabel: 'Story / summary',
    showImage: true,
    imageLabel: 'Slide photo',
    imageMax: 1400,
    showLink: true,
    linkLabel: 'Source / full story link (optional)',
    showDate: true,
    dateLabel: 'Date',
    fields: []
  },
  update: {
    label: 'update',
    plural: 'Updates',
    tip: 'Short announcements, advisories and reminders shown under "Latest Updates & Advisories".',
    titleLabel: 'Title',
    subtitleLabel: 'Tag (e.g. Advisory, Reminder, New)',
    bodyLabel: 'Details',
    showLink: true,
    linkLabel: 'Link (optional)',
    showDate: true,
    dateLabel: 'Date',
    fields: []
  },
  job: {
    label: 'job post',
    plural: 'Job Posts',
    tip: 'Posts stay visible after the deadline but are marked "Closed". Hide or delete them when you no longer want them shown.',
    titleLabel: 'Position title',
    subtitleLabel: 'Office / employer',
    bodyLabel: 'Short description',
    showLink: true,
    linkLabel: 'Apply link (optional)',
    showDate: true,
    dateLabel: 'Date posted',
    fields: [
      { key: 'employment_type', label: 'Employment type', kind: 'text', placeholder: 'Permanent, Contractual, Job Order…' },
      { key: 'place', label: 'Place of assignment', kind: 'text', placeholder: 'Tacloban City, Leyte' },
      { key: 'salary', label: 'Salary / compensation', kind: 'text' },
      { key: 'deadline', label: 'Application deadline', kind: 'date' },
      { key: 'qualifications', label: 'Qualifications (one per line)', kind: 'lines' },
      { key: 'how_to_apply', label: 'How to apply', kind: 'textarea' }
    ]
  },
  program: {
    label: 'program',
    plural: 'Programs (OO1-OO3)',
    tip: 'Choose the outcome (OO1, OO2 or OO3) the program belongs to. "How to avail" and "Requirements" take one item per line.',
    titleLabel: 'Program name',
    subtitleLabel: 'Short tagline',
    bodyLabel: 'Description',
    showLink: true,
    linkLabel: 'Official information link (optional)',
    fields: [
      { key: 'outcome', label: 'Outcome', kind: 'select', options: OUTCOME_OPTIONS },
      { key: 'who', label: 'Who can avail', kind: 'textarea' },
      { key: 'how_to_avail', label: 'How to avail (one step per line)', kind: 'lines', placeholder: 'Go to your LGU PESO…\nFill out the application form…' },
      { key: 'requirements', label: 'Requirements (one per line)', kind: 'lines', placeholder: 'Valid ID\nBarangay certification' },
      { key: 'note', label: 'Note shown at the bottom (optional)', kind: 'textarea' }
    ]
  },
  flagship: {
    label: 'flagship program',
    plural: 'DOLE 7 Flagship',
    tip: 'These are the highlighted "NEW" cards. Use an emoji for the icon (Windows: Win + . ).',
    titleLabel: 'Program name',
    subtitleLabel: 'Short tagline',
    bodyLabel: 'Description',
    showImage: true,
    imageLabel: 'Photo (optional)',
    imageMax: 1200,
    showLink: true,
    linkLabel: 'Official information link (optional)',
    fields: [
      { key: 'icon', label: 'Icon (emoji)', kind: 'text', placeholder: '🎣' },
      { key: 'who', label: 'Who can avail', kind: 'textarea' },
      { key: 'how_to_avail', label: 'How to avail (one step per line)', kind: 'lines' },
      { key: 'requirements', label: 'Requirements (one per line)', kind: 'lines' },
      { key: 'note', label: 'Note shown at the bottom (optional)', kind: 'textarea' }
    ]
  },
  office: {
    label: 'office',
    plural: 'Field Offices',
    tip: 'To get the map coordinates: open Google Maps, right-click the office pin, then click the numbers at the top of the menu to copy "latitude, longitude".',
    titleLabel: 'Office name',
    subtitleLabel: 'Province / coverage',
    bodyLabel: 'Complete address',
    fields: [
      { key: 'phone', label: 'Phone', kind: 'text' },
      { key: 'mobile', label: 'Mobile number(s)', kind: 'text' },
      { key: 'email', label: 'Email', kind: 'text' },
      { key: 'hours', label: 'Office hours', kind: 'text', placeholder: 'Mon - Fri, 8:00 AM - 5:00 PM' },
      { key: 'head', label: 'Office head (name)', kind: 'text' },
      { key: 'head_position', label: 'Office head (position)', kind: 'text' },
      { key: 'facebook_url', label: 'Facebook page link (Regional Office row only)', kind: 'text', placeholder: 'https://www.facebook.com/doletacloban08', help: 'Used by the Facebook feed and the Facebook buttons on the landing page.' },
      { key: 'lat', label: 'Latitude', kind: 'number', placeholder: '11.250906' },
      { key: 'lng', label: 'Longitude', kind: 'number', placeholder: '125.002043' }
    ]
  },
  staff: {
    label: 'staff member',
    plural: 'Org Chart',
    tip: 'Build the tree by choosing who each person "Reports to". The person with no one above becomes the top of the chart. Members with 4+ staff under them are stacked automatically.',
    titleLabel: 'Full name',
    subtitleLabel: 'Position / designation',
    showImage: true,
    imageLabel: 'Photo (optional)',
    imageMax: 320,
    fields: [
      { key: 'parent_id', label: 'Reports to', kind: 'parent' },
      { key: 'kind', label: 'Box style', kind: 'select', options: [{ value: '', label: 'Person' }, { value: 'unit', label: 'Unit / Division banner (no photo)' }] },
      { key: 'key_official', label: 'Show in "Key Officials" section?', kind: 'select', options: [{ value: '', label: 'No' }, { value: 'yes', label: 'Yes' }] },
      { key: 'group', label: 'Key official group', kind: 'select', options: [{ value: 'regional', label: 'Regional Office' }, { value: 'field', label: 'Provincial Field Offices' }] },
      { key: 'unit', label: 'Office / unit (shown on the key official card)', kind: 'text' },
      { key: 'phone', label: 'Phone', kind: 'text' },
      { key: 'email', label: 'Email', kind: 'text' }
    ]
  }
}

const typeKeys = Object.keys(TYPES) as TypeKey[]

const activeType = ref<TypeKey>('news')
const items = ref<Item[]>([])
const loading = ref(true)
const saving = ref(false)
const showModal = ref(false)
const imageNote = ref('')

const cfg = computed(() => TYPES[activeType.value])
const visibleItems = computed(() => items.value.filter((i) => i.type === activeType.value))
const countOf = (t: TypeKey) => items.value.filter((i) => i.type === t).length

interface FormState {
  id: number | null
  title: string
  subtitle: string
  body: string
  image_url: string
  link_url: string
  sort_order: number
  is_published: boolean
  published_at: string
}

const blankForm = (): FormState => ({
  id: null,
  title: '',
  subtitle: '',
  body: '',
  image_url: '',
  link_url: '',
  sort_order: 0,
  is_published: true,
  published_at: ''
})

const form = reactive<FormState>(blankForm())
const meta = reactive<Record<string, any>>({})
const linesText = reactive<Record<string, string>>({})

const resetDynamic = () => {
  for (const k of Object.keys(meta)) delete meta[k]
  for (const k of Object.keys(linesText)) delete linesText[k]
}

const todayStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// ---------- org chart parent choices (never allow cycles) ----------
const descendantsOf = (id: number): Set<number> => {
  const out = new Set<number>()
  const stack = [id]
  const staff = items.value.filter((i) => i.type === 'staff')
  while (stack.length) {
    const cur = stack.pop() as number
    for (const s of staff) {
      if (Number(s.meta?.parent_id ?? 0) === cur && !out.has(s.id)) {
        out.add(s.id)
        stack.push(s.id)
      }
    }
  }
  return out
}

const parentChoices = computed(() => {
  const banned = form.id ? descendantsOf(form.id) : new Set<number>()
  return items.value.filter((i) => i.type === 'staff' && i.id !== form.id && !banned.has(i.id))
})

const parentName = (it: Item) => {
  const pid = Number(it.meta?.parent_id ?? 0)
  if (!pid) return 'Top of chart'
  return items.value.find((i) => i.id === pid)?.title ?? '—'
}

// ---------- data ----------
const fetchItems = async () => {
  loading.value = true
  try {
    const res = await api.get('/landing-contents')
    items.value = Array.isArray(res.data) ? res.data : []
  } catch (e: any) {
    Swal.fire('Error', e.response?.data?.message || 'Unable to load content.', 'error')
  } finally {
    loading.value = false
  }
}

const initMeta = (existing: Record<string, any> | null) => {
  resetDynamic()
  for (const f of cfg.value.fields) {
    const v = existing?.[f.key]
    if (f.kind === 'lines') {
      linesText[f.key] = Array.isArray(v) ? v.join('\n') : typeof v === 'string' ? v : ''
    } else if (f.kind === 'parent') {
      meta[f.key] = v ? Number(v) : null
    } else if (f.kind === 'number') {
      meta[f.key] = v === undefined || v === null || v === '' ? null : Number(v)
    } else if (f.kind === 'select') {
      meta[f.key] = v ?? f.options?.[0]?.value ?? ''
    } else {
      meta[f.key] = v ?? ''
    }
  }
}

const openCreate = () => {
  Object.assign(form, blankForm())
  form.sort_order = (visibleItems.value.reduce((m, i) => Math.max(m, i.sort_order), 0) || 0) + 1
  if (cfg.value.showDate) form.published_at = todayStr()
  initMeta(null)
  imageNote.value = ''
  showModal.value = true
}

const openEdit = (it: Item) => {
  Object.assign(form, {
    id: it.id,
    title: it.title,
    subtitle: it.subtitle ?? '',
    body: it.body ?? '',
    image_url: it.image_url ?? '',
    link_url: it.link_url ?? '',
    sort_order: it.sort_order ?? 0,
    is_published: !!it.is_published,
    published_at: it.published_at ?? ''
  })
  initMeta(it.meta)
  imageNote.value = ''
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const buildMeta = (): Record<string, any> => {
  // keep unknown keys (e.g. a future field) that already exist on the record
  const existing = form.id ? items.value.find((i) => i.id === form.id)?.meta ?? {} : {}
  const out: Record<string, any> = { ...existing }
  for (const f of cfg.value.fields) {
    if (f.kind === 'lines') {
      out[f.key] = (linesText[f.key] ?? '').split('\n').map((l) => l.trim()).filter((l) => l !== '')
    } else if (f.kind === 'number') {
      const v = meta[f.key]
      out[f.key] = v === null || v === '' || v === undefined || Number.isNaN(Number(v)) ? null : Number(v)
    } else if (f.kind === 'parent') {
      out[f.key] = meta[f.key] ? Number(meta[f.key]) : null
    } else {
      out[f.key] = meta[f.key] ?? ''
    }
  }
  return out
}

const save = async () => {
  if (!form.title) return

  const payload = {
    type: activeType.value,
    title: form.title,
    subtitle: form.subtitle || null,
    body: form.body || null,
    image_url: form.image_url || null,
    link_url: form.link_url || null,
    meta: buildMeta(),
    sort_order: Number.isFinite(form.sort_order) ? form.sort_order : 0,
    is_published: form.is_published,
    published_at: cfg.value.showDate && form.published_at ? form.published_at : null
  }

  saving.value = true
  try {
    if (form.id) await api.put(`/landing-contents/${form.id}`, payload)
    else await api.post('/landing-contents', payload)
    showModal.value = false
    await fetchItems()
    Swal.fire({ title: 'Saved', icon: 'success', timer: 1200, showConfirmButton: false })
  } catch (e: any) {
    const errors = e.response?.data?.errors
    const first = errors ? (Object.values(errors)[0] as string[] | undefined)?.[0] : undefined
    Swal.fire('Unable to save', first || e.response?.data?.message || 'Please check the form and try again.', 'error')
  } finally {
    saving.value = false
  }
}

const toggle = async (it: Item) => {
  try {
    await api.patch(`/landing-contents/${it.id}/toggle`)
    await fetchItems()
  } catch (e: any) {
    Swal.fire('Error', e.response?.data?.message || 'Unable to update.', 'error')
  }
}

const remove = async (it: Item) => {
  const res = await Swal.fire({
    title: 'Delete this item?',
    text: it.title,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    confirmButtonText: 'Yes, delete'
  })
  if (!res.isConfirmed) return
  try {
    await api.delete(`/landing-contents/${it.id}`)
    await fetchItems()
  } catch (e: any) {
    Swal.fire('Error', e.response?.data?.message || 'Unable to delete.', 'error')
  }
}

// ---------- image: resize in the browser, store as a small JPEG data URL ----------
const onImagePick = (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (!file.type.startsWith('image/')) {
    Swal.fire('Not an image', 'Please choose a JPG or PNG photo.', 'warning')
    return
  }

  const maxDim = cfg.value.imageMax ?? 1200
  const reader = new FileReader()
  reader.onload = () => {
    const img = new Image()
    img.onload = () => {
      const ratio = Math.min(1, maxDim / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(img.width * ratio))
      canvas.height = Math.max(1, Math.round(img.height * ratio))
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

      let quality = 0.82
      let data = canvas.toDataURL('image/jpeg', quality)
      while (data.length > 700_000 && quality > 0.4) {
        quality -= 0.1
        data = canvas.toDataURL('image/jpeg', quality)
      }
      form.image_url = data
      imageNote.value = `Photo resized to ${canvas.width}×${canvas.height} (${Math.round(data.length / 1024)} KB).`
    }
    img.onerror = () => Swal.fire('Error', 'That image could not be read.', 'error')
    img.src = String(reader.result)
  }
  reader.readAsDataURL(file)
  input.value = ''
}

onMounted(fetchItems)
</script>

<style scoped>
.lbl {
  display: block;
  margin-bottom: 0.375rem;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #334155;
}
.inp {
  width: 100%;
  padding: 0.625rem 0.875rem;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  color: #0f172a;
}
.inp:focus {
  outline: none;
  background: #fff;
  border-color: #2563eb;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.15);
}
</style>
