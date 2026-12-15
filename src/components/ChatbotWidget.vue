<template>
  <!-- floating button -->
  <button
    v-if="!open"
    type="button"
    @click="openChat"
    class="fixed bottom-4 right-4 z-40 flex items-center gap-2 pl-4 pr-5 py-3 rounded-full bg-gradient-to-r from-blue-700 to-indigo-700 text-white font-bold text-sm shadow-2xl hover:scale-105 transition cursor-pointer"
    aria-label="Open chat assistant"
  >
    <span class="text-xl leading-none">💬</span>
    <span class="hidden sm:inline">Ask Ka-DOLE</span>
  </button>

  <Teleport to="body">
    <div
      v-if="open"
      class="fixed z-[70] inset-0 sm:inset-auto sm:bottom-4 sm:right-4 sm:w-[400px] sm:h-[600px] sm:max-h-[calc(100vh-2rem)] flex flex-col bg-white sm:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
      role="dialog"
      aria-label="DOLE VIII chat assistant"
    >
      <!-- header -->
      <div class="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-900 to-indigo-800 text-white shrink-0">
        <div class="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-lg">🤖</div>
        <div class="min-w-0 flex-1">
          <p class="font-extrabold text-sm leading-tight">Ka-DOLE Assistant</p>
          <p class="text-[11px] text-blue-100 leading-tight">DOLE Region VIII &bull; AI-powered</p>
        </div>
        <button @click="reset" title="Start over" class="p-2 rounded-lg hover:bg-white/15 text-sm cursor-pointer" aria-label="New conversation">↺</button>
        <button @click="open = false" class="p-2 rounded-lg hover:bg-white/15 text-lg leading-none cursor-pointer" aria-label="Close chat">✕</button>
      </div>

      <!-- messages -->
      <div ref="scroller" class="flex-1 overflow-y-auto bg-slate-50 px-3 py-4 space-y-3">
        <div v-for="(m, i) in messages" :key="i" class="flex" :class="m.role === 'user' ? 'justify-end' : 'justify-start'">
          <div
            class="max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed break-words"
            :class="m.role === 'user' ? 'bg-blue-700 text-white rounded-br-md' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-md shadow-sm'"
          >
            <span v-if="m.role === 'user'" class="whitespace-pre-wrap">{{ m.content }}</span>
            <span v-else v-html="render(m.content)"></span>
          </div>
        </div>

        <div v-if="busy" class="flex justify-start">
          <div class="px-4 py-3 rounded-2xl rounded-bl-md bg-white border border-slate-200 shadow-sm flex gap-1">
            <i class="dot"></i><i class="dot" style="animation-delay:.15s"></i><i class="dot" style="animation-delay:.3s"></i>
          </div>
        </div>

        <!-- quick questions -->
        <div v-if="messages.length <= 1 && !busy" class="flex flex-wrap gap-2 pt-1">
          <button v-for="q in QUICK" :key="q" @click="send(q)" class="px-3 py-1.5 rounded-full bg-white border border-blue-200 text-blue-800 text-xs font-semibold hover:bg-blue-50 cursor-pointer">{{ q }}</button>
        </div>
      </div>

      <!-- input -->
      <form @submit.prevent="send()" class="shrink-0 border-t border-slate-200 bg-white p-3">
        <div class="flex items-end gap-2">
          <textarea
            ref="box"
            v-model="draft"
            rows="1"
            maxlength="800"
            placeholder="Type your question…"
            @keydown.enter.exact.prevent="send()"
            class="flex-1 resize-none max-h-28 px-3 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          ></textarea>
          <button type="submit" :disabled="busy || !draft.trim()" class="h-10 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm disabled:opacity-50 cursor-pointer">Send</button>
        </div>
        <p class="text-[10px] text-slate-400 mt-1.5 leading-tight">
          AI answers may be inaccurate. Please confirm requirements with your nearest DOLE Field Office. Do not share personal information here.
        </p>
      </form>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import { api } from '../stores/auth'

interface Msg { role: 'user' | 'assistant'; content: string }

const GREETING: Msg = {
  role: 'assistant',
  content: 'Hello! I am **Ka-DOLE**, the virtual assistant of DOLE Region VIII. Ask me about our programs, requirements, how to avail them, field offices, or job posts. 😊',
}
const QUICK = [
  'How do I apply for TUPAD?',
  'What are the requirements for SPES?',
  'Where is the nearest field office?',
  'Are there job openings?',
]

const open = ref(false)
const busy = ref(false)
const draft = ref('')
const messages = ref<Msg[]>([GREETING])
const scroller = ref<HTMLElement | null>(null)
const box = ref<HTMLTextAreaElement | null>(null)

function openChat() {
  open.value = true
  nextTick(() => box.value?.focus())
}

function reset() {
  messages.value = [GREETING]
  draft.value = ''
}

function scrollDown() {
  nextTick(() => {
    if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight
  })
}
watch(() => messages.value.length, scrollDown)
watch(busy, scrollDown)

/** Escape HTML first, then allow only **bold**, bullet lists, line breaks and http(s) links. */
function render(text: string): string {
  const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const lines = esc.split('\n').map((l) => {
    const t = l.trim()
    if (/^[-*•]\s+/.test(t)) return '<div class="flex gap-2"><span>•</span><span>' + t.replace(/^[-*•]\s+/, '') + '</span></div>'
    return t === '' ? '<div class="h-1.5"></div>' : '<div>' + t + '</div>'
  })
  return lines
    .join('')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-blue-700 underline">$1</a>')
}

async function send(preset?: string) {
  const text = (preset ?? draft.value).trim()
  if (!text || busy.value) return

  messages.value.push({ role: 'user', content: text })
  draft.value = ''
  busy.value = true

  try {
    // never send the greeting; keep the last 10 turns
    const history = messages.value.slice(1).slice(-10)
    const { data } = await api.post('/public/chat', { messages: history }, { timeout: 60000 })
    messages.value.push({ role: 'assistant', content: String(data.reply || 'Sorry, I have no answer for that.') })
  } catch (e: unknown) {
    const status = (e as { response?: { status?: number } }).response?.status
    messages.value.push({
      role: 'assistant',
      content: status === 429
        ? 'You are sending messages too quickly. Please wait a moment and try again.'
        : 'Sorry, I could not connect right now. The server may be waking up. Please try again in a few seconds, or contact your nearest DOLE Field Office.',
    })
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.dot { display:inline-block; width:.45rem; height:.45rem; border-radius:9999px; background:#94a3b8; animation: bounce 1s infinite ease-in-out; }
@keyframes bounce { 0%, 80%, 100% { transform: translateY(0); opacity:.5; } 40% { transform: translateY(-4px); opacity:1; } }
</style>
