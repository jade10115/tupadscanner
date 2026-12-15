<template>
  <div class="min-h-dvh bg-slate-50 font-sans text-slate-900 antialiased">
    <!-- ======================= NAVBAR ======================= -->
    <header class="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div class="h-1 w-full bg-gradient-to-r from-blue-900 via-indigo-600 to-amber-500"></div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <a href="#home" class="flex items-center gap-2.5 min-w-0">
          <img v-if="doleLogo" :src="doleLogo" alt="DOLE logo" class="w-10 h-10 rounded-full object-contain bg-white shadow ring-1 ring-slate-200" />
          <div class="min-w-0 leading-tight">
            <span class="block text-[10px] font-bold uppercase tracking-widest text-blue-800 truncate">Department of Labor and Employment</span>
            <span class="block text-sm sm:text-base font-extrabold text-slate-900 truncate">Regional Office VIII &bull; Eastern Visayas</span>
          </div>
        </a>

        <nav class="hidden lg:flex items-center gap-1">
          <a v-for="l in NAV" :key="l.href" :href="l.href" class="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-blue-900 hover:bg-blue-50 transition">{{ l.label }}</a>
        </nav>

        <div class="flex items-center gap-2">
          <router-link
            :to="auth.isAuthenticated ? '/scanner' : '/login'"
            class="hidden sm:inline-flex items-center px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold shadow-sm transition"
          >
            {{ auth.isAuthenticated ? 'Open System' : 'Staff Login' }}
          </router-link>
          <button
            type="button"
            @click="menuOpen = !menuOpen"
            :aria-expanded="menuOpen"
            aria-label="Toggle navigation menu"
            class="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <svg v-if="!menuOpen" xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      </div>

      <div v-if="menuOpen" class="lg:hidden border-t border-slate-200 bg-white px-4 py-3 grid grid-cols-2 gap-1.5">
        <a v-for="l in NAV" :key="'m' + l.href" :href="l.href" @click="menuOpen = false" class="px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-900">{{ l.label }}</a>
        <router-link :to="auth.isAuthenticated ? '/scanner' : '/login'" class="col-span-2 mt-1 text-center px-4 py-2.5 rounded-xl bg-blue-900 text-white text-sm font-bold">
          {{ auth.isAuthenticated ? 'Open System' : 'Staff Login' }}
        </router-link>
      </div>
    </header>

    <!-- ======================= HERO + NEWS SLIDESHOW ======================= -->
    <section id="home" class="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-900 text-white scroll-mt-20">
      <div class="absolute inset-0 opacity-30 pointer-events-none" style="background-image: radial-gradient(circle at 20% 20%, rgba(251,191,36,.35), transparent 40%), radial-gradient(circle at 85% 70%, rgba(99,102,241,.5), transparent 45%)"></div>

      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-20 grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        <div>
          <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold uppercase tracking-widest text-amber-200">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
            Region VIII &bull; Eastern Visayas
          </span>
          <h1 class="mt-4 text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            Decent work, protected workers, <span class="text-amber-300">stronger communities.</span>
          </h1>
          <p class="mt-4 text-sm sm:text-base text-blue-100/90 max-w-xl leading-relaxed">
            Find DOLE programs you can avail, see what you need to bring, apply for job openings and locate the Field Office nearest to you, all in one place.
          </p>

          <div class="mt-6 flex flex-wrap gap-3">
            <a href="#programs" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-blue-950 text-sm font-extrabold shadow-lg shadow-amber-500/25 transition">Explore Programs</a>
            <a href="#jobs" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-bold transition">View Job Posts</a>
            <a href="#offices" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-bold transition">Find an Office</a>
          </div>

          <dl class="mt-8 grid grid-cols-3 gap-3 max-w-md">
            <div class="rounded-xl bg-white/10 border border-white/15 p-3">
              <dt class="text-[10px] uppercase tracking-widest text-blue-200 font-bold">Programs</dt>
              <dd class="text-2xl font-black">{{ content.program.length + content.flagship.length }}</dd>
            </div>
            <div class="rounded-xl bg-white/10 border border-white/15 p-3">
              <dt class="text-[10px] uppercase tracking-widest text-blue-200 font-bold">Open jobs</dt>
              <dd class="text-2xl font-black">{{ openJobCount }}</dd>
            </div>
            <div class="rounded-xl bg-white/10 border border-white/15 p-3">
              <dt class="text-[10px] uppercase tracking-widest text-blue-200 font-bold">Offices</dt>
              <dd class="text-2xl font-black">{{ content.office.length }}</dd>
            </div>
          </dl>
        </div>

        <!-- Slideshow -->
        <div
          class="relative rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/20 bg-blue-950 aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] select-none"
          @mouseenter="paused = true"
          @mouseleave="paused = false"
          @touchstart.passive="onTouchStart"
          @touchend.passive="onTouchEnd"
          role="region"
          aria-roledescription="carousel"
          aria-label="Latest news"
        >
          <div
            v-for="(s, i) in slides"
            :key="s.id"
            :class="i === slideIndex ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'"
            class="absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none"
            :aria-hidden="i !== slideIndex"
          >
            <img v-if="s.image_url" :src="s.image_url" :alt="s.title" class="absolute inset-0 w-full h-full object-cover" loading="lazy" />
            <div v-else class="absolute inset-0" :style="{ background: slideGradient(i) }"></div>
            <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/10"></div>

            <div class="absolute inset-x-0 bottom-0 max-h-full overflow-hidden p-5 sm:p-7 pb-12 sm:pb-14">
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <span class="px-2.5 py-0.5 rounded-md bg-amber-500 text-blue-950 text-[10px] font-extrabold uppercase tracking-wider">{{ s.subtitle || 'News' }}</span>
                <span v-if="s.published_at" class="text-[11px] font-semibold text-slate-200">{{ fmtDate(s.published_at) }}</span>
              </div>
              <h3 class="text-lg sm:text-2xl font-extrabold leading-snug text-white line-clamp-3">{{ s.title }}</h3>
              <p v-if="s.body" class="mt-1.5 text-xs sm:text-sm text-slate-200 hidden sm:block max-h-11 overflow-hidden">{{ excerpt(s.body, 140) }}</p>
              <button
                v-if="s.id > 0"
                type="button"
                @click="openDetail('news', s)"
                class="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-bold backdrop-blur cursor-pointer"
              >
                Read more &rarr;
              </button>
            </div>
          </div>

          <template v-if="slides.length > 1">
            <button type="button" @click="prevSlide" aria-label="Previous slide" class="absolute z-20 left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/35 hover:bg-black/60 text-white flex items-center justify-center cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
            </button>
            <button type="button" @click="nextSlide" aria-label="Next slide" class="absolute z-20 right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/35 hover:bg-black/60 text-white flex items-center justify-center cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
            </button>
            <div class="absolute z-20 bottom-4 left-0 right-0 flex justify-center gap-1.5">
              <button
                v-for="(s, i) in slides"
                :key="'dot' + s.id"
                type="button"
                @click="goSlide(i)"
                :aria-label="`Go to slide ${i + 1}`"
                :class="i === slideIndex ? 'w-6 bg-amber-400' : 'w-2 bg-white/60 hover:bg-white'"
                class="h-2 rounded-full transition-all cursor-pointer"
              ></button>
            </div>
          </template>
        </div>
      </div>
    </section>

    <!-- ======================= STATE OF LOADING / ERROR ======================= -->
    <div v-if="loadError" class="max-w-3xl mx-auto px-4 mt-8">
      <div class="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span>We could not load the latest content right now. {{ loadError }}</span>
        <button type="button" @click="load" class="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer">Try again</button>
      </div>
    </div>

    <!-- ======================= LATEST UPDATES ======================= -->
    <section id="updates" class="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
        <div>
          <p class="text-[11px] font-extrabold uppercase tracking-widest text-amber-600">What's new</p>
          <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">Latest Updates &amp; Advisories</h2>
        </div>
      </div>

      <div class="grid lg:grid-cols-3 gap-6 items-start">
        <div class="lg:col-span-2">
          <div v-if="loading" class="grid sm:grid-cols-2 gap-4">
            <div v-for="n in 4" :key="n" class="h-32 rounded-2xl bg-slate-200 animate-pulse"></div>
          </div>
          <div v-else-if="content.update.length === 0" class="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No updates posted yet.</div>
          <div v-else class="grid sm:grid-cols-2 gap-4">
            <button
              v-for="u in content.update.slice(0, 6)"
              :key="u.id"
              type="button"
              @click="openDetail('update', u)"
              class="text-left bg-white rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition p-4 cursor-pointer"
            >
              <div class="flex items-center gap-2 mb-1.5">
                <span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase tracking-wider">{{ u.subtitle || 'Update' }}</span>
                <span v-if="u.published_at" class="text-[11px] font-semibold text-slate-500">{{ fmtDate(u.published_at) }}</span>
              </div>
              <h3 class="text-sm font-extrabold text-slate-900 leading-snug line-clamp-2">{{ u.title }}</h3>
              <p v-if="u.body" class="mt-1 text-xs text-slate-600 line-clamp-2">{{ u.body }}</p>
            </button>
          </div>
        </div>

        <!-- Facebook page feed -->
        <aside class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="px-4 py-3 bg-[#1877f2] text-white flex items-center justify-between gap-2">
            <p class="text-sm font-extrabold">Latest from our Facebook page</p>
            <a :href="facebookUrl" target="_blank" rel="noopener" class="text-[11px] font-bold underline">Open ↗</a>
          </div>
          <div ref="fbBox" class="p-2 flex justify-center bg-slate-50 min-h-[12rem]">
            <iframe
              v-if="fbWidth > 0"
              :key="fbWidth"
              :src="facebookEmbedUrl"
              :width="fbWidth"
              height="620"
              style="border: none; overflow: hidden"
              scrolling="no"
              frameborder="0"
              loading="lazy"
              allow="encrypted-media"
              title="DOLE Regional Office VIII Facebook page"
            ></iframe>
          </div>
          <p class="px-4 py-2.5 text-[11px] text-slate-500 border-t border-slate-100">
            If the feed does not appear (ad blocker or private browsing), use the button to open the page directly.
          </p>
          <a :href="facebookUrl" target="_blank" rel="noopener" class="block text-center px-4 py-3 bg-slate-100 hover:bg-slate-200 text-sm font-extrabold text-[#1877f2]">Follow DOLE Tacloban on Facebook</a>
        </aside>
      </div>
    </section>

    <!-- ======================= DOLE 7 FLAGSHIP ======================= -->
    <section id="flagship" class="scroll-mt-20 relative overflow-hidden bg-gradient-to-br from-blue-950 via-indigo-900 to-blue-900 text-white">
      <div class="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-amber-400/20 blur-3xl pointer-events-none"></div>
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div class="max-w-3xl">
          <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400 text-blue-950 text-[11px] font-black uppercase tracking-widest animate-pulse motion-reduce:animate-none">New</span>
          <h2 class="mt-3 text-2xl sm:text-4xl font-black tracking-tight">DOLE 7 Flagship Innovations</h2>
          <p class="mt-2 text-sm sm:text-base text-blue-100/90 leading-relaxed">
            Seven new ways DOLE is creating jobs, building skills and protecting livelihoods, launched in October 2026 under Department Order No. 239-E. Choose one to see who can avail and how.
          </p>
        </div>

        <div v-if="content.flagship.length === 0 && !loading" class="mt-8 rounded-2xl border border-white/20 p-8 text-center text-sm text-blue-100">No flagship programs posted yet.</div>
        <div class="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            v-for="(f, i) in content.flagship"
            :key="f.id"
            type="button"
            @click="openDetail('flagship', f)"
            :class="i === content.flagship.length - 1 && content.flagship.length % 4 === 3 ? 'lg:col-span-1' : ''"
            class="group text-left rounded-2xl bg-white/10 hover:bg-white/[.16] border border-white/20 hover:border-amber-300/70 backdrop-blur p-5 transition cursor-pointer flex flex-col"
          >
            <div class="flex items-center justify-between">
              <span class="text-3xl" aria-hidden="true">{{ metaStr(f, 'icon') || '★' }}</span>
              <span class="w-7 h-7 rounded-full bg-amber-400 text-blue-950 text-xs font-black flex items-center justify-center">{{ i + 1 }}</span>
            </div>
            <h3 class="mt-3 text-base font-extrabold leading-snug">{{ f.title }}</h3>
            <p v-if="f.subtitle" class="mt-0.5 text-xs font-semibold text-amber-200">{{ f.subtitle }}</p>
            <p class="mt-2 text-xs text-blue-100/85 line-clamp-3 flex-1">{{ f.body }}</p>
            <span class="mt-3 text-xs font-bold text-amber-300 group-hover:translate-x-0.5 transition">How to avail &rarr;</span>
          </button>
        </div>
      </div>
    </section>

    <!-- ======================= PROGRAMS (OO1/OO2/OO3) ======================= -->
    <section id="programs" class="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <p class="text-[11px] font-extrabold uppercase tracking-widest text-amber-600">Programs and services</p>
      <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">What DOLE offers and how to avail it</h2>
      <p class="mt-1 text-sm text-slate-600 max-w-3xl">DOLE programs are grouped under three organizational outcomes. Pick one to see its programs, who may apply, the steps and the documents to prepare.</p>

      <div class="mt-6 grid md:grid-cols-3 gap-3">
        <button
          v-for="o in OUTCOMES"
          :key="o.code"
          type="button"
          @click="activeOutcome = o.code"
          :class="activeOutcome === o.code ? 'bg-blue-900 text-white border-blue-900 shadow-lg' : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'"
          class="text-left rounded-2xl border p-4 transition cursor-pointer"
        >
          <div class="flex items-center gap-2">
            <span :class="activeOutcome === o.code ? 'bg-amber-400 text-blue-950' : 'bg-blue-100 text-blue-900'" class="px-2 py-0.5 rounded-md text-[11px] font-black">{{ o.code }}</span>
            <span class="text-[11px] font-bold opacity-80">{{ programsOf(o.code).length }} program(s)</span>
          </div>
          <p class="mt-1.5 text-sm font-extrabold leading-snug">{{ o.short }}</p>
          <p :class="activeOutcome === o.code ? 'text-blue-100' : 'text-slate-500'" class="mt-0.5 text-[11px] leading-snug">{{ o.title }}</p>
        </button>
      </div>

      <div v-if="loading" class="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-for="n in 3" :key="n" class="h-44 rounded-2xl bg-slate-200 animate-pulse"></div>
      </div>
      <div v-else-if="programsOf(activeOutcome).length === 0" class="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No programs posted under {{ activeOutcome }} yet.</div>
      <div v-else class="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <article
          v-for="p in programsOf(activeOutcome)"
          :key="p.id"
          class="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition flex flex-col overflow-hidden"
        >
          <div class="h-1.5 bg-gradient-to-r from-blue-900 to-amber-500"></div>
          <div class="p-5 flex-1 flex flex-col">
            <h3 class="text-base font-extrabold text-slate-900 leading-snug">{{ p.title }}</h3>
            <p v-if="p.subtitle" class="mt-0.5 text-xs font-bold text-blue-800">{{ p.subtitle }}</p>
            <p class="mt-2 text-sm text-slate-600 line-clamp-4 flex-1">{{ p.body }}</p>
            <button type="button" @click="openDetail('program', p)" class="mt-4 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-900 text-blue-900 hover:text-white text-xs font-extrabold transition cursor-pointer">
              How to avail &amp; requirements &rarr;
            </button>
          </div>
        </article>
      </div>
    </section>

    <!-- ======================= JOB POSTS ======================= -->
    <section id="jobs" class="scroll-mt-20 bg-white border-y border-slate-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div class="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <p class="text-[11px] font-extrabold uppercase tracking-widest text-amber-600">Careers and opportunities</p>
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">Job Posts</h2>
          </div>
          <div class="flex flex-col sm:flex-row gap-2 sm:items-center">
            <input v-model.trim="jobSearch" type="search" placeholder="Search job title or place..." class="w-full sm:w-64 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15 focus:outline-none" />
            <label class="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer select-none">
              <input v-model="jobOpenOnly" type="checkbox" class="w-4 h-4 rounded border-slate-300 text-blue-800" />
              Open positions only
            </label>
          </div>
        </div>

        <div v-if="loading" class="mt-6 grid md:grid-cols-2 gap-4">
          <div v-for="n in 2" :key="n" class="h-36 rounded-2xl bg-slate-200 animate-pulse"></div>
        </div>
        <div v-else-if="filteredJobs.length === 0" class="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No job posts match your search.</div>
        <div v-else class="mt-6 grid md:grid-cols-2 gap-4">
          <article v-for="j in filteredJobs" :key="j.id" class="rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:shadow-md transition p-5 flex flex-col gap-3">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <h3 class="text-base font-extrabold text-slate-900 leading-snug">{{ j.title }}</h3>
                <p v-if="j.subtitle" class="text-xs font-semibold text-blue-800">{{ j.subtitle }}</p>
              </div>
              <span :class="deadlineInfo(j).cls" class="shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-extrabold">{{ deadlineInfo(j).label }}</span>
            </div>
            <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
              <span v-if="metaStr(j, 'employment_type')">💼 {{ metaStr(j, 'employment_type') }}</span>
              <span v-if="metaStr(j, 'place')">📍 {{ metaStr(j, 'place') }}</span>
              <span v-if="metaStr(j, 'salary')">💰 {{ metaStr(j, 'salary') }}</span>
            </div>
            <p v-if="j.body" class="text-sm text-slate-600 line-clamp-2">{{ j.body }}</p>
            <div class="flex flex-wrap gap-2 mt-auto">
              <button type="button" @click="openDetail('job', j)" class="px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer">Details &amp; how to apply</button>
              <a v-if="j.link_url" :href="j.link_url" target="_blank" rel="noopener" class="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold">Apply link &nearr;</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- ======================= FIELD OFFICES ======================= -->
    <section id="offices" class="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <p class="text-[11px] font-extrabold uppercase tracking-widest text-amber-600">Visit us</p>
      <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">Regional &amp; Field Offices</h2>
      <p class="mt-1 text-sm text-slate-600">Choose an office to see its location on Google Maps.</p>

      <div v-if="content.office.length === 0 && !loading" class="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No offices posted yet.</div>
      <div v-else class="mt-6 grid lg:grid-cols-5 gap-4 lg:gap-6">
        <ul class="lg:col-span-2 space-y-2 max-h-[30rem] overflow-y-auto pr-1">
          <li v-for="o in content.office" :key="o.id">
            <button
              type="button"
              @click="selectedOfficeId = o.id"
              :class="currentOffice?.id === o.id ? 'border-blue-700 bg-blue-50 shadow-md' : 'border-slate-200 bg-white hover:border-blue-300'"
              class="w-full text-left rounded-2xl border p-3.5 transition cursor-pointer"
            >
              <p class="text-sm font-extrabold text-slate-900">{{ o.title }}</p>
              <p v-if="o.subtitle" class="text-[11px] font-bold text-blue-800">{{ o.subtitle }}</p>
              <p v-if="o.body" class="mt-1 text-xs text-slate-600">{{ o.body }}</p>
            </button>
          </li>
        </ul>

        <div v-if="currentOffice" class="lg:col-span-3 rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm flex flex-col">
          <iframe
            :key="currentOffice.id"
            :src="mapEmbedUrl(currentOffice)"
            :title="`Map of ${currentOffice.title}`"
            class="w-full h-72 sm:h-96 border-0"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            allowfullscreen
          ></iframe>
          <div class="p-4 sm:p-5 space-y-2">
            <h3 class="text-base font-extrabold text-slate-900">{{ currentOffice.title }}</h3>
            <p v-if="currentOffice.body" class="text-sm text-slate-600">📍 {{ currentOffice.body }}</p>
            <p v-if="metaStr(currentOffice, 'head')" class="text-sm text-slate-700">
              👤 <b>{{ metaStr(currentOffice, 'head') }}</b><span v-if="metaStr(currentOffice, 'head_position')" class="text-slate-500"> — {{ metaStr(currentOffice, 'head_position') }}</span>
            </p>
            <p v-if="metaStr(currentOffice, 'hours')" class="text-sm text-slate-600">🕗 {{ metaStr(currentOffice, 'hours') }}</p>
            <p v-if="metaStr(currentOffice, 'mobile')" class="text-sm text-slate-600">📱 {{ metaStr(currentOffice, 'mobile') }}</p>
            <p v-if="metaStr(currentOffice, 'phone')" class="text-sm text-slate-600">
              📞 <a :href="'tel:' + metaStr(currentOffice, 'phone').replace(/[^+\d]/g, '')" class="font-semibold text-blue-800 hover:underline">{{ metaStr(currentOffice, 'phone') }}</a>
            </p>
            <p v-if="metaStr(currentOffice, 'email')" class="text-sm text-slate-600">
              ✉️ <a :href="'mailto:' + metaStr(currentOffice, 'email')" class="font-semibold text-blue-800 hover:underline break-all">{{ metaStr(currentOffice, 'email') }}</a>
            </p>
            <div class="flex flex-wrap gap-2 pt-1">
              <a :href="mapOpenUrl(currentOffice)" target="_blank" rel="noopener" class="px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold">Open in Google Maps</a>
              <a :href="mapDirectionsUrl(currentOffice)" target="_blank" rel="noopener" class="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold">Get directions</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ======================= KEY OFFICIALS ======================= -->
    <section id="officials" class="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <p class="text-[11px] font-extrabold uppercase tracking-widest text-amber-600">Leadership</p>
      <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">Key Officials</h2>
      <p v-if="content.office[0]" class="mt-1 text-sm text-slate-600">
        DOLE Regional Office No. VIII, {{ content.office[0].body }}
        <span v-if="metaStr(content.office[0], 'phone')"> &bull; {{ metaStr(content.office[0], 'phone') }}</span>
        <span v-if="metaStr(content.office[0], 'email')"> &bull; {{ metaStr(content.office[0], 'email') }}</span>
      </p>

      <div v-if="keyOfficials.length === 0 && !loading" class="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">Key officials will be posted here.</div>

      <template v-for="g in officialGroups" :key="g.key">
        <h3 v-if="g.items.length" class="mt-8 mb-3 text-sm font-extrabold uppercase tracking-widest text-blue-900">{{ g.label }}</h3>
        <div v-if="g.items.length" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <article v-for="o in g.items" :key="o.id" class="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-4 flex gap-3.5">
            <div class="w-16 h-16 shrink-0 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-900 to-indigo-700 text-white flex items-center justify-center text-lg font-extrabold">
              <img v-if="o.image_url" :src="o.image_url" :alt="o.title" class="w-full h-full object-cover" loading="lazy" />
              <span v-else>{{ initialsOf(o.title) }}</span>
            </div>
            <div class="min-w-0 space-y-0.5">
              <h4 class="text-sm font-extrabold text-slate-900 leading-snug break-words">{{ o.title }}</h4>
              <p class="text-xs font-bold text-blue-800 break-words">{{ o.subtitle }}</p>
              <p v-if="metaStr(o, 'unit')" class="text-[11px] text-slate-500 break-words">{{ metaStr(o, 'unit') }}</p>
              <p v-if="metaStr(o, 'phone')" class="text-xs text-slate-700 pt-1">📞 <a :href="'tel:' + metaStr(o, 'phone').replace(/[^+\d]/g, '')" class="hover:underline">{{ metaStr(o, 'phone') }}</a></p>
              <p v-if="metaStr(o, 'email')" class="text-xs text-slate-700 break-all">✉️ <a :href="'mailto:' + metaStr(o, 'email')" class="hover:underline">{{ metaStr(o, 'email') }}</a></p>
            </div>
          </article>
        </div>
      </template>
    </section>

    <!-- ======================= ORG CHART ======================= -->
    <section id="orgchart" class="scroll-mt-20 bg-white border-y border-slate-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <p class="text-[11px] font-extrabold uppercase tracking-widest text-amber-600">Our people</p>
        <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">Organizational Chart</h2>

        <div v-if="orgRoots.length === 0 && !loading" class="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">The organizational chart will be posted here.</div>

        <template v-else>
          <!-- desktop / tablet -->
          <div class="org-tree hidden md:block mt-8 overflow-x-auto pb-4">
            <ul class="min-w-max mx-auto">
              <OrgTreeNode v-for="r in orgRoots" :key="r.id" :node="r" layout="chart" />
            </ul>
          </div>
          <!-- phones -->
          <ul class="md:hidden mt-6 space-y-2">
            <OrgTreeNode v-for="r in orgRoots" :key="'l' + r.id" :node="r" layout="list" />
          </ul>
        </template>
      </div>
    </section>

    <!-- ======================= CLIENT FEEDBACK (CSM) ======================= -->
    <section id="feedback" class="scroll-mt-20 bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-900 text-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 grid lg:grid-cols-2 gap-8 items-center">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-widest text-amber-300">Client Satisfaction Measurement</span>
          <h2 class="mt-2 text-2xl sm:text-3xl font-black tracking-tight">Tell us how we did</h2>
          <p class="mt-3 text-sm sm:text-base text-blue-100/90 leading-relaxed max-w-xl">
            Availed of a DOLE service? Answer our short 2-minute survey. Your feedback helps us improve, and your personal information is kept confidential.
          </p>
          <div class="mt-5 flex flex-wrap gap-3">
            <router-link to="/csm" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-blue-950 text-sm font-extrabold shadow-lg shadow-amber-500/25 transition">📝 Answer the survey</router-link>
            <router-link to="/csm-public" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-bold transition">📊 See feedback results</router-link>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-2xl bg-white/10 border border-white/20 p-5 text-center">
            <p class="text-3xl sm:text-4xl font-black text-amber-300">{{ csmStat.pct === null ? '—' : csmStat.pct + '%' }}</p>
            <p class="text-xs text-blue-100 mt-1 font-semibold">Client satisfaction<br />this month</p>
          </div>
          <div class="rounded-2xl bg-white/10 border border-white/20 p-5 text-center">
            <p class="text-3xl sm:text-4xl font-black text-amber-300">{{ csmStat.count }}</p>
            <p class="text-xs text-blue-100 mt-1 font-semibold">Responses<br />this month</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ======================= FOOTER ======================= -->
    <footer class="bg-slate-950 text-slate-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        <div class="flex items-start gap-3">
          <img v-if="doleLogo" :src="doleLogo" alt="DOLE logo" class="w-12 h-12 rounded-full object-contain bg-white p-0.5" />
          <div>
            <p class="text-sm font-extrabold text-white">Department of Labor and Employment</p>
            <p class="text-xs text-slate-400">Regional Office No. VIII &bull; Eastern Visayas</p>
            <p class="mt-2 text-xs text-slate-400">Serving the workers of Leyte, Southern Leyte, Samar, Eastern Samar, Northern Samar and Biliran.</p>
          </div>
        </div>
        <div>
          <p class="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-2">Quick links</p>
          <ul class="grid grid-cols-2 gap-1 text-sm">
            <li v-for="l in NAV" :key="'f' + l.href"><a :href="l.href" class="hover:text-amber-300">{{ l.label }}</a></li>
            <li><router-link to="/csm" class="hover:text-amber-300">Client Survey</router-link></li>
            <li><router-link to="/csm-public" class="hover:text-amber-300">Feedback Results</router-link></li>
          </ul>
        </div>
        <div>
          <p class="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-2">Regional Office</p>
          <p v-if="content.office[0]" class="text-sm">{{ content.office[0].body }}</p>
          <p v-if="content.office[0] && metaStr(content.office[0], 'phone')" class="text-sm mt-1">📞 {{ metaStr(content.office[0], 'phone') }}</p>
          <a :href="facebookUrl" target="_blank" rel="noopener" class="inline-block mt-3 mr-2 px-3.5 py-2 rounded-xl bg-[#1877f2] hover:bg-[#1566d6] text-white text-xs font-extrabold">Facebook page</a>
          <router-link v-if="auth.isAdmin" to="/admin/landing" class="inline-block mt-3 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-blue-950 text-xs font-extrabold">Edit this page</router-link>
        </div>
      </div>
      <div class="border-t border-slate-800 py-4 text-center text-[11px] text-slate-500 px-4">
        &copy; {{ new Date().getFullYear() }} DOLE Regional Office No. VIII. Program information is for guidance; always confirm requirements with your nearest DOLE Field Office.
      </div>
    </footer>

    <!-- AI chat assistant -->
    <ChatbotWidget />

    <!-- Admin quick edit button -->
    <!-- <router-link
      v-if="auth.isAdmin"
      to="/admin/landing"
      class="fixed bottom-4 left-4 z-30 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-blue-950 text-xs font-extrabold shadow-xl"
    >
      ✎ Edit page
    </router-link> -->

    <!-- ======================= DETAIL MODAL ======================= -->
    <Teleport to="body">
      <div
        v-if="detail"
        class="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-sm p-0 sm:p-4"
        @mousedown.self="closeDetail"
        role="dialog"
        aria-modal="true"
      >
        <div class="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
          <div class="relative shrink-0">
            <img v-if="detail.item.image_url" :src="detail.item.image_url" :alt="detail.item.title" class="w-full h-40 sm:h-56 object-cover" />
            <div v-else class="h-2 bg-gradient-to-r from-blue-900 via-indigo-600 to-amber-500"></div>
            <button type="button" @click="closeDetail" aria-label="Close" class="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-700 shadow flex items-center justify-center cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div class="p-5 sm:p-7 overflow-y-auto space-y-4">
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-1.5">
                <span class="px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-900 text-[10px] font-extrabold uppercase tracking-wider">{{ KIND_LABEL[detail.kind] }}</span>
                <span v-if="detail.kind === 'program' && metaStr(detail.item, 'outcome')" class="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-extrabold">{{ metaStr(detail.item, 'outcome') }}</span>
                <span v-if="detail.item.published_at" class="text-[11px] font-semibold text-slate-500">{{ fmtDate(detail.item.published_at) }}</span>
              </div>
              <h3 class="text-xl sm:text-2xl font-black text-slate-900 leading-snug">{{ detail.item.title }}</h3>
              <p v-if="detail.item.subtitle" class="text-sm font-bold text-blue-800 mt-0.5">{{ detail.item.subtitle }}</p>
            </div>

            <p v-if="detail.item.body" class="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{{ detail.item.body }}</p>

            <!-- program / flagship -->
            <template v-if="detail.kind === 'program' || detail.kind === 'flagship'">
              <div v-if="metaStr(detail.item, 'who')" class="rounded-xl bg-blue-50 border border-blue-100 p-3.5">
                <p class="text-[11px] font-extrabold uppercase tracking-widest text-blue-800">Who can avail</p>
                <p class="text-sm text-slate-800 mt-0.5">{{ metaStr(detail.item, 'who') }}</p>
              </div>
              <div v-if="metaLines(detail.item, 'how_to_avail').length">
                <p class="text-[11px] font-extrabold uppercase tracking-widest text-slate-500 mb-2">How to avail</p>
                <ol class="space-y-2">
                  <li v-for="(s, i) in metaLines(detail.item, 'how_to_avail')" :key="'h' + i" class="flex gap-3">
                    <span class="w-6 h-6 shrink-0 rounded-full bg-blue-900 text-white text-xs font-black flex items-center justify-center">{{ i + 1 }}</span>
                    <span class="text-sm text-slate-800 pt-0.5">{{ s }}</span>
                  </li>
                </ol>
              </div>
              <div v-if="metaLines(detail.item, 'requirements').length">
                <p class="text-[11px] font-extrabold uppercase tracking-widest text-slate-500 mb-2">Requirements</p>
                <ul class="space-y-1.5">
                  <li v-for="(r, i) in metaLines(detail.item, 'requirements')" :key="'r' + i" class="flex gap-2 text-sm text-slate-800">
                    <span class="text-emerald-600 font-black">✓</span><span>{{ r }}</span>
                  </li>
                </ul>
              </div>
              <p v-if="metaStr(detail.item, 'note')" class="text-[11px] text-slate-500 border-t border-slate-200 pt-3">{{ metaStr(detail.item, 'note') }}</p>
            </template>

            <!-- job -->
            <template v-if="detail.kind === 'job'">
              <dl class="grid sm:grid-cols-2 gap-2.5 text-sm">
                <div v-if="metaStr(detail.item, 'employment_type')" class="rounded-xl bg-slate-50 border border-slate-200 p-3"><dt class="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">Type</dt><dd class="font-semibold">{{ metaStr(detail.item, 'employment_type') }}</dd></div>
                <div v-if="metaStr(detail.item, 'place')" class="rounded-xl bg-slate-50 border border-slate-200 p-3"><dt class="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">Place of assignment</dt><dd class="font-semibold">{{ metaStr(detail.item, 'place') }}</dd></div>
                <div v-if="metaStr(detail.item, 'salary')" class="rounded-xl bg-slate-50 border border-slate-200 p-3"><dt class="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">Salary</dt><dd class="font-semibold">{{ metaStr(detail.item, 'salary') }}</dd></div>
                <div v-if="metaStr(detail.item, 'deadline')" class="rounded-xl bg-slate-50 border border-slate-200 p-3"><dt class="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">Deadline</dt><dd class="font-semibold">{{ fmtDate(metaStr(detail.item, 'deadline')) }}</dd></div>
              </dl>
              <div v-if="metaLines(detail.item, 'qualifications').length">
                <p class="text-[11px] font-extrabold uppercase tracking-widest text-slate-500 mb-2">Qualifications</p>
                <ul class="space-y-1.5">
                  <li v-for="(q, i) in metaLines(detail.item, 'qualifications')" :key="'q' + i" class="flex gap-2 text-sm text-slate-800"><span class="text-emerald-600 font-black">✓</span><span>{{ q }}</span></li>
                </ul>
              </div>
              <div v-if="metaStr(detail.item, 'how_to_apply')" class="rounded-xl bg-amber-50 border border-amber-200 p-3.5">
                <p class="text-[11px] font-extrabold uppercase tracking-widest text-amber-800">How to apply</p>
                <p class="text-sm text-slate-800 mt-0.5 whitespace-pre-line">{{ metaStr(detail.item, 'how_to_apply') }}</p>
              </div>
            </template>

            <a v-if="detail.item.link_url" :href="detail.item.link_url" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-sm font-bold">
              {{ detail.kind === 'job' ? 'Apply / open link' : 'Read the full details' }} &nearr;
            </a>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { api, useAuthStore } from '../stores/auth'
import { doleLogo } from '../utils/logos'
import OrgTreeNode from '../components/OrgTreeNode.vue'
import ChatbotWidget from '../components/ChatbotWidget.vue'

interface LandingItem {
  id: number
  type: string
  title: string
  subtitle: string | null
  body: string | null
  image_url: string | null
  link_url: string | null
  meta: Record<string, any> | null
  sort_order: number
  published_at: string | null
}

interface OrgNode {
  id: number
  title: string
  subtitle: string | null
  image_url: string | null
  meta: Record<string, any> | null
  children: OrgNode[]
}

type Kind = 'news' | 'update' | 'job' | 'program' | 'flagship'

const auth = useAuthStore()

const NAV = [
  { href: '#updates', label: 'Updates' },
  { href: '#flagship', label: 'DOLE 7 Flagship' },
  { href: '#programs', label: 'Programs' },
  { href: '#jobs', label: 'Job Posts' },
  { href: '#offices', label: 'Offices' },
  { href: '#officials', label: 'Key Officials' },
  { href: '#orgchart', label: 'Org Chart' },
  { href: '#feedback', label: 'Feedback' }
]

const OUTCOMES = [
  { code: 'OO1', short: 'Employment Facilitation', title: 'Employability of workers and competitiveness of MSMEs enhanced' },
  { code: 'OO2', short: "Workers' Rights & Industrial Peace", title: "Protection of workers' rights and maintenance of industrial peace ensured" },
  { code: 'OO3', short: 'Social Protection & Livelihood', title: 'Social protection for vulnerable workers strengthened' }
]

const KIND_LABEL: Record<string, string> = {
  news: 'News',
  update: 'Update',
  job: 'Job post',
  program: 'Program',
  flagship: 'DOLE 7 Flagship'
}

const content = reactive<Record<'news' | 'update' | 'job' | 'program' | 'flagship' | 'office' | 'staff', LandingItem[]>>({
  news: [],
  update: [],
  job: [],
  program: [],
  flagship: [],
  office: [],
  staff: []
})

const loading = ref(true)
const loadError = ref('')
const menuOpen = ref(false)

// ---------- helpers ----------
const pad = (n: number) => String(n).padStart(2, '0')
const toStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const parseStr = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split('-').map(Number)
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1)
}
const excerpt = (text: string | null, max: number): string => {
  const t = (text ?? '').replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max).trimEnd() + '…' : t
}
const fmtDate = (s: string | null) =>
  s ? parseStr(s).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' }) : ''

const metaStr = (item: LandingItem, key: string): string => {
  const v = item.meta?.[key]
  return v === null || v === undefined ? '' : String(v)
}

const metaLines = (item: LandingItem, key: string): string[] => {
  const v = item.meta?.[key]
  if (Array.isArray(v)) return v.map((x) => String(x)).filter((x) => x.trim() !== '')
  if (typeof v === 'string') return v.split('\n').map((x) => x.trim()).filter((x) => x !== '')
  return []
}

// ---------- data ----------
const load = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const res = await api.get('/public/landing')
    for (const k of Object.keys(content) as (keyof typeof content)[]) {
      content[k] = Array.isArray(res.data?.[k]) ? res.data[k] : []
    }
    if (!selectedOfficeId.value && content.office[0]) selectedOfficeId.value = content.office[0].id
  } catch (e: any) {
    loadError.value = e?.response?.data?.message || 'Please check your connection.'
  } finally {
    loading.value = false
  }
}

// ---------- slideshow ----------
const FALLBACK_SLIDE: LandingItem = {
  id: 0,
  type: 'news',
  title: 'Welcome to DOLE Region VIII',
  subtitle: 'Eastern Visayas',
  body: 'Programs, job posts and services for the workers of Leyte, Southern Leyte, Samar, Eastern Samar, Northern Samar and Biliran.',
  image_url: null,
  link_url: null,
  meta: null,
  sort_order: 0,
  published_at: null
}

const slides = computed<LandingItem[]>(() => (content.news.length ? content.news.slice(0, 8) : [FALLBACK_SLIDE]))
const slideIndex = ref(0)
const paused = ref(false)
let timer: ReturnType<typeof setInterval> | null = null
let touchX = 0

const GRADIENTS = [
  'linear-gradient(135deg,#1e3a8a,#4f46e5)',
  'linear-gradient(135deg,#0f766e,#1e3a8a)',
  'linear-gradient(135deg,#b45309,#1e3a8a)',
  'linear-gradient(135deg,#7c3aed,#1e40af)'
]
const slideGradient = (i: number) => GRADIENTS[i % GRADIENTS.length] ?? GRADIENTS[0]

const goSlide = (i: number) => {
  const n = slides.value.length
  slideIndex.value = ((i % n) + n) % n
}
const nextSlide = () => goSlide(slideIndex.value + 1)
const prevSlide = () => goSlide(slideIndex.value - 1)
const onTouchStart = (e: TouchEvent) => {
  touchX = e.touches[0]?.clientX ?? 0
}
const onTouchEnd = (e: TouchEvent) => {
  const dx = (e.changedTouches[0]?.clientX ?? 0) - touchX
  if (Math.abs(dx) > 45) (dx < 0 ? nextSlide : prevSlide)()
}

watch(slides, () => {
  if (slideIndex.value >= slides.value.length) slideIndex.value = 0
})

// ---------- programs ----------
const activeOutcome = ref('OO1')
const programsOf = (code: string) => content.program.filter((p) => metaStr(p, 'outcome') === code)

// ---------- jobs ----------
const jobSearch = ref('')
const jobOpenOnly = ref(false)
const todayStr = toStr(new Date())

const deadlineInfo = (j: LandingItem) => {
  const dl = metaStr(j, 'deadline')
  if (!dl) return { label: 'Open', cls: 'bg-emerald-100 text-emerald-800', open: true }
  const days = Math.round((parseStr(dl).getTime() - parseStr(todayStr).getTime()) / 86400000)
  if (days < 0) return { label: 'Closed', cls: 'bg-slate-200 text-slate-600', open: false }
  if (days === 0) return { label: 'Closes today', cls: 'bg-red-100 text-red-800', open: true }
  if (days <= 7) return { label: `${days} day(s) left`, cls: 'bg-amber-100 text-amber-800', open: true }
  return { label: `Until ${fmtDate(dl)}`, cls: 'bg-emerald-100 text-emerald-800', open: true }
}

const openJobCount = computed(() => content.job.filter((j) => deadlineInfo(j).open).length)

const filteredJobs = computed(() => {
  const q = jobSearch.value.toLowerCase()
  return content.job
    .filter((j) => {
      if (jobOpenOnly.value && !deadlineInfo(j).open) return false
      if (!q) return true
      return `${j.title} ${j.subtitle ?? ''} ${metaStr(j, 'place')} ${metaStr(j, 'employment_type')}`.toLowerCase().includes(q)
    })
    .sort((a, b) => Number(deadlineInfo(b).open) - Number(deadlineInfo(a).open))
})

// ---------- offices / maps ----------
const selectedOfficeId = ref<number | null>(null)
const currentOffice = computed(() => content.office.find((o) => o.id === selectedOfficeId.value) ?? content.office[0] ?? null)

const mapQuery = (o: LandingItem) => {
  const lat = metaStr(o, 'lat')
  const lng = metaStr(o, 'lng')
  return lat && lng ? `${lat},${lng}` : `${o.title} ${o.body ?? ''}`.trim()
}
const mapEmbedUrl = (o: LandingItem) => `https://www.google.com/maps?q=${encodeURIComponent(mapQuery(o))}&z=16&output=embed`
const mapOpenUrl = (o: LandingItem) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(o))}`
const mapDirectionsUrl = (o: LandingItem) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery(o))}`

// ---------- key officials ----------
const keyOfficials = computed(() => content.staff.filter((s) => metaStr(s, 'key_official') === 'yes'))
const officialGroups = computed(() => [
  { key: 'regional', label: 'Regional Office', items: keyOfficials.value.filter((s) => metaStr(s, 'group') !== 'field') },
  { key: 'field', label: 'Provincial Field Offices', items: keyOfficials.value.filter((s) => metaStr(s, 'group') === 'field') }
])
const initialsOf = (title: string) => {
  const words = title
    .replace(/\(.*?\)/g, '')
    .replace(/^(atty|engr|dr)\.?\s+/i, '')
    .split(/\s+/)
    .filter((w) => w.length > 0)
  return ((words[0]?.charAt(0) ?? '') + (words.length > 1 ? (words[words.length - 1]?.charAt(0) ?? '') : '')).toUpperCase() || '?'
}

// ---------- Facebook page feed (official Page Plugin, no token needed) ----------
const FB_DEFAULT = 'https://www.facebook.com/doletacloban08'
const facebookUrl = computed(() => content.office.map((o) => metaStr(o, 'facebook_url')).find((u) => u !== '') || FB_DEFAULT)
const fbBox = ref<HTMLElement | null>(null)
const fbWidth = ref(0)
const facebookEmbedUrl = computed(
  () =>
    `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(facebookUrl.value)}&tabs=timeline&width=${fbWidth.value}&height=620&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`
)
let fbObserver: ResizeObserver | null = null
const measureFb = () => {
  const w = fbBox.value?.clientWidth ?? 0
  fbWidth.value = w > 0 ? Math.max(180, Math.min(500, Math.floor(w - 16))) : 0
}

// ---------- org chart ----------
const orgRoots = computed<OrgNode[]>(() => {
  const nodes = new Map<number, OrgNode>()
  for (const s of content.staff) {
    nodes.set(s.id, { id: s.id, title: s.title, subtitle: s.subtitle, image_url: s.image_url, meta: s.meta, children: [] })
  }
  const roots: OrgNode[] = []
  for (const s of content.staff) {
    const node = nodes.get(s.id)
    if (!node) continue
    const pid = Number(s.meta?.parent_id ?? 0)
    const parent = pid && pid !== s.id ? nodes.get(pid) : undefined
    if (parent) parent.children.push(node)
    else roots.push(node)
  }
  return roots
})

// ---------- detail modal ----------
const detail = ref<{ kind: Kind; item: LandingItem } | null>(null)
const openDetail = (kind: Kind, item: LandingItem) => {
  detail.value = { kind, item }
}
const closeDetail = () => {
  detail.value = null
}
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') closeDetail()
}

watch(detail, (v) => {
  try {
    document.body.style.overflow = v ? 'hidden' : ''
  } catch {
    /* ignore */
  }
})

const csmStat = reactive<{ pct: number | null; count: number }>({ pct: null, count: 0 })
async function loadCsmStat() {
  try {
    const { data } = await api.get('/public/csm/summary', { params: { period: 'monthly' } })
    csmStat.pct = data?.totals?.overall_pct ?? null
    csmStat.count = data?.totals?.count ?? 0
  } catch {
    /* survey stats are optional */
  }
}

onMounted(() => {
  loadCsmStat()
  document.documentElement.style.scrollBehavior = 'smooth'
  window.addEventListener('keydown', onKey)
  timer = setInterval(() => {
    if (!paused.value && !detail.value && slides.value.length > 1) nextSlide()
  }, 6500)
  measureFb()
  if (typeof ResizeObserver !== 'undefined' && fbBox.value) {
    fbObserver = new ResizeObserver(() => measureFb())
    fbObserver.observe(fbBox.value)
  }
  load()
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  if (fbObserver) fbObserver.disconnect()
  window.removeEventListener('keydown', onKey)
  document.documentElement.style.scrollBehavior = ''
  document.body.style.overflow = ''
})
</script>