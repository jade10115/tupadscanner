<template>
  <AppLayout>
    <div class="p-3 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-[1600px] mx-auto">
      <!-- Header -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="h-1.5 w-full bg-gradient-to-r from-blue-900 via-emerald-500 to-amber-500"></div>
        <div class="p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-widest text-blue-800">Client Satisfaction Measurement &bull; Walk-in clients</span>
            <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">CSM Results</h1>
            <p class="text-xs sm:text-sm text-slate-500 mt-0.5">{{ data?.range.label || '…' }}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button @click="copyLink" class="btn-ghost">🔗 Copy survey link</button>
            <a :href="'/csm'" target="_blank" class="btn-ghost">Open survey form</a>
            <button @click="exportCsv" :disabled="!data?.totals.count" class="btn-primary disabled:opacity-50">⬇ Export CSV</button>
          </div>
        </div>

        <!-- Filters -->
        <div class="px-4 sm:px-6 pb-4 grid gap-3 lg:grid-cols-[auto_1fr_1fr_1fr]">
          <div class="inline-flex rounded-xl bg-slate-100 p-1 w-full lg:w-auto">
            <button v-for="p in periods" :key="p.v" @click="period = p.v"
              class="flex-1 lg:flex-none px-4 py-2 rounded-lg text-sm font-bold transition"
              :class="period === p.v ? 'bg-white shadow text-blue-800' : 'text-slate-500'">{{ p.t }}</button>
          </div>
          <div class="flex items-center gap-1.5">
            <button @click="shift(-1)" class="nav-btn" aria-label="Previous">‹</button>
            <input v-model="anchor" type="date" class="field flex-1" />
            <button @click="shift(1)" class="nav-btn" aria-label="Next">›</button>
            <button @click="anchor = todayStr()" class="nav-btn !w-auto px-3 text-xs">Today</button>
          </div>
          <select v-model="office" class="field"><option value="">All offices</option><option v-for="o in data?.filters.offices || []" :key="o" :value="o">{{ o }}</option></select>
          <select v-model="service" class="field"><option value="">All services</option><option v-for="s in data?.filters.services || []" :key="s" :value="s">{{ s }}</option></select>
        </div>
      </div>

      <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm font-semibold">{{ error }}</div>
      <div v-if="loading && !data" class="text-center py-16 text-slate-400 font-semibold">Loading results…</div>

      <template v-if="data">
        <!-- KPIs -->
        <div class="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div class="kpi"><p class="kpi-l">Responses</p><p class="kpi-v">{{ data.totals.count }}</p></div>
          <div class="kpi"><p class="kpi-l">Overall satisfaction</p><p class="kpi-v" :class="tone(data.totals.overall_pct)">{{ pct(data.totals.overall_pct) }}</p><p class="kpi-s">Agree + Strongly Agree</p></div>
          <div class="kpi"><p class="kpi-l">Average rating</p><p class="kpi-v">{{ data.totals.overall_mean ?? '—' }}<span class="text-sm text-slate-400 font-semibold"> / 5</span></p><p class="kpi-s">{{ rating(data.totals.overall_mean) }}</p></div>
          <div class="kpi"><p class="kpi-l">Aware of Citizen's Charter</p><p class="kpi-v">{{ pct(data.totals.cc_aware_pct) }}</p><p class="kpi-s">CC1 answers 1-3</p></div>
          <div class="kpi col-span-2 lg:col-span-1"><p class="kpi-l">CC helped</p><p class="kpi-v">{{ pct(data.totals.cc_helped_pct) }}</p><p class="kpi-s">{{ data.totals.with_suggestions }} with suggestions</p></div>
        </div>

        <p v-if="!data.totals.count" class="text-center text-slate-500 bg-white rounded-2xl border border-slate-200 p-10 font-semibold">
          No survey responses for this {{ period === 'daily' ? 'day' : period === 'weekly' ? 'week' : 'month' }} yet.
        </p>

        <!-- Trend -->
        <div class="panel">
          <div class="flex items-center justify-between mb-3">
            <h2 class="panel-h">{{ trendTitle }}</h2>
            <span class="text-[11px] text-slate-400">bars = responses &bull; line = satisfaction %</span>
          </div>
          <div class="overflow-x-auto">
            <svg :viewBox="`0 0 ${W} ${H}`" class="w-full min-w-[480px]" role="img" aria-label="Trend chart">
              <g v-for="t in [0, 25, 50, 75, 100]" :key="t">
                <line :x1="PL" :x2="W - PR" :y1="yPct(t)" :y2="yPct(t)" stroke="#e2e8f0" stroke-width="1" />
                <text :x="PL - 6" :y="yPct(t) + 3" text-anchor="end" font-size="10" fill="#94a3b8">{{ t }}%</text>
              </g>
              <g v-for="(b, i) in data.trend" :key="b.key">
                <rect :x="xAt(i) - bw / 2" :y="yCnt(b.count)" :width="bw" :height="Math.max(0, H - PB - yCnt(b.count))" rx="3" fill="#bfdbfe">
                  <title>{{ b.label }}: {{ b.count }} response(s)</title>
                </rect>
                <text :x="xAt(i)" :y="H - 8" text-anchor="middle" font-size="10" fill="#64748b">{{ b.label }}</text>
              </g>
              <polyline :points="linePts" fill="none" stroke="#059669" stroke-width="2.5" stroke-linejoin="round" />
              <g v-for="(b, i) in data.trend" :key="'p' + b.key">
                <circle v-if="b.pct !== null" :cx="xAt(i)" :cy="yPct(b.pct)" r="4" fill="#059669" stroke="#fff" stroke-width="1.5">
                  <title>{{ b.label }}: {{ b.pct }}% satisfied ({{ b.count }} responses)</title>
                </circle>
                <text v-if="b.pct !== null" :x="xAt(i)" :y="yPct(b.pct) - 8" text-anchor="middle" font-size="10" font-weight="700" fill="#047857">{{ b.pct }}</text>
              </g>
            </svg>
          </div>
        </div>

        <div class="grid xl:grid-cols-5 gap-4 sm:gap-6">
          <!-- SQD -->
          <div class="panel xl:col-span-3">
            <h2 class="panel-h mb-3">Service quality dimensions (SQD)</h2>
            <div class="space-y-3">
              <div v-for="s in data.sqd" :key="s.code">
                <div class="flex items-start justify-between gap-3">
                  <p class="text-xs sm:text-sm text-slate-700 min-w-0"><b class="text-blue-800">{{ s.code }}</b> {{ s.label }}</p>
                  <div class="text-right shrink-0">
                    <p class="text-sm font-extrabold" :class="tone(s.satisfied_pct)">{{ pct(s.satisfied_pct) }}</p>
                    <p class="text-[10px] text-slate-400">avg {{ s.mean ?? '—' }} &bull; n={{ s.n }}</p>
                  </div>
                </div>
                <div class="mt-1 h-2.5 rounded-full bg-slate-100 overflow-hidden flex" :title="distTitle(s.dist)">
                  <div v-for="k in ['5','4','3','2','1']" :key="k" :style="{ width: s.n ? (s.dist[k as '5'] / s.n * 100) + '%' : '0%', background: colors[k] }"></div>
                </div>
              </div>
            </div>
            <div class="flex flex-wrap gap-x-3 gap-y-1 mt-4 text-[11px] text-slate-500">
              <span v-for="(l, k) in legend" :key="k" class="inline-flex items-center gap-1"><i class="w-2.5 h-2.5 rounded-sm inline-block" :style="{ background: colors[k] }"></i>{{ l }}</span>
            </div>
            <p class="text-[11px] text-slate-400 mt-2">Satisfied % = Agree + Strongly Agree among answered items. N/A answers are excluded.</p>
          </div>

          <!-- Side distributions -->
          <div class="xl:col-span-2 space-y-4 sm:space-y-6">
            <div class="panel">
              <h2 class="panel-h mb-3">Citizen's Charter</h2>
              <Dist title="CC1 · Awareness" :rows="cc1Rows" />
              <Dist title="CC2 · Visibility" :rows="cc2Rows" />
              <Dist title="CC3 · Helpfulness" :rows="cc3Rows" />
            </div>
            <div class="panel">
              <h2 class="panel-h mb-3">Who responded</h2>
              <Dist title="Client type" :rows="rowsOf(data.client_types, { citizen: 'Citizen', business: 'Business', government: 'Government' })" />
              <Dist title="Sex" :rows="rowsOf(data.sex, { male: 'Male', female: 'Female' })" />
              <Dist title="Age group" :rows="Object.entries(data.age_groups).map(([label, n]) => ({ label, n }))" />
            </div>
          </div>
        </div>

        <!-- Responses -->
        <div class="panel">
          <h2 class="panel-h mb-3">Latest responses <span class="text-slate-400 font-medium text-xs">(up to 50 in this period)</span></h2>
          <div class="overflow-x-auto -mx-4 sm:mx-0">
            <table class="w-full text-sm min-w-[720px]">
              <thead>
                <tr class="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <th class="py-2 px-3">Control No.</th><th class="px-3">Date</th><th class="px-3">Service</th><th class="px-3">Client</th><th class="px-3">SQD0</th><th class="px-3">Suggestion</th><th class="px-3"></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="r in data.recent" :key="r.id" class="border-b border-slate-100 align-top">
                  <td class="py-2 px-3 font-mono text-xs text-blue-900">{{ r.control_no }}</td>
                  <td class="px-3 whitespace-nowrap">{{ r.date }}</td>
                  <td class="px-3"><p class="font-semibold text-slate-800">{{ r.service }}</p><p class="text-[11px] text-slate-400">{{ r.office }}</p></td>
                  <td class="px-3 capitalize text-slate-600">{{ r.client_type }}, {{ r.sex }}, {{ r.age }}</td>
                  <td class="px-3 text-lg">{{ face(r.sqd0) }}</td>
                  <td class="px-3 text-slate-600 max-w-xs">{{ r.suggestions || '—' }}</td>
                  <td class="px-3"><button v-if="auth.isAdmin" @click="remove(r.id)" class="text-xs font-bold text-red-600 hover:underline">Delete</button></td>
                </tr>
                <tr v-if="!data.recent.length"><td colspan="7" class="py-8 text-center text-slate-400">Nothing to show.</td></tr>
              </tbody>
            </table>
          </div>
          <p class="text-[11px] text-slate-400 mt-3">Names, addresses and emails are confidential and appear only in the CSV export for authorized staff.</p>
        </div>
      </template>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, defineComponent, h } from 'vue'
import Swal from 'sweetalert2'
import AppLayout from '../layouts/AppLayout.vue'
import { api, useAuthStore } from '../stores/auth'

interface Dist { '5': number; '4': number; '3': number; '2': number; '1': number; na: number }
interface Summary {
  range: { period: string; from: string; to: string; label: string }
  totals: { count: number; overall_pct: number | null; overall_mean: number | null; cc_aware_pct: number | null; cc_helped_pct: number | null; with_suggestions: number }
  sqd: { code: string; label: string; n: number; satisfied_pct: number | null; mean: number | null; dist: Dist }[]
  cc1: Record<string, number>; cc2: Record<string, number>; cc3: Record<string, number>
  client_types: Record<string, number>; sex: Record<string, number>; age_groups: Record<string, number>
  trend: { key: string; label: string; count: number; pct: number | null; mean: number | null }[]
  recent: { id: number; control_no: string; date: string; office: string; service: string; client_type: string; sex: string; age: number; sqd0: number | null; suggestions: string | null }[]
  filters: { offices: string[]; services: string[] }
}

const auth = useAuthStore()

// small horizontal-bar list used for the distributions
const Dist = defineComponent({
  props: { title: { type: String, required: true }, rows: { type: Array as () => { label: string; n: number }[], required: true } },
  setup(p) {
    return () => {
      const total = p.rows.reduce((a, r) => a + r.n, 0)
      return h('div', { class: 'mb-4 last:mb-0' }, [
        h('p', { class: 'text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5' }, p.title),
        ...p.rows.map((r) =>
          h('div', { class: 'mb-1.5' }, [
            h('div', { class: 'flex justify-between text-xs text-slate-700' }, [
              h('span', { class: 'truncate pr-2' }, r.label),
              h('span', { class: 'font-bold shrink-0' }, `${r.n}${total ? ` · ${Math.round((r.n / total) * 100)}%` : ''}`),
            ]),
            h('div', { class: 'h-1.5 rounded-full bg-slate-100 overflow-hidden' }, [
              h('div', { class: 'h-full rounded-full bg-blue-500', style: { width: total ? `${(r.n / total) * 100}%` : '0%' } }),
            ]),
          ]),
        ),
      ])
    }
  },
})

const periods = [{ v: 'daily', t: 'Daily' }, { v: 'weekly', t: 'Weekly' }, { v: 'monthly', t: 'Monthly' }] as const
type Period = typeof periods[number]['v']

const pad = (n: number) => String(n).padStart(2, '0')
const toStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const todayStr = () => toStr(new Date())
const parseStr = (s: string) => { const [y = 0, m = 1, d = 1] = s.split('-').map(Number); return new Date(y, m - 1, d) }

const period = ref<Period>('daily')
const anchor = ref(todayStr())
const office = ref('')
const service = ref('')
const data = ref<Summary | null>(null)
const loading = ref(false)
const error = ref('')

const colors: Record<string, string> = { '5': '#059669', '4': '#34d399', '3': '#fbbf24', '2': '#fb923c', '1': '#ef4444' }
const legend: Record<string, string> = { '5': 'Strongly Agree', '4': 'Agree', '3': 'Neither', '2': 'Disagree', '1': 'Strongly Disagree' }

let seq = 0
async function load() {
  const my = ++seq
  loading.value = true
  error.value = ''
  try {
    const { data: d } = await api.get<Summary>('/csm/summary', {
      params: { period: period.value, date: anchor.value || todayStr(), office: office.value || undefined, service: service.value || undefined },
    })
    if (my === seq) data.value = d
  } catch {
    if (my === seq) error.value = 'Could not load CSM results. Please try again.'
  } finally {
    if (my === seq) loading.value = false
  }
}
watch([period, anchor, office, service], load)
onMounted(load)

function shift(dir: number) {
  const d = parseStr(anchor.value || todayStr())
  if (period.value === 'daily') d.setDate(d.getDate() + dir)
  else if (period.value === 'weekly') d.setDate(d.getDate() + 7 * dir)
  else { d.setDate(1); d.setMonth(d.getMonth() + dir) }
  anchor.value = toStr(d)
}

// ---------- formatting helpers
const pct = (v: number | null | undefined) => (v === null || v === undefined ? '—' : `${v}%`)
const tone = (v: number | null | undefined) => (v === null || v === undefined ? 'text-slate-400' : v >= 80 ? 'text-emerald-600' : v >= 60 ? 'text-amber-600' : 'text-red-600')
const rating = (m: number | null) => (m === null ? 'No data' : m >= 4.2 ? 'Strongly Agree' : m >= 3.4 ? 'Agree' : m >= 2.6 ? 'Neither' : m >= 1.8 ? 'Disagree' : 'Strongly Disagree')
const face = (v: number | null) => (v === null ? 'N/A' : ({ 5: '😄', 4: '🙂', 3: '😐', 2: '🙁', 1: '😠' } as Record<number, string>)[v] || '')
const distTitle = (d: Dist) => `5: ${d['5']}  4: ${d['4']}  3: ${d['3']}  2: ${d['2']}  1: ${d['1']}  N/A: ${d.na}`

const rowsOf = (src: Record<string, number>, names: Record<string, string>) =>
  Object.entries(names).map(([k, label]) => ({ label, n: src[k] ?? 0 }))
const cc1Rows = computed(() => data.value ? rowsOf(data.value.cc1, {
  '1': '1 · Know CC and saw it', '2': '2 · Know CC, did not see it', '3': '3 · Learned of CC when saw it', '4': '4 · Do not know CC' }) : [])
const cc2Rows = computed(() => data.value ? rowsOf(data.value.cc2, {
  '1': 'Easy to see', '2': 'Somewhat easy', '3': 'Difficult to see', '4': 'Not visible', '5': 'N/A' }) : [])
const cc3Rows = computed(() => data.value ? rowsOf(data.value.cc3, {
  '1': 'Helped very much', '2': 'Somewhat helped', '3': 'Did not help', '4': 'N/A' }) : [])

// ---------- chart geometry
const W = 720, H = 260, PL = 38, PR = 12, PT = 22, PB = 28
const trendTitle = computed(() => period.value === 'daily' ? 'Daily trend · last 14 days' : period.value === 'weekly' ? 'Weekly trend · last 8 weeks (Mon-Sun)' : 'Monthly trend · last 12 months')
const n = computed(() => data.value?.trend.length || 1)
const step = computed(() => (W - PL - PR) / n.value)
const bw = computed(() => Math.min(40, step.value * 0.55))
const xAt = (i: number) => PL + step.value * (i + 0.5)
const yPct = (v: number) => PT + (1 - v / 100) * (H - PT - PB)
const maxCnt = computed(() => Math.max(1, ...(data.value?.trend.map((t) => t.count) || [1])))
const yCnt = (c: number) => H - PB - (c / maxCnt.value) * (H - PT - PB) * 0.6
const linePts = computed(() =>
  (data.value?.trend || []).map((t, i) => (t.pct === null ? null : `${xAt(i)},${yPct(t.pct)}`)).filter(Boolean).join(' '))

// ---------- actions
async function exportCsv() {
  try {
    const res = await api.get('/csm/export', {
      params: { period: period.value, date: anchor.value, office: office.value || undefined, service: service.value || undefined },
      responseType: 'blob',
    })
    const url = URL.createObjectURL(res.data as Blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `csm-${period.value}-${anchor.value}.csv`
    a.click()
    URL.revokeObjectURL(url)
  } catch {
    Swal.fire('Export failed', 'Could not download the CSV.', 'error')
  }
}

async function copyLink() {
  const link = `${window.location.origin}/csm`
  try {
    await navigator.clipboard.writeText(link)
    Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Survey link copied', showConfirmButton: false, timer: 1800 })
  } catch {
    Swal.fire('Survey link', link, 'info')
  }
}

async function remove(id: number) {
  const r = await Swal.fire({ title: 'Delete this response?', text: 'This cannot be undone.', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc2626' })
  if (!r.isConfirmed) return
  try {
    await api.delete(`/csm/responses/${id}`)
    await load()
  } catch {
    Swal.fire('Error', 'Could not delete the response.', 'error')
  }
}
</script>

<style scoped>
.btn-primary { padding:.625rem 1rem; border-radius:.75rem; background:#1d4ed8; color:#fff; font-weight:700; font-size:.875rem; }
.btn-primary:hover { background:#1e40af; }
.btn-ghost { padding:.625rem 1rem; border-radius:.75rem; background:#fff; border:1px solid #cbd5e1; color:#334155; font-weight:700; font-size:.875rem; text-align:center; }
.btn-ghost:hover { background:#f8fafc; }
.field { width:100%; padding:.625rem .75rem; border-radius:.75rem; border:1px solid #cbd5e1; background:#fff; font-size:.875rem; color:#0f172a; min-width:0; }
.nav-btn { width:2.5rem; height:2.5rem; border-radius:.75rem; border:1px solid #cbd5e1; background:#fff; font-weight:800; color:#334155; flex-shrink:0; }
.kpi { background:#fff; border:1px solid #e2e8f0; border-radius:1rem; padding:1rem; box-shadow:0 1px 2px rgb(0 0 0/.05); }
.kpi-l { font-size:.6875rem; font-weight:700; text-transform:uppercase; letter-spacing:.05em; color:#64748b; }
.kpi-v { font-size:1.75rem; font-weight:800; color:#0f172a; line-height:1.2; margin-top:.25rem; }
.kpi-s { font-size:.6875rem; color:#94a3b8; margin-top:.125rem; }
.panel { background:#fff; border:1px solid #e2e8f0; border-radius:1rem; padding:1rem; box-shadow:0 1px 2px rgb(0 0 0/.05); }
@media (min-width:640px){ .panel{ padding:1.5rem; } }
.panel-h { font-size:1rem; font-weight:800; color:#0f172a; }
</style>
