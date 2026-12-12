<template>
  <!-- Renders up to 4 grid cells. Put it inside your own grid. -->
  <template v-if="offline">
    <div v-if="!hideProvince">
      <label class="block text-[11px] font-bold text-slate-600 mb-0.5">Province</label>
      <input :value="val(keys.province)" @input="emitEdit(keys.province, ev($event).toUpperCase())" :class="[cls(keys.province), inputCls]" />
    </div>
    <div v-if="!hideMunicipality">
      <label class="block text-[11px] font-bold text-slate-600 mb-0.5">City / Municipality</label>
      <input :value="val(keys.municipality)" @input="emitEdit(keys.municipality, ev($event).toUpperCase())" :class="[cls(keys.municipality), inputCls]" />
    </div>
    <div v-if="keys.barangay">
      <label class="block text-[11px] font-bold text-slate-600 mb-0.5">Barangay</label>
      <input :value="val(keys.barangay)" @input="emitEdit(keys.barangay!, ev($event).toUpperCase())" :class="[cls(keys.barangay), inputCls]" />
    </div>
    <div v-if="!hideDistrict">
      <label class="block text-[11px] font-bold text-slate-600 mb-0.5">District</label>
      <input :value="val(keys.district)" @input="emitEdit(keys.district, ev($event).toUpperCase())" :class="[cls(keys.district), inputCls]" />
    </div>
  </template>

  <template v-else>
    <div v-if="!hideProvince">
      <label class="block text-[11px] font-bold text-slate-600 mb-0.5">Province</label>
      <select :value="provinceValue" @change="onProvince(ev($event))" :class="[cls(keys.province), inputCls, 'bg-white']">
        <option value="">&mdash; select &mdash;</option>
        <option v-for="o in provinceOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
      </select>
    </div>

    <div v-if="!hideMunicipality">
      <label class="block text-[11px] font-bold text-slate-600 mb-0.5">City / Municipality</label>
      <select :value="lguValue" @change="onLgu(ev($event))" :disabled="!val(keys.province)" :class="[cls(keys.municipality), inputCls, 'bg-white']">
        <option value="">{{ loadingLgus ? 'Loading...' : '— select —' }}</option>
        <option v-for="o in lguOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
      </select>
    </div>

    <div v-if="keys.barangay">
      <label class="block text-[11px] font-bold text-slate-600 mb-0.5">Barangay</label>
      <select v-if="barangays.length" :value="val(keys.barangay)" @change="emitEdit(keys.barangay!, ev($event))" :class="[cls(keys.barangay), inputCls, 'bg-white']">
        <option value="">&mdash; select &mdash;</option>
        <option v-for="o in barangayOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
      </select>
      <input v-else :value="val(keys.barangay)" @input="emitEdit(keys.barangay!, ev($event).toUpperCase())"
             :placeholder="loadingBrgy ? 'Loading...' : 'Type barangay'" :class="[cls(keys.barangay), inputCls]" />
    </div>

    <div v-if="!hideDistrict">
      <label class="block text-[11px] font-bold text-slate-600 mb-0.5">District</label>
      <select v-if="districtList.length" :value="val(keys.district)" @change="emitEdit(keys.district, ev($event))" :class="[cls(keys.district), inputCls, 'bg-white']">
        <option value="">&mdash;</option>
        <option v-for="d in districtOptions" :key="d" :value="d">{{ d }}</option>
      </select>
      <input v-else :value="val(keys.district)" @input="emitEdit(keys.district, ev($event).toUpperCase())" :class="[cls(keys.district), inputCls]" />
    </div>
  </template>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { getProvinces, getLgus, getBarangays, districtsFor, lguKey, type PsgcItem } from '../composables/usePsgc'

interface Keys {
  municipality: string
  province: string
  district: string
  barangay?: string
}

const props = withDefaults(
  defineProps<{
    data: Record<string, any>
    keys?: Keys
    hideMunicipality?: boolean
    hideProvince?: boolean
    hideDistrict?: boolean
    /** Restrict the district dropdown (used by projects limited to certain districts) */
    districtChoices?: string[]
    classFor?: (key: string) => string
  }>(),
  {
    keys: () => ({ municipality: 'city_municipality', province: 'province', district: 'district', barangay: 'barangay' }),
    hideMunicipality: false,
    hideProvince: false,
    hideDistrict: false,
    districtChoices: () => [],
    classFor: undefined,
  }
)

const emit = defineEmits<{ (e: 'edit', key: string, value: string): void }>()

const inputCls = 'w-full border rounded-lg px-2.5 py-1.5 text-xs'
const provinces = ref<PsgcItem[]>([])
const lgus = ref<PsgcItem[]>([])
const barangays = ref<PsgcItem[]>([])
const offline = ref(false)
const loadingLgus = ref(false)
const loadingBrgy = ref(false)

const ev = (e: Event) => (e.target as HTMLInputElement | HTMLSelectElement).value
const val = (k: string) => String(props.data[k] ?? '')
const cls = (k: string) => (props.classFor ? props.classFor(k) : 'border-slate-300')
const emitEdit = (k: string, v: string) => emit('edit', k, v)

const provinceItem = computed(() => provinces.value.find((p) => p.name === val(props.keys.province).trim().toUpperCase()))
const lguItem = computed(() => {
  const cur = lguKey(val(props.keys.municipality))
  return cur ? lgus.value.find((l) => lguKey(l.name) === cur) : undefined
})

type Opt = { value: string; label: string }
const withCurrent = (names: string[], cur: string): Opt[] => {
  const out: Opt[] = names.map((n) => ({ value: n, label: n }))
  if (cur && !names.includes(cur)) out.unshift({ value: cur, label: `${cur} (not in list)` })
  return out
}

const provinceValue = computed(() => provinceItem.value?.name ?? val(props.keys.province))
const provinceOptions = computed(() => withCurrent(provinces.value.map((p) => p.name), val(props.keys.province).trim().toUpperCase()))
const lguValue = computed(() => lguItem.value?.name ?? val(props.keys.municipality))
const lguOptions = computed(() => withCurrent(lgus.value.map((l) => l.name), lguItem.value ? '' : val(props.keys.municipality)))
const barangayOptions = computed(() => withCurrent(barangays.value.map((b) => b.name), val(props.keys.barangay ?? '')))
const districtList = computed(() => (props.districtChoices.length ? props.districtChoices : districtsFor(val(props.keys.province))))
const districtOptions = computed(() => {
  const cur = val(props.keys.district)
  return cur && !districtList.value.includes(cur) ? [cur, ...districtList.value] : districtList.value
})

let lguToken = 0
let brgyToken = 0

const loadLgus = async () => {
  const token = ++lguToken
  lgus.value = []
  const code = provinceItem.value?.code
  if (!code) return
  loadingLgus.value = true
  try {
    const list = await getLgus(code)
    if (token === lguToken) lgus.value = list
  } catch {
    if (token === lguToken) offline.value = true
  } finally {
    if (token === lguToken) loadingLgus.value = false
  }
}

const loadBarangays = async () => {
  const token = ++brgyToken
  barangays.value = []
  const code = lguItem.value?.code
  if (!props.keys.barangay || !code) return
  loadingBrgy.value = true
  try {
    const list = await getBarangays(code)
    if (token === brgyToken) barangays.value = list
  } catch {
    /* barangay list is optional: falls back to a text box */
  } finally {
    if (token === brgyToken) loadingBrgy.value = false
  }
}

onMounted(async () => {
  try {
    provinces.value = await getProvinces()
  } catch {
    offline.value = true
    return
  }
  await loadLgus()
  await loadBarangays()
})

watch(() => provinceItem.value?.code, loadLgus)
watch(() => lguItem.value?.code, loadBarangays)
// A different LGU can load after the list arrives: re-resolve when the list changes
watch(lgus, loadBarangays)

const onProvince = (v: string) => {
  emitEdit(props.keys.province, v)
  emitEdit(props.keys.municipality, '')
  if (props.keys.barangay) emitEdit(props.keys.barangay, '')
  emitEdit(props.keys.district, '')
}
const onLgu = (v: string) => {
  emitEdit(props.keys.municipality, v)
  if (props.keys.barangay) emitEdit(props.keys.barangay, '')
}
</script>
