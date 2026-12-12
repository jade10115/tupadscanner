<template>
  <AppLayout>
    <div class="p-3 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-[1600px] mx-auto">
      <!-- Header -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="h-1.5 w-full bg-gradient-to-r from-blue-900 via-indigo-600 to-amber-500"></div>
        <div class="p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-widest text-blue-800">DOLE Regional Office No. VIII &bull; TSSD</span>
            <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">Calendar of Activities</h1>
            <p class="text-xs sm:text-sm text-slate-500 mt-0.5">Trainings, orientations, payouts, meetings and deadlines in one place</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="inline-flex rounded-xl border border-slate-300 overflow-hidden bg-slate-50">
              <button
                type="button"
                @click="viewMode = 'month'"
                :class="viewMode === 'month' ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'"
                class="px-3.5 py-2 text-xs font-bold transition cursor-pointer"
              >
                Month
              </button>
              <button
                type="button"
                @click="viewMode = 'agenda'"
                :class="viewMode === 'agenda' ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'"
                class="px-3.5 py-2 text-xs font-bold transition cursor-pointer"
              >
                Agenda
              </button>
            </div>
            <button
              type="button"
              @click="openCreate(selectedDate)"
              class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              New Event
            </button>
          </div>
        </div>
      </div>

      <!-- Toolbar: month navigation + filters -->
      <div class="bg-white p-3 sm:p-4 rounded-2xl shadow-sm border border-slate-200 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5">
            <button type="button" @click="shiftMonth(-1)" aria-label="Previous month" class="p-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
            </button>
            <button type="button" @click="goToday" class="px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer">Today</button>
            <button type="button" @click="shiftMonth(1)" aria-label="Next month" class="p-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
            </button>
          </div>

          <h2 class="text-base sm:text-xl font-extrabold text-slate-900 order-first sm:order-none w-full sm:w-auto text-center sm:text-left">
            {{ monthTitle }}
          </h2>

          <select
            v-model="filterDivision"
            class="border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 bg-slate-50"
            aria-label="Filter by division"
          >
            <option value="">All Divisions</option>
            <option v-for="d in DIVISIONS" :key="d" :value="d">{{ d }}</option>
          </select>
        </div>

        <!-- Category chips -->
        <div class="flex flex-wrap gap-1.5">
          <button
            type="button"
            @click="filterCategory = ''"
            :class="filterCategory === '' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'"
            class="px-2.5 py-1 rounded-full border text-[11px] font-bold transition cursor-pointer"
          >
            All
          </button>
          <button
            v-for="c in CATEGORIES"
            :key="c.value"
            type="button"
            @click="filterCategory = filterCategory === c.value ? '' : c.value"
            :class="filterCategory === c.value ? c.chipOn : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'"
            class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold transition cursor-pointer"
          >
            <span :class="c.dot" class="w-2 h-2 rounded-full"></span>
            {{ c.label }}
          </button>
        </div>
      </div>

      <div v-if="loading" class="bg-white rounded-2xl p-10 text-center text-xs text-slate-500 border border-slate-200">
        Loading events...
      </div>

      <template v-else>
        <!-- MONTH VIEW -->
        <div v-if="viewMode === 'month'" class="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
          <div class="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div class="grid grid-cols-7 bg-slate-100 border-b border-slate-200 text-center">
              <div v-for="(w, i) in WEEKDAYS" :key="w" class="py-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider" :class="i === 0 ? 'text-rose-600' : 'text-slate-600'">
                <span class="sm:hidden">{{ w.charAt(0) }}</span>
                <span class="hidden sm:inline">{{ w }}</span>
              </div>
            </div>

            <div class="grid grid-cols-7">
              <button
                v-for="cell in calendarCells"
                :key="cell.date"
                type="button"
                @click="selectDay(cell.date)"
                :class="[
                  cell.inMonth ? 'bg-white' : 'bg-slate-50/80',
                  selectedDate === cell.date ? 'ring-2 ring-inset ring-blue-600 z-10' : ''
                ]"
                class="relative min-h-[3.75rem] sm:min-h-[6.5rem] lg:min-h-[7.5rem] border-b border-r border-slate-100 p-1 sm:p-1.5 text-left align-top hover:bg-blue-50/50 transition cursor-pointer flex flex-col"
              >
                <span
                  :class="[
                    cell.date === todayStr ? 'bg-blue-900 text-white' : cell.inMonth ? 'text-slate-800' : 'text-slate-400',
                    cell.dow === 0 && cell.date !== todayStr ? 'text-rose-600' : ''
                  ]"
                  class="inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full text-[11px] sm:text-xs font-extrabold shrink-0"
                >
                  {{ cell.day }}
                </span>

                <!-- Desktop / tablet: event bars -->
                <div class="hidden sm:flex flex-col gap-0.5 mt-1 min-w-0">
                  <span
                    v-for="ev in cell.events.slice(0, MAX_BARS)"
                    :key="ev.id"
                    @click.stop="openEdit(ev)"
                    :class="catOf(ev.category).bar"
                    class="block truncate rounded px-1.5 py-0.5 text-[10px] lg:text-[11px] font-bold leading-tight cursor-pointer hover:brightness-95"
                    :title="ev.title"
                  >
                    <span v-if="!ev.all_day && ev.start_time" class="font-mono opacity-80">{{ shortTime(ev.start_time) }} </span>{{ ev.title }}
                  </span>
                  <span v-if="cell.events.length > MAX_BARS" class="text-[10px] font-extrabold text-slate-500 px-1">
                    +{{ cell.events.length - MAX_BARS }} more
                  </span>
                </div>

                <!-- Mobile: dots -->
                <div class="sm:hidden flex flex-wrap gap-0.5 mt-1">
                  <span
                    v-for="ev in cell.events.slice(0, 4)"
                    :key="'d' + ev.id"
                    :class="catOf(ev.category).dot"
                    class="w-1.5 h-1.5 rounded-full"
                  ></span>
                  <span v-if="cell.events.length > 4" class="text-[9px] font-extrabold text-slate-500 leading-none">+</span>
                </div>
              </button>
            </div>
          </div>

          <!-- Selected day panel -->
          <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden self-start">
            <div class="px-4 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
              <div>
                <p class="text-[11px] font-bold uppercase tracking-widest text-slate-500">Selected Day</p>
                <h3 class="text-sm sm:text-base font-extrabold text-slate-900">{{ longDate(selectedDate) }}</h3>
              </div>
              <button
                type="button"
                @click="openCreate(selectedDate)"
                class="px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-[11px] font-bold cursor-pointer shrink-0"
              >
                + Add
              </button>
            </div>

            <div class="divide-y divide-slate-100 max-h-[32rem] overflow-y-auto">
              <div v-if="selectedEvents.length === 0" class="p-6 text-center text-xs text-slate-400">
                No activities on this day.
              </div>
              <button
                v-for="ev in selectedEvents"
                :key="'s' + ev.id"
                type="button"
                @click="openEdit(ev)"
                class="w-full text-left p-3.5 hover:bg-slate-50 transition flex gap-3 cursor-pointer"
              >
                <span :class="catOf(ev.category).dot" class="w-1.5 rounded-full shrink-0 self-stretch"></span>
                <div class="min-w-0 space-y-0.5">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span :class="catOf(ev.category).badge" class="px-1.5 py-0.5 rounded text-[10px] font-extrabold">{{ catOf(ev.category).label }}</span>
                    <span v-if="ev.division" class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-extrabold">{{ ev.division }}</span>
                  </div>
                  <p class="text-sm font-extrabold text-slate-900 break-words">{{ ev.title }}</p>
                  <p class="text-[11px] text-slate-500">{{ whenText(ev) }}</p>
                  <p v-if="ev.location" class="text-[11px] text-slate-600">📍 {{ ev.location }}</p>
                  <p v-if="ev.description" class="text-[11px] text-slate-500 line-clamp-2">{{ ev.description }}</p>
                </div>
              </button>
            </div>
          </div>
        </div>

        <!-- AGENDA VIEW -->
        <div v-else class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div v-if="agendaGroups.length === 0" class="p-10 text-center text-xs text-slate-400">
            No activities scheduled in {{ monthTitle }}.
          </div>
          <div v-for="g in agendaGroups" :key="g.date" class="border-b border-slate-100 last:border-b-0">
            <div class="px-4 py-2 bg-slate-50 text-xs font-extrabold text-slate-700 flex items-center gap-2 sticky top-0">
              <span :class="g.date === todayStr ? 'bg-blue-900 text-white' : 'bg-slate-200 text-slate-700'" class="px-2 py-0.5 rounded-md font-mono">
                {{ g.date.slice(8) }}
              </span>
              {{ longDate(g.date) }}
              <span v-if="g.date === todayStr" class="text-[10px] text-blue-800 uppercase tracking-wider">Today</span>
            </div>
            <button
              v-for="ev in g.events"
              :key="'a' + g.date + ev.id"
              type="button"
              @click="openEdit(ev)"
              class="w-full text-left px-4 py-3 hover:bg-slate-50 transition flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 cursor-pointer"
            >
              <span class="sm:w-44 shrink-0 text-[11px] font-mono font-bold text-slate-500">{{ whenText(ev) }}</span>
              <div class="flex items-center gap-2 min-w-0 flex-1">
                <span :class="catOf(ev.category).dot" class="w-2 h-2 rounded-full shrink-0"></span>
                <span class="text-sm font-extrabold text-slate-900 break-words">{{ ev.title }}</span>
              </div>
              <div class="flex flex-wrap items-center gap-1.5">
                <span :class="catOf(ev.category).badge" class="px-1.5 py-0.5 rounded text-[10px] font-extrabold">{{ catOf(ev.category).label }}</span>
                <span v-if="ev.division" class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-extrabold">{{ ev.division }}</span>
                <span v-if="ev.location" class="text-[11px] text-slate-500">📍 {{ ev.location }}</span>
              </div>
            </button>
          </div>
        </div>
      </template>
    </div>

    <!-- Create / Edit modal -->
    <Teleport to="body">
      <div
        v-if="showModal"
        class="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
        @mousedown.self="closeModal"
      >
        <form
          @submit.prevent="saveEvent"
          class="bg-white w-full sm:max-w-xl rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden"
        >
          <div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
            <h3 class="text-base font-extrabold text-slate-900">{{ form.id ? 'Edit Activity' : 'New Activity' }}</h3>
            <button type="button" @click="closeModal" aria-label="Close" class="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div class="p-5 space-y-4 overflow-y-auto">
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Title *</label>
              <input v-model.trim="form.title" required maxlength="255" type="text" placeholder="e.g. TUPAD Orientation - Brgy. Loyo" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15 focus:outline-none" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Category *</label>
                <select v-model="form.category" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold">
                  <option v-for="c in CATEGORIES" :key="c.value" :value="c.value">{{ c.label }}</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Division</label>
                <select v-model="form.division" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold">
                  <option value="">None / All</option>
                  <option v-for="d in DIVISIONS" :key="d" :value="d">{{ d }}</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Start Date *</label>
                <input v-model="form.start_date" @change="syncEndDate" required type="date" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">End Date *</label>
                <input v-model="form.end_date" required type="date" :min="form.start_date" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
              </div>
            </div>

            <label class="flex items-center gap-2.5 cursor-pointer select-none">
              <input v-model="form.all_day" type="checkbox" class="w-4 h-4 rounded border-slate-300 text-blue-700" />
              <span class="text-sm font-semibold text-slate-700">All-day activity</span>
            </label>

            <div v-if="!form.all_day" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Start Time</label>
                <input v-model="form.start_time" type="time" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">End Time</label>
                <input v-model="form.end_time" type="time" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Location</label>
              <input v-model.trim="form.location" maxlength="255" type="text" placeholder="Venue / Barangay / LGU" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15 focus:outline-none" />
            </div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Notes</label>
              <textarea v-model.trim="form.description" rows="3" maxlength="5000" placeholder="Details, reminders, persons involved..." class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15 focus:outline-none"></textarea>
            </div>
          </div>

          <div class="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 shrink-0">
            <button
              v-if="form.id"
              type="button"
              @click="deleteEvent"
              :disabled="saving"
              class="px-4 py-2.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              Delete
            </button>
            <span v-else></span>
            <div class="flex flex-col-reverse sm:flex-row gap-2">
              <button type="button" @click="closeModal" class="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer">Cancel</button>
              <button type="submit" :disabled="saving" class="px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50">
                {{ saving ? 'Saving...' : form.id ? 'Save Changes' : 'Add to Calendar' }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </Teleport>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import Swal from 'sweetalert2'
import AppLayout from '../layouts/AppLayout.vue'
import { api } from '../stores/auth'

interface CalEvent {
  id: number
  title: string
  description: string | null
  category: string
  division: string | null
  location: string | null
  start_date: string
  end_date: string
  all_day: boolean
  start_time: string | null
  end_time: string | null
}

interface Category {
  value: string
  label: string
  dot: string
  bar: string
  badge: string
  chipOn: string
}

const DIVISIONS = ['NLFO', 'WLFO', 'SLFO', 'SFO', 'ESFO', 'NSFO', 'Region']
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MAX_BARS = 3

const CATEGORIES: Category[] = [
  { value: 'training', label: 'Training', dot: 'bg-blue-600', bar: 'bg-blue-100 text-blue-900', badge: 'bg-blue-100 text-blue-800', chipOn: 'bg-blue-600 text-white border-blue-600' },
  { value: 'orientation', label: 'Orientation', dot: 'bg-indigo-600', bar: 'bg-indigo-100 text-indigo-900', badge: 'bg-indigo-100 text-indigo-800', chipOn: 'bg-indigo-600 text-white border-indigo-600' },
  { value: 'payout', label: 'Payout', dot: 'bg-emerald-600', bar: 'bg-emerald-100 text-emerald-900', badge: 'bg-emerald-100 text-emerald-800', chipOn: 'bg-emerald-600 text-white border-emerald-600' },
  { value: 'meeting', label: 'Meeting', dot: 'bg-amber-500', bar: 'bg-amber-100 text-amber-900', badge: 'bg-amber-100 text-amber-800', chipOn: 'bg-amber-500 text-white border-amber-500' },
  { value: 'deadline', label: 'Deadline', dot: 'bg-red-600', bar: 'bg-red-100 text-red-900', badge: 'bg-red-100 text-red-800', chipOn: 'bg-red-600 text-white border-red-600' },
  { value: 'holiday', label: 'Holiday', dot: 'bg-rose-400', bar: 'bg-rose-100 text-rose-900', badge: 'bg-rose-100 text-rose-800', chipOn: 'bg-rose-500 text-white border-rose-500' },
  { value: 'other', label: 'Other', dot: 'bg-slate-500', bar: 'bg-slate-200 text-slate-800', badge: 'bg-slate-200 text-slate-700', chipOn: 'bg-slate-600 text-white border-slate-600' }
]

const FALLBACK_CATEGORY: Category = {
  value: 'other',
  label: 'Other',
  dot: 'bg-slate-500',
  bar: 'bg-slate-200 text-slate-800',
  badge: 'bg-slate-200 text-slate-700',
  chipOn: 'bg-slate-600 text-white border-slate-600'
}

const catOf = (value: string): Category => CATEGORIES.find((c) => c.value === value) ?? FALLBACK_CATEGORY

// ---------- date helpers (local time; never use toISOString, it shifts the day in UTC+8) ----------
const pad = (n: number) => String(n).padStart(2, '0')
const toStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const parseStr = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1)
}
const addDays = (s: string, n: number) => {
  const d = parseStr(s)
  d.setDate(d.getDate() + n)
  return toStr(d)
}
const longDate = (s: string) =>
  parseStr(s).toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
const shortDate = (s: string) => parseStr(s).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
const shortTime = (t: string | null) => (t ? t.slice(0, 5) : '')
const to12h = (t: string | null) => {
  if (!t) return ''
  const [hh, mm] = t.slice(0, 5).split(':').map(Number)
  const h = hh ?? 0
  return `${h % 12 === 0 ? 12 : h % 12}:${pad(mm ?? 0)} ${h >= 12 ? 'PM' : 'AM'}`
}

const todayStr = toStr(new Date())

// ---------- state ----------
const loading = ref(true)
const saving = ref(false)
const events = ref<CalEvent[]>([])
const viewMode = ref<'month' | 'agenda'>('month')
const cursor = ref(parseStr(todayStr.slice(0, 8) + '01'))
const selectedDate = ref(todayStr)
const filterCategory = ref('')
const filterDivision = ref('')

const showModal = ref(false)

interface EventForm {
  id: number | null
  title: string
  description: string
  category: string
  division: string
  location: string
  start_date: string
  end_date: string
  all_day: boolean
  start_time: string
  end_time: string
}

const blankForm = (date: string): EventForm => ({
  id: null,
  title: '',
  description: '',
  category: 'meeting',
  division: '',
  location: '',
  start_date: date,
  end_date: date,
  all_day: true,
  start_time: '08:00',
  end_time: '17:00'
})

const form = reactive<EventForm>(blankForm(todayStr))

// ---------- calendar grid ----------
const monthTitle = computed(() =>
  cursor.value.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })
)

const gridRange = computed(() => {
  const first = new Date(cursor.value.getFullYear(), cursor.value.getMonth(), 1)
  const last = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + 1, 0)
  const start = toStr(new Date(first.getFullYear(), first.getMonth(), 1 - first.getDay()))
  const end = toStr(new Date(last.getFullYear(), last.getMonth(), last.getDate() + (6 - last.getDay())))
  return { start, end }
})

const visibleEvents = computed(() =>
  events.value.filter((e) => {
    if (filterCategory.value && e.category !== filterCategory.value) return false
    if (filterDivision.value && e.division !== filterDivision.value) return false
    return true
  })
)

const eventsOn = (date: string) => visibleEvents.value.filter((e) => e.start_date <= date && e.end_date >= date)

interface Cell {
  date: string
  day: number
  dow: number
  inMonth: boolean
  events: CalEvent[]
}

const calendarCells = computed<Cell[]>(() => {
  const cells: Cell[] = []
  let cur = gridRange.value.start
  const month = cursor.value.getMonth()
  while (cur <= gridRange.value.end) {
    const d = parseStr(cur)
    cells.push({
      date: cur,
      day: d.getDate(),
      dow: d.getDay(),
      inMonth: d.getMonth() === month,
      events: eventsOn(cur)
    })
    cur = addDays(cur, 1)
  }
  return cells
})

const selectedEvents = computed(() => eventsOn(selectedDate.value))

const agendaGroups = computed(() => {
  const y = cursor.value.getFullYear()
  const m = cursor.value.getMonth()
  const monthStart = toStr(new Date(y, m, 1))
  const monthEnd = toStr(new Date(y, m + 1, 0))
  const groups: { date: string; events: CalEvent[] }[] = []
  let cur = monthStart
  while (cur <= monthEnd) {
    const list = eventsOn(cur)
    if (list.length) groups.push({ date: cur, events: list })
    cur = addDays(cur, 1)
  }
  return groups
})

const whenText = (ev: CalEvent) => {
  const multi = ev.start_date !== ev.end_date
  const dates = multi ? `${shortDate(ev.start_date)} – ${shortDate(ev.end_date)}` : shortDate(ev.start_date)
  if (ev.all_day || !ev.start_time) return `${dates} · All day`
  const t = ev.end_time ? `${to12h(ev.start_time)} – ${to12h(ev.end_time)}` : to12h(ev.start_time)
  return `${dates} · ${t}`
}

// ---------- data ----------
const fetchEvents = async () => {
  loading.value = true
  try {
    const res = await api.get('/calendar-events', {
      params: { from: gridRange.value.start, to: gridRange.value.end }
    })
    events.value = Array.isArray(res.data) ? res.data : []
  } catch (e: any) {
    console.error(e)
    Swal.fire('Error', e.response?.data?.message || 'Unable to load calendar events.', 'error')
  } finally {
    loading.value = false
  }
}

const shiftMonth = (n: number) => {
  cursor.value = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + n, 1)
}

const goToday = () => {
  cursor.value = parseStr(todayStr.slice(0, 8) + '01')
  selectedDate.value = todayStr
}

const selectDay = (date: string) => {
  selectedDate.value = date
  const d = parseStr(date)
  if (d.getMonth() !== cursor.value.getMonth() || d.getFullYear() !== cursor.value.getFullYear()) {
    cursor.value = new Date(d.getFullYear(), d.getMonth(), 1)
  }
}

watch(cursor, fetchEvents)

// ---------- modal ----------
const openCreate = (date: string) => {
  Object.assign(form, blankForm(date))
  showModal.value = true
}

const openEdit = (ev: CalEvent) => {
  Object.assign(form, {
    id: ev.id,
    title: ev.title,
    description: ev.description ?? '',
    category: ev.category,
    division: ev.division ?? '',
    location: ev.location ?? '',
    start_date: ev.start_date,
    end_date: ev.end_date,
    all_day: !!ev.all_day,
    start_time: shortTime(ev.start_time) || '08:00',
    end_time: shortTime(ev.end_time) || '17:00'
  })
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const syncEndDate = () => {
  if (!form.end_date || form.end_date < form.start_date) form.end_date = form.start_date
}

const saveEvent = async () => {
  if (!form.title) return
  if (form.end_date < form.start_date) {
    Swal.fire('Check dates', 'End date cannot be earlier than the start date.', 'warning')
    return
  }

  const payload = {
    title: form.title,
    description: form.description || null,
    category: form.category,
    division: form.division || null,
    location: form.location || null,
    start_date: form.start_date,
    end_date: form.end_date,
    all_day: form.all_day,
    start_time: form.all_day ? null : form.start_time || null,
    end_time: form.all_day ? null : form.end_time || null
  }

  saving.value = true
  try {
    if (form.id) {
      await api.put(`/calendar-events/${form.id}`, payload)
    } else {
      await api.post('/calendar-events', payload)
    }
    showModal.value = false
    selectedDate.value = form.start_date
    await fetchEvents()
  } catch (e: any) {
    const errors = e.response?.data?.errors
    const first = errors ? (Object.values(errors)[0] as string[] | undefined)?.[0] : undefined
    Swal.fire('Unable to save', first || e.response?.data?.message || 'Please check the form and try again.', 'error')
  } finally {
    saving.value = false
  }
}

const deleteEvent = async () => {
  if (!form.id) return
  const res = await Swal.fire({
    title: 'Delete this activity?',
    text: form.title,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    confirmButtonText: 'Yes, delete'
  })
  if (!res.isConfirmed) return

  saving.value = true
  try {
    await api.delete(`/calendar-events/${form.id}`)
    showModal.value = false
    await fetchEvents()
  } catch (e: any) {
    Swal.fire('Error', e.response?.data?.message || 'Unable to delete the activity.', 'error')
  } finally {
    saving.value = false
  }
}

onMounted(fetchEvents)
</script>
