<template>
  <div class="min-h-screen bg-gradient-to-b from-blue-950 via-blue-900 to-slate-100 bg-fixed">
    <!-- Header -->
    <header class="px-4 pt-6 pb-20 sm:pt-8 text-center text-white">
      <img :src="doleLogo" alt="DOLE" class="h-14 sm:h-16 w-auto mx-auto drop-shadow" />
      <p class="mt-3 text-[11px] font-bold uppercase tracking-widest text-amber-300">Republic of the Philippines &bull; DOLE Region VIII</p>
      <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">Client Satisfaction Measurement</h1>
      <p class="text-sm text-blue-100 mt-1 max-w-xl mx-auto">Help us serve you better. It takes about 2 minutes.</p>
    </header>

    <main class="-mt-14 px-3 sm:px-4 pb-10 max-w-3xl mx-auto">
      <!-- Thank you -->
      <div v-if="done" class="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 text-center">
        <div class="text-6xl">🙏</div>
        <h2 class="text-2xl font-extrabold text-slate-900 mt-3">Thank you!</h2>
        <p class="text-slate-600 mt-2">Your feedback was submitted and will help DOLE improve its services.</p>
        <p class="mt-4 text-xs text-slate-500">Control No.</p>
        <p class="font-mono font-bold text-blue-900">{{ controlNo }}</p>
        <div class="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <router-link to="/csm-public" class="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">📊 View Results</router-link>
          <button @click="reset" class="px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold">Submit another response</button>
        </div>
      </div>

      <form v-else @submit.prevent="submit" novalidate class="space-y-4">
        <!-- honeypot -->
        <input v-model="form.website" type="text" tabindex="-1" autocomplete="off" class="hidden" aria-hidden="true" />

        <p class="text-xs sm:text-sm text-slate-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
          Personal information shared will be kept confidential and you always have the option to not answer this form.
        </p>

        <!-- Section: transaction -->
        <section class="card">
          <h2 class="h">About your transaction</h2>
          <div class="grid sm:grid-cols-2 gap-3">
            <label class="block">
              <span class="lbl">Office / Operating Unit <b class="req">*</b></span>
              <input v-model="form.office" list="csm-offices" class="inp" :class="err('office')" placeholder="Select or type" />
              <datalist id="csm-offices"><option v-for="o in offices" :key="o" :value="o" /></datalist>
            </label>
            <label class="block">
              <span class="lbl">Service provided <b class="req">*</b></span>
              <input v-model="form.service" list="csm-services" class="inp" :class="err('service')" placeholder="Select or type" />
              <datalist id="csm-services"><option v-for="s in services" :key="s" :value="s" /></datalist>
            </label>
            <label class="block sm:col-span-2">
              <span class="lbl">Number of transaction <span class="opt">(optional)</span></span>
              <input v-model="form.transaction_number" class="inp" inputmode="numeric" />
            </label>
          </div>
        </section>

        <!-- Section: client -->
        <section class="card">
          <h2 class="h">About you</h2>

          <span class="lbl">Client type <b class="req">*</b></span>
          <div class="grid sm:grid-cols-3 gap-2 mb-1" :class="errBox('client_type')">
            <label v-for="c in clientTypes" :key="c.v" class="choice" :class="form.client_type === c.v && 'choice-on'">
              <input type="radio" class="sr-only" v-model="form.client_type" :value="c.v" />
              <span class="font-bold">{{ c.t }}</span>
              <span class="text-[11px] opacity-75">{{ c.s }}</span>
            </label>
          </div>

          <div class="grid sm:grid-cols-3 gap-3 mt-3">
            <label class="block">
              <span class="lbl">Date <b class="req">*</b></span>
              <input v-model="form.response_date" type="date" :max="today" class="inp" :class="err('response_date')" />
            </label>
            <div>
              <span class="lbl">Sex <b class="req">*</b></span>
              <div class="grid grid-cols-2 gap-2" :class="errBox('sex')">
                <label v-for="s in ['male','female']" :key="s" class="choice capitalize" :class="form.sex === s && 'choice-on'">
                  <input type="radio" class="sr-only" v-model="form.sex" :value="s" />{{ s }}
                </label>
              </div>
            </div>
            <label class="block">
              <span class="lbl">Age <b class="req">*</b></span>
              <input v-model="form.age" type="number" inputmode="numeric" min="1" max="120" class="inp" :class="err('age')" />
            </label>
            <label class="block sm:col-span-3">
              <span class="lbl">Name <span class="opt">(optional)</span></span>
              <input v-model="form.name" class="inp" autocomplete="off" />
            </label>
            <label class="block sm:col-span-3">
              <span class="lbl">Address <span class="opt">(optional)</span></span>
              <input v-model="form.address" class="inp" autocomplete="off" />
            </label>
          </div>
        </section>

        <!-- Section: Citizen's Charter -->
        <section class="card">
          <h2 class="h">Citizen's Charter (CC)</h2>
          <p class="text-xs text-slate-500 -mt-1 mb-3">The CC is an official document that reflects the services of a government agency/office, including its requirements, fees, and processing times.</p>

          <p class="q">CC1. Which of the following best describes your awareness of a CC? <b class="req">*</b></p>
          <div class="space-y-2 mb-4" :class="errBox('cc1')">
            <label v-for="o in cc1Opts" :key="o.v" class="row" :class="form.cc1 === o.v && 'choice-on'">
              <input type="radio" class="sr-only" v-model="form.cc1" :value="o.v" />
              <span class="num">{{ o.v }}</span><span>{{ o.t }}</span>
            </label>
          </div>

          <div :class="notAware && 'opacity-50'">
            <p class="q">CC2. If aware of CC (answered 1-3 in CC1), would you say that the CC of this office was …? <b v-if="!notAware" class="req">*</b></p>
            <div class="space-y-2 mb-4" :class="errBox('cc2')">
              <label v-for="o in cc2Opts" :key="o.v" class="row" :class="[effCc2 === o.v && 'choice-on', notAware && 'pointer-events-none']">
                <input type="radio" class="sr-only" :checked="effCc2 === o.v" :disabled="notAware" @change="form.cc2 = o.v" />
                <span class="num">{{ o.v }}</span><span>{{ o.t }}</span>
              </label>
            </div>

            <p class="q">CC3. If aware of CC (answered codes 1-3 in CC1), how much did the CC help you in your transaction? <b v-if="!notAware" class="req">*</b></p>
            <div class="space-y-2" :class="errBox('cc3')">
              <label v-for="o in cc3Opts" :key="o.v" class="row" :class="[effCc3 === o.v && 'choice-on', notAware && 'pointer-events-none']">
                <input type="radio" class="sr-only" :checked="effCc3 === o.v" :disabled="notAware" @change="form.cc3 = o.v" />
                <span class="num">{{ o.v }}</span><span>{{ o.t }}</span>
              </label>
            </div>
          </div>
          <p v-if="notAware" class="text-xs text-slate-500 mt-2">CC2 and CC3 are automatically marked Not Applicable.</p>
        </section>

        <!-- Section: SQD -->
        <section class="card">
          <h2 class="h">Rate your experience</h2>
          <p class="text-xs text-slate-500 -mt-1 mb-3">For SQD 0-8, please select the option that best corresponds to your answer.</p>

          <div v-for="(q, i) in sqd" :key="i" class="py-3 border-t border-slate-100 first:border-0 first:pt-0" :class="errBox('sqd' + i)">
            <p class="text-sm font-semibold text-slate-800 mb-0.5"><span class="text-blue-800">SQD{{ i }}.</span> {{ q.t }} <b class="req">*</b></p>
            <p v-if="q.note" class="text-[11px] text-slate-500 mb-1">{{ q.note }}</p>
            <div class="grid grid-cols-6 gap-1.5 sm:gap-2 mt-2">
              <label v-for="r in scale" :key="r.v" class="face" :class="sqdVal[i] === r.v && 'face-on'" :title="r.t">
                <input type="radio" class="sr-only" :name="'sqd' + i" :checked="sqdVal[i] === r.v" @change="sqdVal[i] = r.v" />
                <span class="text-xl sm:text-2xl leading-none">{{ r.e }}</span>
                <span class="text-[9px] sm:text-[10px] font-semibold leading-tight mt-1 text-center">{{ r.s }}</span>
              </label>
            </div>
          </div>
        </section>

        <!-- Section: closing -->
        <section class="card">
          <h2 class="h">Anything else?</h2>
          <label class="block">
            <span class="lbl">Suggestions on how we can further improve our services <span class="opt">(optional)</span></span>
            <textarea v-model="form.suggestions" rows="3" maxlength="3000" class="inp"></textarea>
          </label>
          <label class="block mt-3">
            <span class="lbl">Email address <span class="opt">(optional)</span></span>
            <input v-model="form.email" type="email" class="inp" :class="err('email')" autocomplete="off" />
          </label>
        </section>

        <p v-if="message" class="text-sm font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">{{ message }}</p>

        <button type="submit" :disabled="busy"
          class="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 text-white font-extrabold text-base shadow-lg disabled:opacity-60">
          {{ busy ? 'Submitting…' : 'Submit feedback' }}
        </button>
        <p class="text-center text-xs text-slate-500">Thank you for your feedback!</p>
      </form>
    </main>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue'
import { api } from '../stores/auth'
import { doleLogo } from '../utils/logos'

const pad = (n: number) => String(n).padStart(2, '0')
const d = new Date()
const today = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

const clientTypes = [
  { v: 'citizen', t: 'Citizen', s: 'Individual / general public' },
  { v: 'business', t: 'Business', s: 'Private company / organization' },
  { v: 'government', t: 'Government', s: 'Employee or another agency' },
]
const cc1Opts = [
  { v: 1, t: 'I know what a CC is and I saw this office\'s CC.' },
  { v: 2, t: 'I know what a CC is but I did NOT see this office\'s CC.' },
  { v: 3, t: 'I learned of the CC only when I saw this office\'s CC.' },
  { v: 4, t: 'I do not know what a CC is and I did not see one in this office. (Answer N/A on CC2 and CC3)' },
]
const cc2Opts = [
  { v: 1, t: 'Easy to see' }, { v: 2, t: 'Somewhat easy to see' }, { v: 3, t: 'Difficult to see' },
  { v: 4, t: 'Not visible at all' }, { v: 5, t: 'Not Applicable' },
]
const cc3Opts = [
  { v: 1, t: 'Helped very much' }, { v: 2, t: 'Somewhat helped' }, { v: 3, t: 'Did not help' }, { v: 4, t: 'Not Applicable' },
]
const scale = [
  { v: 5, e: '😄', s: 'Strongly Agree', t: 'Strongly Agree' },
  { v: 4, e: '🙂', s: 'Agree', t: 'Agree' },
  { v: 3, e: '😐', s: 'Neither', t: 'Neither Agree nor Disagree' },
  { v: 2, e: '🙁', s: 'Disagree', t: 'Disagree' },
  { v: 1, e: '😠', s: 'Strongly Disagree', t: 'Strongly Disagree' },
  { v: 0, e: '🚫', s: 'N/A', t: 'Not Applicable' },
]
const sqd: { t: string; note?: string }[] = [
  { t: 'I am satisfied with the service that I availed.' },
  { t: 'I spent a reasonable amount of time for my transaction.' },
  { t: 'The office followed the transaction\'s requirements and steps based on the information provided.' },
  { t: 'The steps (including payment) I needed to do for my transaction were easy and simple.' },
  { t: 'I easily found information about my transaction from the office\'s website.' },
  { t: 'I paid a reasonable amount of fees for my transaction.', note: 'If the service was free, mark N/A.' },
  { t: 'I am confident my online transaction was secure.' },
  { t: 'The office\'s online support was available, and (if asked questions) online support was quick to respond.' },
  { t: 'I got what I needed from the government office, or (if denied) denial of request was sufficiently explained to me.' },
]

interface Form {
  office: string; service: string; transaction_number: string
  client_type: string; response_date: string; sex: string; age: string
  name: string; address: string
  cc1: number | null; cc2: number | null; cc3: number | null
  suggestions: string; email: string; website: string
}

const blank = (): Form => ({
  office: '', service: '', transaction_number: '',
  client_type: '', response_date: today, sex: '', age: '',
  name: '', address: '', cc1: null, cc2: null, cc3: null,
  suggestions: '', email: '', website: '',
})

const form = reactive<Form>(blank())
/** SQD answers: undefined = unanswered, 0 = N/A, 1-5 = rating */
const sqdVal = reactive<(number | undefined)[]>(Array(9).fill(undefined))

const offices = ref<string[]>([])
const services = ref<string[]>([])
const busy = ref(false)
const done = ref(false)
const controlNo = ref('')
const message = ref('')
const errors = reactive<Record<string, boolean>>({})

const notAware = computed(() => form.cc1 === 4)
const effCc2 = computed(() => (notAware.value ? 5 : form.cc2))
const effCc3 = computed(() => (notAware.value ? 4 : form.cc3))

const err = (k: string) => (errors[k] ? 'ring-2 ring-red-400 border-red-400' : '')
const errBox = (k: string) => (errors[k] ? 'ring-2 ring-red-300 rounded-xl p-1' : '')

onMounted(async () => {
  // optional pre-selection via link / QR: /csm?office=...&service=...
  const q = new URLSearchParams(window.location.search)
  form.office = q.get('office') || ''
  form.service = q.get('service') || ''
  try {
    const { data } = await api.get('/public/csm/options')
    offices.value = data.offices || []
    services.value = data.services || []
    if (!form.office && offices.value.length === 1) form.office = offices.value[0] ?? ''
  } catch { /* suggestions are optional */ }
})

function validate(): boolean {
  Object.keys(errors).forEach((k) => delete errors[k])
  if (!form.office.trim()) errors.office = true
  if (!form.service.trim()) errors.service = true
  if (!form.client_type) errors.client_type = true
  if (!form.response_date || form.response_date > today) errors.response_date = true
  if (!form.sex) errors.sex = true
  const age = Number(form.age)
  if (!age || age < 1 || age > 120) errors.age = true
  if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) errors.email = true
  if (!form.cc1) errors.cc1 = true
  if (!notAware.value) {
    if (!form.cc2) errors.cc2 = true
    if (!form.cc3) errors.cc3 = true
  }
  sqdVal.forEach((v, i) => { if (v === undefined) errors['sqd' + i] = true })
  return Object.keys(errors).length === 0
}

async function submit() {
  message.value = ''
  if (!validate()) {
    message.value = 'Please complete the highlighted required items.'
    const el = document.querySelector('.ring-red-400, .ring-red-300')
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }
  busy.value = true
  try {
    const payload: Record<string, unknown> = {
      ...form,
      age: Number(form.age),
      cc2: effCc2.value,
      cc3: effCc3.value,
    }
    sqdVal.forEach((v, i) => { payload['sqd' + i] = v === 0 || v === undefined ? null : v })
    const { data } = await api.post('/public/csm', payload)
    controlNo.value = data.control_no
    done.value = true
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (e: unknown) {
    const ax = e as { response?: { status?: number; data?: { message?: string } } }
    message.value = ax.response?.status === 429
      ? 'Too many submissions. Please wait a minute and try again.'
      : ax.response?.data?.message || 'Could not submit. Please try again.'
  } finally {
    busy.value = false
  }
}

function reset() {
  const keepOffice = form.office
  const keepService = form.service
  Object.assign(form, blank(), { office: keepOffice, service: keepService })
  sqdVal.fill(undefined)
  Object.keys(errors).forEach((k) => delete errors[k])
  done.value = false
  window.scrollTo({ top: 0 })
}
</script>

<style scoped>
.card { background:#fff; border-radius:1rem; box-shadow:0 10px 15px -3px rgb(0 0 0/.1); border:1px solid #e2e8f0; padding:1rem; }
@media (min-width:640px){ .card{ padding:1.5rem; } }
.h { font-size:1rem; font-weight:800; color:#0f172a; margin-bottom:.75rem; padding-bottom:.5rem; border-bottom:1px solid #f1f5f9; }
.lbl { display:block; font-size:.75rem; font-weight:700; color:#475569; margin-bottom:.25rem; }
.opt { font-weight:400; color:#94a3b8; }
.req { color:#ef4444; }
.q { font-size:.875rem; font-weight:600; color:#1e293b; margin-bottom:.5rem; }
.inp { width:100%; padding:.75rem; border-radius:.75rem; border:1px solid #cbd5e1; background:#fff; font-size:1rem; color:#0f172a; }
.inp:focus { outline:none; box-shadow:0 0 0 2px #3b82f6; }
.choice { display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:.125rem; padding:.75rem; border-radius:.75rem; border:1px solid #cbd5e1; background:#fff; font-size:.875rem; color:#334155; cursor:pointer; user-select:none; transition:all .15s; }
.choice-on { border-color:#2563eb; background:#eff6ff; color:#1e3a8a; box-shadow:0 0 0 2px #3b82f6; }
.row { display:flex; align-items:flex-start; gap:.75rem; padding:.625rem .75rem; border-radius:.75rem; border:1px solid #cbd5e1; background:#fff; font-size:.875rem; color:#334155; cursor:pointer; user-select:none; transition:all .15s; }
.num { flex-shrink:0; width:1.5rem; height:1.5rem; border-radius:9999px; background:#f1f5f9; color:#334155; font-size:.75rem; font-weight:700; display:flex; align-items:center; justify-content:center; }
.face { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:.5rem .125rem; border-radius:.75rem; border:1px solid #cbd5e1; background:#fff; cursor:pointer; user-select:none; transition:all .15s; color:#475569; }
.face-on { border-color:#2563eb; background:#2563eb; color:#fff; box-shadow:0 0 0 2px #93c5fd; transform:scale(1.05); }
</style>