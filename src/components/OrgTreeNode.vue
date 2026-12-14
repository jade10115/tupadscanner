<template>
  <!-- ===================== Desktop / tablet: top-down org chart ===================== -->
  <li v-if="layout === 'chart'">
    <!-- unit banner (division / unit) -->
    <div
      v-if="isUnit"
      class="inline-block min-w-[11rem] max-w-[15rem] rounded-xl bg-gradient-to-br from-blue-900 to-indigo-800 text-white shadow-md px-4 py-2.5 align-top"
    >
      <p class="text-[13px] font-extrabold leading-tight break-words">{{ node.title }}</p>
      <p v-if="node.subtitle" class="text-[10px] font-bold uppercase tracking-widest text-amber-300 mt-0.5">{{ node.subtitle }}</p>
    </div>

    <!-- person card -->
    <div
      v-else
      :class="small ? 'w-40' : 'w-48'"
      class="inline-block rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition p-2.5 text-center align-top"
    >
      <div class="mx-auto w-11 h-11 rounded-full overflow-hidden bg-gradient-to-br from-blue-900 to-indigo-700 text-white flex items-center justify-center text-sm font-extrabold ring-2 ring-white shadow">
        <img v-if="node.image_url" :src="node.image_url" :alt="node.title" class="w-full h-full object-cover" loading="lazy" />
        <span v-else>{{ initials }}</span>
      </div>
      <p class="mt-1.5 text-[12px] font-extrabold text-slate-900 leading-tight break-words">{{ node.title }}</p>
      <p v-if="node.subtitle" class="mt-0.5 text-[10px] font-semibold text-blue-800 leading-snug break-words">{{ node.subtitle }}</p>
    </div>

    <!-- many leaf children: stack them under the parent instead of spreading sideways -->
    <div v-if="compact" class="org-compact">
      <div :class="node.children.length >= 9 ? 'grid-cols-2' : 'grid-cols-1'" class="grid gap-1.5 justify-center">
        <div
          v-for="c in node.children"
          :key="c.id"
          class="w-40 rounded-xl bg-white border border-slate-200 shadow-sm px-2 py-1.5 text-center"
        >
          <p class="text-[11px] font-extrabold text-slate-900 leading-tight break-words">{{ c.title }}</p>
          <p v-if="c.subtitle" class="text-[10px] font-semibold text-blue-800 leading-snug break-words">{{ c.subtitle }}</p>
        </div>
      </div>
    </div>

    <ul v-else-if="node.children.length">
      <OrgTreeNode v-for="c in node.children" :key="c.id" :node="c" layout="chart" :depth="depth + 1" />
    </ul>
  </li>

  <!-- ===================== Phones: collapsible indented list ===================== -->
  <li v-else class="list-none">
    <details v-if="node.children.length" :open="depth < 2" class="group">
      <summary class="list-none cursor-pointer [&::-webkit-details-marker]:hidden">
        <div :class="isUnit ? 'bg-gradient-to-br from-blue-900 to-indigo-800 text-white border-blue-900' : 'bg-white border-slate-200'" class="flex items-center gap-3 rounded-xl border shadow-sm p-2.5">
          <div v-if="!isUnit" class="w-10 h-10 shrink-0 rounded-full overflow-hidden bg-gradient-to-br from-blue-900 to-indigo-700 text-white flex items-center justify-center text-xs font-extrabold">
            <img v-if="node.image_url" :src="node.image_url" :alt="node.title" class="w-full h-full object-cover" loading="lazy" />
            <span v-else>{{ initials }}</span>
          </div>
          <div class="min-w-0 flex-1">
            <p :class="isUnit ? 'text-white' : 'text-slate-900'" class="text-sm font-extrabold leading-tight break-words">{{ node.title }}</p>
            <p v-if="node.subtitle" :class="isUnit ? 'text-amber-300' : 'text-blue-800'" class="text-[11px] font-semibold leading-snug break-words">{{ node.subtitle }}</p>
          </div>
          <span :class="isUnit ? 'text-white/80' : 'text-slate-500'" class="text-[10px] font-bold shrink-0">{{ node.children.length }} ▾</span>
        </div>
      </summary>
      <ul class="mt-2 ml-5 pl-4 border-l-2 border-slate-300 space-y-2">
        <OrgTreeNode v-for="c in node.children" :key="c.id" :node="c" layout="list" :depth="depth + 1" />
      </ul>
    </details>

    <div v-else :class="isUnit ? 'bg-gradient-to-br from-blue-900 to-indigo-800 text-white border-blue-900' : 'bg-white border-slate-200'" class="flex items-center gap-3 rounded-xl border shadow-sm p-2.5">
      <div v-if="!isUnit" class="w-10 h-10 shrink-0 rounded-full overflow-hidden bg-gradient-to-br from-blue-900 to-indigo-700 text-white flex items-center justify-center text-xs font-extrabold">
        <img v-if="node.image_url" :src="node.image_url" :alt="node.title" class="w-full h-full object-cover" loading="lazy" />
        <span v-else>{{ initials }}</span>
      </div>
      <div class="min-w-0">
        <p :class="isUnit ? 'text-white' : 'text-slate-900'" class="text-sm font-extrabold leading-tight break-words">{{ node.title }}</p>
        <p v-if="node.subtitle" :class="isUnit ? 'text-amber-300' : 'text-blue-800'" class="text-[11px] font-semibold leading-snug break-words">{{ node.subtitle }}</p>
      </div>
    </div>
  </li>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface OrgNode {
  id: number
  title: string
  subtitle: string | null
  image_url: string | null
  meta: Record<string, any> | null
  children: OrgNode[]
}

const props = withDefaults(
  defineProps<{
    node: OrgNode
    layout: 'chart' | 'list'
    depth?: number
  }>(),
  { depth: 0 }
)

const isUnit = computed(() => props.node.meta?.kind === 'unit')

// 4+ children that are all leaves => show as a vertical stack
const compact = computed(
  () => props.node.children.length >= 4 && props.node.children.every((c) => c.children.length === 0)
)

const small = computed(() => props.depth >= 4)

const initials = computed(() => {
  const words = props.node.title
    .replace(/\(.*?\)/g, '')
    .replace(/^(atty|engr|dr)\.?\s+/i, '')
    .split(/\s+/)
    .filter((w) => w.length > 0)
  const a = words[0]?.charAt(0) ?? ''
  const b = words.length > 1 ? (words[words.length - 1]?.charAt(0) ?? '') : ''
  return (a + b).toUpperCase() || '?'
})
</script>

<style>
/* Connector lines for the org chart (non-scoped on purpose: the component is recursive) */
.org-tree ul {
  display: flex;
  justify-content: center;
  padding-top: 26px;
  position: relative;
  margin: 0;
}
.org-tree li {
  list-style: none;
  text-align: center;
  position: relative;
  padding: 26px 8px 0 8px;
}
.org-tree li::before,
.org-tree li::after {
  content: '';
  position: absolute;
  top: 0;
  right: 50%;
  width: 50%;
  height: 26px;
  border-top: 2px solid #cbd5e1;
}
.org-tree li::after {
  right: auto;
  left: 50%;
  border-left: 2px solid #cbd5e1;
}
.org-tree li:only-child::before,
.org-tree li:only-child::after {
  display: none;
}
.org-tree li:only-child {
  padding-top: 0;
}
.org-tree li:first-child::before,
.org-tree li:last-child::after {
  border: 0 none;
}
.org-tree li:last-child::before {
  border-right: 2px solid #cbd5e1;
  border-radius: 0 10px 0 0;
}
.org-tree li:first-child::after {
  border-radius: 10px 0 0 0;
}
.org-tree li ul::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  height: 26px;
  border-left: 2px solid #cbd5e1;
}
/* stacked leaf children */
.org-compact {
  position: relative;
  padding-top: 22px;
}
.org-compact::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  height: 22px;
  border-left: 2px solid #cbd5e1;
}
/* root list has no connector above it */
.org-tree > ul {
  padding-top: 0;
}
.org-tree > ul > li {
  padding-top: 0;
}
.org-tree > ul > li::before,
.org-tree > ul > li::after {
  display: none;
}
</style>
