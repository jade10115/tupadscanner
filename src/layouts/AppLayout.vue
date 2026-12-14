<template>
  <div class="min-h-dvh flex flex-col lg:flex-row bg-slate-100 font-sans text-slate-900">
    <!-- Mobile Top Navigation Bar (< lg) -->
    <header class="lg:hidden sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md text-white border-b border-slate-800 px-4 py-3 flex items-center justify-between shadow-md">
      <div class="flex items-center gap-3">
        <button
          type="button"
          @click="mobileOpen = true"
          aria-label="Open navigation menu"
          class="p-2 -ml-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>

        <div class="flex items-center gap-2">
          <img v-if="doleLogo" :src="doleLogo" alt="DOLE Logo" class="w-8 h-8 rounded-full object-contain bg-white p-0.5 shadow" />
          <img v-if="tupadLogo" :src="tupadLogo" alt="TUPAD Logo" class="w-8 h-8 rounded-full object-contain bg-white p-0.5 shadow" />
          <div>
            <span class="block text-[10px] font-bold uppercase tracking-widest text-blue-400 leading-none">DOLE Region VIII</span>
            <span class="text-sm font-extrabold tracking-tight text-white">TUPAD System</span>
          </div>
        </div>
      </div>

      <!-- Mobile User Avatar Pill -->
      <div class="flex items-center gap-2">
        <span class="hidden sm:inline-block text-xs font-semibold text-slate-300 truncate max-w-[120px]">
          {{ auth.user?.name }}
        </span>
        <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-extrabold text-xs flex items-center justify-center border border-blue-400/30">
          {{ userInitials }}
        </div>
      </div>
    </header>

    <!-- Mobile Backdrop Overlay -->
    <Transition
      enter-active-class="transition-opacity duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="mobileOpen"
        @click="mobileOpen = false"
        class="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
      ></div>
    </Transition>

    <!-- Sidebar -->
    <aside
      :class="[
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        isCollapsed ? 'lg:w-20' : 'lg:w-72',
      ]"
      class="fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white border-r border-slate-800/90 flex flex-col transition-all duration-300 ease-in-out lg:sticky lg:top-0 lg:h-dvh shrink-0 shadow-2xl lg:shadow-none"
    >
      <!-- Top Brand Accent Line -->
      <div class="h-1 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-amber-500 shrink-0"></div>

      <!-- Brand Header with DOLE & TUPAD Logos -->
      <div class="p-4 flex items-center justify-between border-b border-slate-800/80 min-h-[74px]">
        <router-link to="/scanner" class="flex items-center gap-2.5 min-w-0 group">
          <div class="flex items-center -space-x-1.5 shrink-0">
            <img
              v-if="doleLogo"
              :src="doleLogo"
              alt="DOLE Logo"
              class="w-9 h-9 rounded-full object-contain bg-white p-0.5 shadow-md ring-2 ring-slate-900 group-hover:scale-105 transition-transform"
            />
            <img
              v-if="tupadLogo"
              v-show="!isCollapsed"
              :src="tupadLogo"
              alt="TUPAD Logo"
              class="w-9 h-9 rounded-full object-contain bg-white p-0.5 shadow-md ring-2 ring-slate-900 group-hover:scale-105 transition-transform"
            />
          </div>
          <div v-show="!isCollapsed" class="min-w-0">
            <span class="block text-[10px] font-bold uppercase tracking-widest text-blue-400">
              DOLE Region VIII
            </span>
            <h1 class="text-sm font-extrabold tracking-tight text-white truncate">
              TUPAD Detector
            </h1>
          </div>
        </router-link>

        <!-- Close Drawer Button (Mobile) -->
        <button
          type="button"
          @click="mobileOpen = false"
          aria-label="Close navigation menu"
          class="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <!-- Collapse / Expand Sidebar Toggle (Desktop) -->
        <button
          type="button"
          @click="isCollapsed = !isCollapsed"
          :title="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
          class="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            :class="{ 'rotate-180': isCollapsed }"
            class="w-4 h-4 transition-transform duration-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M18.75 19.5l-7.5-7.5 7.5-7.5m-6 15L5.25 12l7.5-7.5" />
          </svg>
        </button>
      </div>

      <!-- Navigation Links -->
      <nav class="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        <div v-show="!isCollapsed" class="px-3 pb-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          Operations
        </div>

        <router-link
          to="/scanner"
          exact-active-class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 font-bold"
          :title="isCollapsed ? 'Scanner & Analytics' : ''"
          class="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-blue-300 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 3.75H6A2.25 2.25 0 003.75 6v1.5M16.5 3.75H18A2.25 2.25 0 0120.25 6v1.5m0 9V18A2.25 2.25 0 0118 20.25h-1.5m-9 0H6A2.25 2.25 0 013.75 18v-1.5M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span v-show="!isCollapsed" class="truncate">Scanner &amp; Analytics</span>
        </router-link>

        <router-link
          to="/calendar"
          active-class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 font-bold"
          :title="isCollapsed ? 'Calendar of Activities' : ''"
          class="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-rose-300 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
          </svg>
          <span v-show="!isCollapsed" class="truncate">Calendar of Activities</span>
        </router-link>

        <router-link
          to="/csm-results"
          active-class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 font-bold"
          :title="isCollapsed ? 'Client Satisfaction (CSM)' : ''"
          class="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-emerald-300 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
          </svg>
          <span v-show="!isCollapsed" class="truncate">Client Satisfaction (CSM)</span>
        </router-link>

        <!-- Admin Management Section -->
        <template v-if="auth.isAdmin">
          <div class="pt-4 pb-1">
            <div v-show="!isCollapsed" class="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Admin Management
            </div>
            <div v-show="isCollapsed" class="border-t border-slate-800 mx-2"></div>
          </div>

          <router-link
            to="/admin/landing"
            active-class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 font-bold"
            :title="isCollapsed ? 'Landing Page Editor' : ''"
            class="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-pink-300 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18zm0 0c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3 7.5 7.03 7.5 12s2.015 9 4.5 9zM3.6 9h16.8M3.6 15h16.8" />
            </svg>
            <span v-show="!isCollapsed" class="truncate">Landing Page Editor</span>
          </router-link>

          <router-link
            to="/officials"
            active-class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 font-bold"
            :title="isCollapsed ? 'Barangay Officials' : ''"
            class="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-amber-300 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z" />
            </svg>
            <span v-show="!isCollapsed" class="truncate">Barangay Officials</span>
          </router-link>

          <router-link
            to="/beneficiaries"
            active-class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 font-bold"
            :title="isCollapsed ? 'TUPAD Beneficiaries' : ''"
            class="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-emerald-300 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
              <path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
            </svg>
            <span v-show="!isCollapsed" class="truncate">TUPAD Beneficiaries</span>
          </router-link>

          <router-link
            to="/inventory"
            active-class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 font-bold"
            :title="isCollapsed ? 'TUPAD PPE Inventory' : ''"
            class="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-cyan-300 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
            </svg>
            <span v-show="!isCollapsed" class="truncate">TUPAD PPE Inventory</span>
          </router-link>
<!-- Under Operations -->
<router-link
  to="/projects"
  active-class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 font-bold"
  :title="isCollapsed ? 'Projects & LOB Encoding' : ''"
  class="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
>
  <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-amber-300 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
    <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
  </svg>
  <span v-show="!isCollapsed" class="truncate">Projects &amp; LOB</span>
</router-link>

<!-- Under Public View -->
<router-link
  to="/encode-project"
  target="_blank"
  :title="isCollapsed ? 'Field Office Encoder' : ''"
  class="group flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all"
>
  <div class="flex items-center gap-3 min-w-0">
    <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-slate-400 group-hover:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
      <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
    </svg>
    <span v-show="!isCollapsed" class="truncate">FO Secret-Key Encoder</span>
  </div>
</router-link>
          <router-link
            to="/users"
            active-class="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 font-bold"
            :title="isCollapsed ? 'User Accounts' : ''"
            class="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-indigo-300 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
            <span v-show="!isCollapsed" class="truncate">User Accounts</span>
          </router-link>
        </template>

        <!-- Public Portal Shortcut -->
        <div class="pt-4 pb-1">
          <div v-show="!isCollapsed" class="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            Public View
          </div>
          <div v-show="isCollapsed" class="border-t border-slate-800 mx-2"></div>
        </div>

        <router-link
          to="/home"
          target="_blank"
          :title="isCollapsed ? 'Public Landing Page' : ''"
          class="group flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all"
        >
          <div class="flex items-center gap-3 min-w-0">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-slate-400 group-hover:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
            </svg>
            <span v-show="!isCollapsed" class="truncate">Public Landing Page</span>
          </div>
        </router-link>

        <router-link
          to="/csm"
          target="_blank"
          :title="isCollapsed ? 'CSM Survey Form (walk-in)' : ''"
          class="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-slate-400 group-hover:text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
          </svg>
          <span v-show="!isCollapsed" class="truncate">CSM Survey Form</span>
        </router-link>

        <router-link
          to="/csm-public"
          target="_blank"
          :title="isCollapsed ? 'Public Feedback Results' : ''"
          class="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-slate-400 group-hover:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
          </svg>
          <span v-show="!isCollapsed" class="truncate">Public Feedback Results</span>
        </router-link>

        <router-link
          to="/ppe-public"
          target="_blank"
          :title="isCollapsed ? 'Public PPE Stock Monitor' : ''"
          class="group flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/80 transition-all"
        >
          <div class="flex items-center gap-3 min-w-0">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0 text-slate-400 group-hover:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span v-show="!isCollapsed" class="truncate">Public PPE Monitor</span>
          </div>
          <svg v-show="!isCollapsed" xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 text-slate-500 group-hover:text-white shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
          </svg>
        </router-link>
      </nav>

      <!-- User Account & Logout Footer -->
      <div class="p-3.5 border-t border-slate-800/90 bg-slate-950/60">
        <div
          :class="isCollapsed ? 'justify-center' : 'justify-between'"
          class="flex items-center gap-3 p-2 rounded-xl bg-slate-900/90 border border-slate-800"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow">
              {{ userInitials }}
            </div>
            <div v-show="!isCollapsed" class="min-w-0">
              <p class="text-xs font-bold text-white truncate">{{ auth.user?.name || 'Operator' }}</p>
              <span
                :class="auth.isAdmin ? 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30' : 'text-slate-300 bg-slate-700/60 border-slate-600'"
                class="inline-block mt-0.5 text-[10px] font-extrabold px-2 py-0.5 rounded border uppercase tracking-wider"
              >
                {{ auth.user?.role || 'User' }}
              </span>
            </div>
          </div>

          <button
            v-show="!isCollapsed"
            type="button"
            @click="handleLogout"
            title="Sign out"
            class="p-2 rounded-lg text-rose-400 hover:text-white hover:bg-rose-600 transition cursor-pointer shrink-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
          </button>
        </div>

        <button
          v-show="isCollapsed"
          type="button"
          @click="handleLogout"
          title="Sign out"
          class="mt-2 w-full flex items-center justify-center p-2 rounded-xl text-rose-400 hover:text-white hover:bg-rose-600 transition cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
          </svg>
        </button>
      </div>
    </aside>

    <!-- Main Content Viewport -->
    <main class="flex-1 min-w-0 overflow-x-hidden">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Swal from 'sweetalert2'
import { useAuthStore } from '../stores/auth'
import { doleLogo, tupadLogo } from '../utils/logos'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const mobileOpen = ref(false)
const isCollapsed = ref(false)

const userInitials = computed(() => {
  const name = auth.user?.name || ''
  if (!name) return 'OP'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
})

watch(
  () => route.path,
  () => {
    mobileOpen.value = false
  }
)

const handleLogout = async () => {
  const result = await Swal.fire({
    title: 'Sign Out?',
    text: 'You will be returned to the login screen.',
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#475569',
    confirmButtonText: 'Yes, Logout',
  })

  if (!result.isConfirmed) return

  await auth.logout()
  router.push('/login')
}
</script>