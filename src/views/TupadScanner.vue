<template>
  <AppLayout>
    <div class="p-4 sm:p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto">
      <!-- Official Government Portal Header -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="h-1.5 w-full bg-gradient-to-r from-blue-900 via-blue-700 to-amber-500"></div>
        <div class="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div class="flex items-start sm:items-center gap-3.5">
            <div v-if="doleLogo || tupadLogo" class="flex items-center -space-x-2 shrink-0">
              <img v-if="doleLogo" :src="doleLogo" alt="DOLE Logo" class="w-12 h-12 rounded-full object-contain bg-white p-0.5 shadow border border-slate-200" />
              <img v-if="tupadLogo" :src="tupadLogo" alt="TUPAD Logo" class="w-12 h-12 rounded-full object-contain bg-white p-0.5 shadow border border-slate-200" />
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-[11px] font-bold uppercase tracking-widest text-blue-800">
                  DOLE Regional Office No. VIII &bull; TSSD
                </span>
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  1-Year Rule &amp; Official Cross-Check Active
                </span>
              </div>
              <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                TUPAD Verification &amp; Scanner System
              </h1>
              <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
                Automated List of Beneficiaries (LOB) screening for duplicate availments, age compliance, and Barangay Official eligibility
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2.5 self-start lg:self-center">
            <button
              v-if="hasScanResults"
              type="button"
              @click="resetIntegratedScan"
              class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
              Clear Results
            </button>
          </div>
        </div>
      </div>

      <!-- 5 Integrated KPI Stat Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div class="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-900 text-white p-5 rounded-2xl shadow-md border border-blue-800/60">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-widest text-blue-200">Total Processed</p>
              <p class="text-3xl font-black mt-2 tracking-tight">{{ formatNumber(scanStats.totalProcessed) }}</p>
            </div>
            <div class="p-2.5 bg-white/10 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-blue-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
            </div>
          </div>
          <p class="text-[11px] text-blue-200/80 mt-3 pt-2.5 border-t border-white/10">LOB beneficiary rows scanned</p>
        </div>

        <div class="bg-gradient-to-br from-pink-800 via-pink-700 to-rose-800 text-white p-5 rounded-2xl shadow-md border border-pink-700/60">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-widest text-pink-100">Female Availments</p>
              <p class="text-3xl font-black mt-2 tracking-tight">{{ formatNumber(scanStats.femaleCount) }}</p>
            </div>
            <div class="p-2.5 bg-white/10 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-pink-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
          </div>
          <p class="text-[11px] text-pink-100/80 mt-3 pt-2.5 border-t border-white/10">
            {{ femalePercentage }}% of processed batch
          </p>
        </div>

        <div class="bg-gradient-to-br from-amber-700 via-amber-600 to-orange-700 text-white p-5 rounded-2xl shadow-md border border-amber-600/60">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-widest text-amber-100">Senior Citizens (&ge;60)</p>
              <p class="text-3xl font-black mt-2 tracking-tight">{{ formatNumber(scanStats.seniorCount) }}</p>
            </div>
            <div class="p-2.5 bg-white/10 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-amber-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>
          </div>
          <p class="text-[11px] text-amber-100/80 mt-3 pt-2.5 border-t border-white/10">Flagged for age verification</p>
        </div>

        <div class="bg-gradient-to-br from-red-900 via-red-800 to-rose-900 text-white p-5 rounded-2xl shadow-md border border-red-800/60">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-widest text-red-100">Barangay Officials</p>
              <p class="text-3xl font-black mt-2 tracking-tight">{{ formatNumber(scanStats.officialCount) }}</p>
            </div>
            <div class="p-2.5 bg-white/10 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-red-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
            </div>
          </div>
          <p class="text-[11px] text-red-100/80 mt-3 pt-2.5 border-t border-white/10">Ineligible elected/appointed hits</p>
        </div>

        <div class="bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-800 text-white p-5 rounded-2xl shadow-md border border-emerald-700/60 sm:col-span-2 lg:col-span-1">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-widest text-emerald-100">Valid Staged Records</p>
              <p class="text-3xl font-black mt-2 tracking-tight">{{ formatNumber(validRows.length) }}</p>
            </div>
            <div class="p-2.5 bg-white/10 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-emerald-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p class="text-[11px] text-emerald-100/80 mt-3 pt-2.5 border-t border-white/10">Cleared for database import</p>
        </div>
      </div>

      <!-- Breakdown by Division -->
      <div v-if="divisionRows.length > 0" class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <h2 class="text-base font-extrabold text-slate-900">Breakdown by Division</h2>
            <p class="text-xs text-slate-500">Female availments, senior citizens, minors, officials and duplicates per division (all scans this session)</p>
          </div>
          <span class="text-[11px] font-semibold text-slate-500">{{ scanLog.length }} scan(s)</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead class="bg-slate-100 text-slate-700 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th class="py-2.5 px-4 font-bold">Division</th>
                <th class="py-2.5 px-3 font-bold text-right">Processed</th>
                <th class="py-2.5 px-3 font-bold text-right text-pink-700">Female</th>
                <th class="py-2.5 px-3 font-bold text-right">Male</th>
                <th class="py-2.5 px-3 font-bold text-right text-amber-700">Seniors</th>
                <th class="py-2.5 px-3 font-bold text-right">Minors</th>
                <th class="py-2.5 px-3 font-bold text-right text-red-700">Officials</th>
                <th class="py-2.5 px-3 font-bold text-right text-red-700">1-Yr Duplicates</th>
                <th class="py-2.5 px-3 font-bold text-right text-emerald-700">Valid</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="r in divisionRows" :key="r.division" class="hover:bg-slate-50">
                <td class="py-2.5 px-4 font-extrabold text-slate-900">{{ r.division }}</td>
                <td class="py-2.5 px-3 text-right font-mono font-bold">{{ formatNumber(r.total) }}</td>
                <td class="py-2.5 px-3 text-right font-mono font-bold text-pink-700">{{ formatNumber(r.female) }}</td>
                <td class="py-2.5 px-3 text-right font-mono">{{ formatNumber(r.male) }}</td>
                <td class="py-2.5 px-3 text-right font-mono font-bold text-amber-700">{{ formatNumber(r.senior) }}</td>
                <td class="py-2.5 px-3 text-right font-mono">{{ formatNumber(r.minor) }}</td>
                <td class="py-2.5 px-3 text-right font-mono font-bold text-red-700">{{ formatNumber(r.official) }}</td>
                <td class="py-2.5 px-3 text-right font-mono font-bold text-red-700">{{ formatNumber(r.duplicate) }}</td>
                <td class="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">{{ formatNumber(r.valid) }}</td>
              </tr>
            </tbody>
            <tfoot class="bg-slate-50 border-t-2 border-slate-300 font-extrabold text-slate-900">
              <tr>
                <td class="py-2.5 px-4">TOTAL</td>
                <td class="py-2.5 px-3 text-right font-mono">{{ formatNumber(divisionTotals.total) }}</td>
                <td class="py-2.5 px-3 text-right font-mono text-pink-700">{{ formatNumber(divisionTotals.female) }}</td>
                <td class="py-2.5 px-3 text-right font-mono">{{ formatNumber(divisionTotals.male) }}</td>
                <td class="py-2.5 px-3 text-right font-mono text-amber-700">{{ formatNumber(divisionTotals.senior) }}</td>
                <td class="py-2.5 px-3 text-right font-mono">{{ formatNumber(divisionTotals.minor) }}</td>
                <td class="py-2.5 px-3 text-right font-mono text-red-700">{{ formatNumber(divisionTotals.official) }}</td>
                <td class="py-2.5 px-3 text-right font-mono text-red-700">{{ formatNumber(divisionTotals.duplicate) }}</td>
                <td class="py-2.5 px-3 text-right font-mono text-emerald-700">{{ formatNumber(divisionTotals.valid) }}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <!-- Integrated LOB Scanner Controls Card -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-lg bg-blue-900 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
              1
            </span>
            <div>
              <h2 class="text-base font-extrabold text-slate-900">Integrated LOB Duplicate &amp; Eligibility Scanner</h2>
              <p class="text-xs text-slate-500">Checks 1-year TUPAD availment history, active Barangay Officials, and age brackets</p>
            </div>
          </div>
          <span class="text-[11px] font-semibold text-slate-500 bg-white px-2.5 py-1 rounded-lg border border-slate-200 self-start sm:self-auto">
            Accepts .XLSX / .XLS (Row 19+ Data)
          </span>
        </div>

        <div class="p-5 sm:p-6 space-y-5">
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 gap-4 items-end">
            <!-- Division -->
            <div class="xl:col-span-2">
              <label for="scan-division" class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Division
              </label>
              <select
                id="scan-division"
                v-model="scanForm.division"
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15 focus:outline-none transition"
              >
                <option value="">Unspecified</option>
                <option v-for="d in DIVISIONS" :key="d" :value="d">{{ d }}</option>
              </select>
            </div>

            <!-- Batch Start Date -->
            <div class="xl:col-span-2">
              <label for="batch-start-date" class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Batch Start Date *
              </label>
              <input
                id="batch-start-date"
                v-model="scanForm.start_date"
                type="date"
                required
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15 focus:outline-none transition"
              />
            </div>

            <!-- Province Filter -->
            <div class="xl:col-span-2">
              <label for="province-filter" class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Province Filter (Optional)
              </label>
              <input
                id="province-filter"
                v-model.trim="scanForm.province"
                list="province-suggestions"
                type="text"
                placeholder="e.g. Leyte, Samar"
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15 focus:outline-none transition"
              />
              <datalist id="province-suggestions">
                <option v-for="prov in parsedProvinces" :key="prov" :value="prov" />
              </datalist>
            </div>

            <!-- Styled File Upload Box -->
            <div class="sm:col-span-2 xl:col-span-3">
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                LOB Excel File *
              </label>
              <div
                @dragover.prevent="isDraggingMain = true"
                @dragleave.prevent="isDraggingMain = false"
                @drop.prevent="handleMainDrop"
                :class="[
                  isDraggingMain ? 'border-blue-600 bg-blue-50/70' : 'border-slate-300 bg-slate-50 hover:bg-slate-100/70',
                  selectedFile ? 'border-emerald-400 bg-emerald-50/40' : ''
                ]"
                class="relative border-2 border-dashed rounded-xl px-3.5 py-2 transition flex items-center justify-between gap-2 cursor-pointer"
                @click="triggerMainFileInput"
              >
                <input
                  ref="mainFileInput"
                  type="file"
                  @change="handleFileUpload"
                  accept=".xlsx,.xls"
                  class="hidden"
                />
                <div class="flex items-center gap-2.5 min-w-0">
                  <div
                    :class="selectedFile ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'"
                    class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                    </svg>
                  </div>
                  <div class="min-w-0">
                    <p class="text-xs font-bold text-slate-800 truncate">
                      {{ selectedFile ? selectedFile.name : 'Choose or drop LOB file' }}
                    </p>
                    <p class="text-[11px] text-slate-500">
                      {{ selectedFile ? formatFileSize(selectedFile.size) : 'Excel (.xlsx, .xls)' }}
                    </p>
                  </div>
                </div>
                <span class="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-lg border border-blue-200 shrink-0">
                  Browse
                </span>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="sm:col-span-2 xl:col-span-3 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                @click="runDuplicateScan"
                :disabled="scanning"
                class="flex-1 inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 active:scale-[0.99] text-white py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition shadow-sm disabled:opacity-50 cursor-pointer"
              >
                <svg v-if="scanning" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
                <span>{{ scanning ? 'Scanning...' : 'Run Scan' }}</span>
              </button>

              <button
                type="button"
                @click="uploadToDatabase"
                :disabled="uploading || validRows.length === 0 || duplicates.length > 0"
                class="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition shadow-sm disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
                </svg>
                <span>{{ uploading ? 'Saving...' : 'Import Valid' }}</span>
              </button>
            </div>
          </div>

          <!-- Status Banners -->
          <div v-if="duplicates.length > 0" class="bg-red-50 border border-red-200 border-l-4 border-l-red-600 text-red-900 p-4 rounded-xl text-xs sm:text-sm flex items-start gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-red-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            <div>
              <p class="font-extrabold">Database Import Blocked</p>
              <p class="mt-0.5 text-red-800">
                <b>{{ formatNumber(duplicates.length) }}</b> ineligible record(s) detected (1-Year TUPAD duplicates or active Barangay Officials). Remove or replace these entries in your LOB file before uploading.
              </p>
            </div>
          </div>

          <div v-if="duplicates.length === 0 && (seniors.length > 0 || minors.length > 0)" class="bg-amber-50 border border-amber-200 border-l-4 border-l-amber-500 text-amber-900 p-4 rounded-xl text-xs sm:text-sm flex items-start gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <div>
              <p class="font-extrabold">Age Compliance Advisory</p>
              <p class="mt-0.5 text-amber-800">
                Found <b>{{ seniors.length }}</b> Senior Citizen(s) (&ge;60) and <b>{{ minors.length }}</b> Minor(s) (&lt;18) in this batch. Please review before importing.
              </p>
            </div>
          </div>

          <div v-if="hasScanResults && duplicates.length === 0 && validRows.length > 0" class="bg-emerald-50 border border-emerald-200 border-l-4 border-l-emerald-600 text-emerald-900 p-4 rounded-xl text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div class="flex items-start gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p class="font-extrabold">Batch Cleared for Import</p>
                <p class="mt-0.5 text-emerald-800">
                  All <b>{{ formatNumber(validRows.length) }}</b> staged beneficiaries passed duplicate and Barangay Official checks.
                </p>
              </div>
            </div>
            <button
              type="button"
              @click="showStagedPreview = !showStagedPreview"
              class="self-start sm:self-center text-xs font-bold px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 transition cursor-pointer shrink-0"
            >
              {{ showStagedPreview ? 'Hide Valid List' : `Preview Valid (${validRows.length})` }}
            </button>
          </div>
        </div>
      </div>

      <!-- Scan Results Section: Ineligible Records & Age Warnings -->
      <div v-if="hasScanResults" class="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div class="bg-white rounded-2xl shadow-sm overflow-hidden border border-red-200 flex flex-col">
          <div class="bg-gradient-to-r from-red-700 to-rose-700 text-white px-5 py-3.5 font-bold text-sm flex items-center justify-between">
            <div class="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-red-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              <span>Blocked / Ineligible Records</span>
            </div>
            <span class="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-extrabold">
              {{ duplicates.length }}
            </span>
          </div>

          <div class="max-h-80 overflow-y-auto">
            <div class="sm:hidden divide-y divide-red-100">
              <div v-for="(d, i) in duplicates" :key="'dm-' + i" class="p-3.5 space-y-1">
                <div class="flex items-center justify-between">
                  <span class="px-2 py-0.5 rounded bg-red-100 text-red-800 font-mono font-bold text-[11px]">
                    Row {{ d.row_number }}
                  </span>
                  <span class="text-[11px] font-bold text-red-600">INELIGIBLE</span>
                </div>
                <p class="font-bold text-sm text-slate-900">
                  {{ d.first_name }} {{ d.middle_name }} {{ d.last_name }} {{ d.suffix }}
                </p>
                <p class="text-xs text-red-700 font-medium">{{ d.reason }}</p>
                <span v-if="d.project_id" class="inline-block px-2 py-0.5 rounded bg-indigo-600 text-white font-mono font-extrabold text-[11px]">
                  Project #{{ d.project_id }}
                </span>
              </div>
              <div v-if="duplicates.length === 0" class="p-6 text-center text-xs text-slate-500">
                No blocked records detected.
              </div>
            </div>

            <table class="hidden sm:table w-full text-left text-xs border-collapse">
              <thead class="bg-slate-100 text-slate-700 uppercase tracking-wider sticky top-0 z-10 border-b border-slate-200">
                <tr>
                  <th class="py-2.5 px-4 font-bold w-20">Row #</th>
                  <th class="py-2.5 px-4 font-bold">Beneficiary Name</th>
                  <th class="py-2.5 px-4 font-bold">Reason / Flag</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="(d, i) in duplicates" :key="i" class="hover:bg-red-50/70 transition">
                  <td class="py-2.5 px-4 font-mono font-bold text-slate-700">{{ d.row_number }}</td>
                  <td class="py-2.5 px-4 font-bold text-slate-900">
                    {{ d.first_name }} {{ d.middle_name }} {{ d.last_name }} {{ d.suffix }}
                  </td>
                  <td class="py-2.5 px-4">
                    <span v-if="d.project_id" class="inline-block mr-1.5 px-2 py-0.5 rounded bg-indigo-600 text-white font-mono font-extrabold text-[11px]" :title="d.project_name">
                      Project #{{ d.project_id }}
                    </span>
                    <span class="inline-block px-2 py-0.5 rounded bg-red-100 text-red-800 font-semibold text-[11px]">
                      {{ d.reason }}
                    </span>
                  </td>
                </tr>
                <tr v-if="duplicates.length === 0">
                  <td colspan="3" class="py-8 text-center text-slate-400">No blocked records detected.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-sm overflow-hidden border border-amber-200 flex flex-col">
          <div class="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-5 py-3.5 font-bold text-sm flex items-center justify-between">
            <div class="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-amber-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
              <span>Age Warnings (Seniors &amp; Minors)</span>
            </div>
            <span class="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-extrabold">
              {{ seniors.length + minors.length }}
            </span>
          </div>

          <div class="max-h-80 overflow-y-auto">
            <div class="sm:hidden divide-y divide-amber-100">
              <div v-for="(s, i) in seniors" :key="'sm-' + i" class="p-3.5 flex items-center justify-between gap-2">
                <div>
                  <span class="text-[11px] font-mono font-bold text-slate-500">Row {{ s.row_number }}</span>
                  <p class="font-bold text-sm text-slate-900">
                    {{ s.first_name }} {{ s.middle_name }} {{ s.last_name }} {{ s.suffix }}
                  </p>
                </div>
                <div class="text-right shrink-0">
                  <span class="block font-mono font-extrabold text-sm text-slate-800">{{ s.age }} yrs</span>
                  <span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">Senior (&ge;60)</span>
                </div>
              </div>
              <div v-for="(m, i) in minors" :key="'mm-' + i" class="p-3.5 flex items-center justify-between gap-2">
                <div>
                  <span class="text-[11px] font-mono font-bold text-slate-500">Row {{ m.row_number }}</span>
                  <p class="font-bold text-sm text-slate-900">
                    {{ m.first_name }} {{ m.middle_name }} {{ m.last_name }} {{ m.suffix }}
                  </p>
                </div>
                <div class="text-right shrink-0">
                  <span class="block font-mono font-extrabold text-sm text-slate-800">{{ m.age }} yrs</span>
                  <span class="px-2 py-0.5 rounded bg-red-100 text-red-700 text-[10px] font-bold">Minor (&lt;18)</span>
                </div>
              </div>
              <div v-if="seniors.length === 0 && minors.length === 0" class="p-6 text-center text-xs text-slate-500">
                No age warnings detected.
              </div>
            </div>

            <table class="hidden sm:table w-full text-left text-xs border-collapse">
              <thead class="bg-slate-100 text-slate-700 uppercase tracking-wider sticky top-0 z-10 border-b border-slate-200">
                <tr>
                  <th class="py-2.5 px-4 font-bold w-20">Row #</th>
                  <th class="py-2.5 px-4 font-bold">Beneficiary Name</th>
                  <th class="py-2.5 px-4 font-bold w-20">Age</th>
                  <th class="py-2.5 px-4 font-bold">Warning Type</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="(s, i) in seniors" :key="'s-' + i" class="hover:bg-amber-50/70 transition">
                  <td class="py-2.5 px-4 font-mono font-bold text-slate-700">{{ s.row_number }}</td>
                  <td class="py-2.5 px-4 font-bold text-slate-900">
                    {{ s.first_name }} {{ s.middle_name }} {{ s.last_name }} {{ s.suffix }}
                  </td>
                  <td class="py-2.5 px-4 font-mono font-bold text-slate-800">{{ s.age }}</td>
                  <td class="py-2.5 px-4">
                    <span class="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold text-[11px]">
                      Senior Citizen (&ge;60)
                    </span>
                  </td>
                </tr>
                <tr v-for="(m, i) in minors" :key="'m-' + i" class="hover:bg-red-50/60 transition">
                  <td class="py-2.5 px-4 font-mono font-bold text-slate-700">{{ m.row_number }}</td>
                  <td class="py-2.5 px-4 font-bold text-slate-900">
                    {{ m.first_name }} {{ m.middle_name }} {{ m.last_name }} {{ m.suffix }}
                  </td>
                  <td class="py-2.5 px-4 font-mono font-bold text-slate-800">{{ m.age }}</td>
                  <td class="py-2.5 px-4">
                    <span class="px-2.5 py-0.5 rounded-md bg-red-100 text-red-700 font-bold text-[11px]">
                      Minor (&lt;18)
                    </span>
                  </td>
                </tr>
                <tr v-if="seniors.length === 0 && minors.length === 0">
                  <td colspan="4" class="py-8 text-center text-slate-400">No age warnings detected.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Optional Expandable Preview of Staged Valid Beneficiaries -->
      <div v-if="hasScanResults && showStagedPreview && validRows.length > 0" class="bg-white rounded-2xl shadow-sm border border-emerald-200 overflow-hidden">
        <div class="bg-emerald-800 text-white px-5 py-3.5 flex items-center justify-between text-sm font-bold">
          <span>Staged Valid Beneficiaries Ready for Import ({{ validRows.length }})</span>
          <button @click="showStagedPreview = false" class="text-emerald-200 hover:text-white text-xs underline cursor-pointer">
            Close Preview
          </button>
        </div>
        <div class="max-h-72 overflow-x-auto overflow-y-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead class="bg-slate-100 text-slate-700 uppercase sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th class="py-2.5 px-4 font-bold">Row #</th>
                <th class="py-2.5 px-4 font-bold">Full Name</th>
                <th class="py-2.5 px-4 font-bold">Sex</th>
                <th class="py-2.5 px-4 font-bold">Age</th>
                <th class="py-2.5 px-4 font-bold">Birthdate</th>
                <th class="py-2.5 px-4 font-bold">Start Date</th>
                <th class="py-2.5 px-4 font-bold">Division</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="(v, idx) in validRows" :key="idx" class="hover:bg-emerald-50/50">
                <td class="py-2 px-4 font-mono font-bold text-slate-600">{{ v.row_number }}</td>
                <td class="py-2 px-4 font-semibold text-slate-900">{{ v.first_name }} {{ v.middle_name }} {{ v.last_name }} {{ v.suffix }}</td>
                <td class="py-2 px-4 font-bold">{{ v.sex }}</td>
                <td class="py-2 px-4 font-mono">{{ v.age }}</td>
                <td class="py-2 px-4 font-mono text-slate-600">{{ v.birthdate || '—' }}</td>
                <td class="py-2 px-4 font-mono text-slate-600">{{ v.start_date }}</td>
                <td class="py-2 px-4 font-bold text-slate-700">{{ v.division || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Standalone Barangay Official Cross-Checker Utility -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="px-5 sm:px-6 py-4 bg-amber-50/70 border-b border-amber-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-lg bg-amber-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
              2
            </span>
            <div>
              <h2 class="text-base font-extrabold text-slate-900">Standalone Barangay Official Cross-Checker</h2>
              <p class="text-xs text-slate-600">Quick standalone verification against active Barangay Officials in a target province without staging records</p>
            </div>
          </div>
        </div>

        <div class="p-5 sm:p-6">
          <form @submit.prevent="runOfficialScan" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            <div class="lg:col-span-4">
              <label for="standalone-province" class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Target Province *
              </label>
              <select
                id="standalone-province"
                v-model="selectedProvince"
                required
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 focus:bg-white focus:border-amber-600 focus:ring-4 focus:ring-amber-600/15 focus:outline-none transition"
              >
                <option value="" disabled>Select Province</option>
                <option v-for="prov in parsedProvinces" :key="prov" :value="prov">{{ prov }}</option>
              </select>
            </div>

            <div class="lg:col-span-5">
              <label class="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                LOB Excel File *
              </label>
              <div
                @dragover.prevent="isDraggingOfficial = true"
                @dragleave.prevent="isDraggingOfficial = false"
                @drop.prevent="handleOfficialDrop"
                :class="[
                  isDraggingOfficial ? 'border-amber-600 bg-amber-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100/70',
                  officialFile ? 'border-amber-500 bg-amber-50/40' : ''
                ]"
                class="border-2 border-dashed rounded-xl px-3.5 py-2 transition flex items-center justify-between gap-2 cursor-pointer"
                @click="triggerOfficialFileInput"
              >
                <input
                  type="file"
                  ref="officialFileInput"
                  @change="handleOfficialFileChange"
                  class="hidden"
                  accept=".xlsx,.xls"
                />
                <div class="flex items-center gap-2.5 min-w-0">
                  <div
                    :class="officialFile ? 'bg-amber-600 text-white' : 'bg-slate-200 text-slate-600'"
                    class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                  </div>
                  <div class="min-w-0">
                    <p class="text-xs font-bold text-slate-800 truncate">
                      {{ officialFile ? officialFile.name : 'Choose or drop Excel file' }}
                    </p>
                    <p class="text-[11px] text-slate-500">
                      {{ officialFile ? formatFileSize(officialFile.size) : 'Excel (.xlsx, .xls)' }}
                    </p>
                  </div>
                </div>
                <span class="text-[11px] font-bold text-amber-800 bg-amber-100/80 px-2 py-1 rounded-lg border border-amber-200 shrink-0">
                  Browse
                </span>
              </div>
            </div>

            <div class="sm:col-span-2 lg:col-span-3">
              <button
                type="submit"
                :disabled="loadingOfficial"
                class="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition shadow-sm disabled:opacity-50 cursor-pointer"
              >
                <svg v-if="loadingOfficial" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z" />
                </svg>
                <span>{{ loadingOfficial ? 'Cross-Checking...' : 'Check Officials' }}</span>
              </button>
            </div>
          </form>

          <!-- Standalone Official Results -->
          <div v-if="officialResults" class="mt-5 rounded-xl border border-amber-200 bg-amber-50/60 overflow-hidden">
            <div class="px-4 py-3 bg-amber-100/80 border-b border-amber-200 flex items-center justify-between">
              <h3 class="text-amber-950 font-extrabold text-xs sm:text-sm">
                Cross-Check Results for {{ selectedProvince }}
              </h3>
              <button
                type="button"
                @click="officialResults = null"
                class="text-xs font-bold text-amber-800 hover:text-amber-950 underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>

            <div class="p-4 space-y-2.5">
              <div
                v-for="oh in officialResults.officials_hard"
                :key="'oh' + oh.id"
                class="p-3 bg-white border border-red-200 border-l-4 border-l-red-600 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 shadow-2xs"
              >
                <div class="space-y-0.5">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2 py-0.5 rounded bg-red-600 text-white font-extrabold text-[10px] uppercase tracking-wider">
                      Hard Match
                    </span>
                    <span class="text-xs font-mono font-bold text-slate-600">Row {{ oh.row_number }}</span>
                    <span class="font-extrabold text-sm text-slate-900">
                      {{ oh.first_name }} {{ oh.middle_name }} {{ oh.last_name }} {{ oh.suffix }}
                    </span>
                  </div>
                  <p class="text-xs text-slate-600">
                    Position: <b class="text-slate-800">{{ oh.position }}</b> &bull; Barangay {{ oh.barangay }}, {{ oh.city_municipality }}
                  </p>
                </div>
              </div>

              <div
                v-for="os in officialResults.officials_soft"
                :key="'os' + os.id"
                class="p-3 bg-white border border-amber-300 border-l-4 border-l-amber-500 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 shadow-2xs"
              >
                <div class="space-y-0.5">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2 py-0.5 rounded bg-amber-500 text-white font-extrabold text-[10px] uppercase tracking-wider">
                      Soft Match (Middle Name Differs)
                    </span>
                    <span class="text-xs font-mono font-bold text-slate-600">Row {{ os.row_number }}</span>
                    <span class="font-extrabold text-sm text-slate-900">
                      {{ os.first_name }} {{ os.last_name }}
                    </span>
                  </div>
                  <p class="text-xs text-slate-600">
                    Position: <b class="text-slate-800">{{ os.position }}</b> &bull; Barangay {{ os.barangay }}, {{ os.city_municipality }}
                  </p>
                </div>
              </div>

              <div
                v-if="!officialResults.officials_hard?.length && !officialResults.officials_soft?.length"
                class="p-4 bg-white rounded-xl border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>No active Barangay Officials from {{ selectedProvince }} were detected in this file.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import Swal from 'sweetalert2'
import AppLayout from '../layouts/AppLayout.vue'
import { api } from '../stores/auth'
import { doleLogo, tupadLogo } from '../utils/logos'

const mainFileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const isDraggingMain = ref(false)
const scanning = ref(false)
const uploading = ref(false)
const hasScanResults = ref(false)
const showStagedPreview = ref(false)

const DIVISIONS = ['NLFO', 'WLFO', 'SLFO', 'SFO', 'ESFO', 'NSFO', 'Region']

const scanForm = reactive({
  start_date: new Date().toISOString().substring(0, 10),
  province: '',
  division: ''
})

interface ScanLogEntry {
  key: string
  division: string
  total: number
  female: number
  senior: number
  minor: number
  official: number
  duplicate: number
  valid: number
}

// One entry per (file + division) scanned this session; re-scanning the same file replaces its entry.
const scanLog = ref<ScanLogEntry[]>([])

const scanStats = reactive({
  totalProcessed: 0,
  femaleCount: 0,
  seniorCount: 0,
  officialCount: 0
})

const duplicates = ref<any[]>([])
const seniors = ref<any[]>([])
const minors = ref<any[]>([])
const validRows = ref<any[]>([])

const rawProvinces = ref<any[]>([])
const selectedProvince = ref('')
const officialFile = ref<File | null>(null)
const officialFileInput = ref<HTMLInputElement | null>(null)
const isDraggingOfficial = ref(false)
const loadingOfficial = ref(false)
const officialResults = ref<any>(null)

const parsedProvinces = computed(() => {
  return rawProvinces.value.map(p => (typeof p === 'object' ? p.province : p))
})

interface DivisionRow {
  division: string
  total: number
  female: number
  male: number
  senior: number
  minor: number
  official: number
  duplicate: number
  valid: number
}

const divisionRows = computed<DivisionRow[]>(() => {
  const map = new Map<string, DivisionRow>()
  for (const e of scanLog.value) {
    let row = map.get(e.division)
    if (!row) {
      row = { division: e.division, total: 0, female: 0, male: 0, senior: 0, minor: 0, official: 0, duplicate: 0, valid: 0 }
      map.set(e.division, row)
    }
    row.total += e.total
    row.female += e.female
    row.male += e.total - e.female
    row.senior += e.senior
    row.minor += e.minor
    row.official += e.official
    row.duplicate += e.duplicate
    row.valid += e.valid
  }
  const order = [...DIVISIONS, 'Unspecified']
  return [...map.values()].sort((a, b) => order.indexOf(a.division) - order.indexOf(b.division))
})

const divisionTotals = computed(() => {
  const t = { total: 0, female: 0, male: 0, senior: 0, minor: 0, official: 0, duplicate: 0, valid: 0 }
  for (const r of divisionRows.value) {
    t.total += r.total
    t.female += r.female
    t.male += r.male
    t.senior += r.senior
    t.minor += r.minor
    t.official += r.official
    t.duplicate += r.duplicate
    t.valid += r.valid
  }
  return t
})

const femalePercentage = computed(() => {
  if (!scanStats.totalProcessed) return '0'
  return Math.round((scanStats.femaleCount / scanStats.totalProcessed) * 100)
})

const formatNumber = (val: number | string) => {
  return Number(val || 0).toLocaleString('en-US')
}

const formatFileSize = (bytes: number) => {
  if (!bytes) return '0 KB'
  const kb = bytes / 1024
  return kb >= 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${Math.round(kb)} KB`
}

const triggerMainFileInput = () => {
  mainFileInput.value?.click()
}

const handleFileUpload = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    selectedFile.value = target.files[0]
  }
}

const handleMainDrop = (e: DragEvent) => {
  isDraggingMain.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file) {
    selectedFile.value = file
  }
}

const triggerOfficialFileInput = () => {
  officialFileInput.value?.click()
}

const handleOfficialFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  officialFile.value = target.files?.[0] || null
}

const handleOfficialDrop = (e: DragEvent) => {
  isDraggingOfficial.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file) {
    officialFile.value = file
  }
}

const resetIntegratedScan = () => {
  hasScanResults.value = false
  showStagedPreview.value = false
  duplicates.value = []
  seniors.value = []
  minors.value = []
  validRows.value = []
  scanStats.totalProcessed = 0
  scanStats.femaleCount = 0
  scanStats.seniorCount = 0
  scanStats.officialCount = 0
  scanLog.value = []
}

const fetchProvinces = async () => {
  try {
    const res = await api.get('/barangay-officials/provinces')
    rawProvinces.value = res.data
  } catch (e) {
    console.error('Failed to load provinces:', e)
  }
}

const runDuplicateScan = async () => {
  if (!selectedFile.value) {
    Swal.fire({
      title: 'Missing LOB File',
      text: 'Please attach an Excel (.xlsx or .xls) file first.',
      icon: 'warning',
      confirmButtonColor: '#d97706'
    })
    return
  }

  const formData = new FormData()
  formData.append('lob_file', selectedFile.value)
  formData.append('start_date', scanForm.start_date)
  if (scanForm.province) {
    formData.append('province', scanForm.province)
  }
  if (scanForm.division) {
    formData.append('division', scanForm.division)
  }

  scanning.value = true
  hasScanResults.value = false
  showStagedPreview.value = false
  Swal.fire({ title: 'Scanning LOB File...', allowOutsideClick: false, didOpen: () => Swal.showLoading() })

  try {
    const res = await api.post('/scan-tupad-duplicates', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    scanStats.totalProcessed = res.data.total_processed || 0
    scanStats.femaleCount = res.data.female_count || 0
    scanStats.seniorCount = res.data.senior_count || 0
    scanStats.officialCount = res.data.official_count || 0

    duplicates.value = res.data.duplicates || []
    seniors.value = res.data.seniors || []
    minors.value = res.data.minors || []
    validRows.value = res.data.valid_rows || []

    hasScanResults.value = true

    // Record this scan in the per-division breakdown (same file + division replaces its earlier entry)
    const divisionLabel = scanForm.division || 'Unspecified'
    const logKey = `${selectedFile.value?.name}|${selectedFile.value?.size}|${divisionLabel}`
    const entry: ScanLogEntry = {
      key: logKey,
      division: divisionLabel,
      total: scanStats.totalProcessed,
      female: scanStats.femaleCount,
      senior: scanStats.seniorCount,
      minor: minors.value.length,
      official: scanStats.officialCount,
      duplicate: duplicates.value.length - scanStats.officialCount,
      valid: validRows.value.length
    }
    scanLog.value = [...scanLog.value.filter((x) => x.key !== logKey), entry]

    const dupesCount = duplicates.value.length
    Swal.fire({
      title: 'Scan Complete!',
      html: `<p>Processed <b>${scanStats.totalProcessed}</b> rows.</p><p class="mt-2 font-bold ${dupesCount > 0 ? 'text-red-600' : 'text-emerald-600'}">${dupesCount} ineligible records blocked.</p>`,
      icon: dupesCount > 0 ? 'warning' : 'success',
      confirmButtonColor: '#1e3a8a'
    })
  } catch (err: any) {
    Swal.fire({
      title: 'Scan Failed',
      text: err.response?.data?.message || 'Failed to scan file.',
      icon: 'error',
      confirmButtonColor: '#1e3a8a'
    })
    console.error(err)
  } finally {
    scanning.value = false
  }
}

const uploadToDatabase = async () => {
  if (duplicates.value.length > 0) {
    Swal.fire({
      title: 'Upload Blocked',
      text: 'Remove ineligible beneficiaries (duplicates / barangay officials) before importing.',
      icon: 'error',
      confirmButtonColor: '#dc2626'
    })
    return
  }

  if (seniors.value.length > 0 || minors.value.length > 0) {
    const result = await Swal.fire({
      title: 'Age Warnings Detected',
      text: `File contains ${seniors.value.length} Senior Citizen(s) and ${minors.value.length} Minor(s). Proceed with database import?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#059669',
      confirmButtonText: 'Yes, Upload Valid Records'
    })
    if (!result.isConfirmed) return
  }

  uploading.value = true
  Swal.fire({ title: 'Uploading Beneficiaries...', allowOutsideClick: false, didOpen: () => Swal.showLoading() })

  try {
    await api.post('/upload-tupad-beneficiaries', {
      beneficiaries: validRows.value
    })

    Swal.fire({
      title: 'Import Successful!',
      text: `Successfully saved ${validRows.value.length} beneficiaries to database!`,
      icon: 'success',
      confirmButtonColor: '#059669'
    })
    validRows.value = []
    hasScanResults.value = false
    showStagedPreview.value = false
  } catch (err: any) {
    Swal.fire({
      title: 'Import Failed',
      text: err.response?.data?.message || 'Failed to import records.',
      icon: 'error',
      confirmButtonColor: '#dc2626'
    })
    console.error(err)
  } finally {
    uploading.value = false
  }
}

const runOfficialScan = async () => {
  if (!officialFile.value || !selectedProvince.value) {
    Swal.fire({
      title: 'Missing Details',
      text: 'Select a target province and attach an Excel file.',
      icon: 'warning',
      confirmButtonColor: '#d97706'
    })
    return
  }

  loadingOfficial.value = true
  Swal.fire({ title: 'Checking Barangay Officials...', allowOutsideClick: false, didOpen: () => Swal.showLoading() })

  const formData = new FormData()
  formData.append('lob_file', officialFile.value)
  formData.append('province', selectedProvince.value)

  try {
    const res = await api.post('/scanner/scan-officials', formData)
    officialResults.value = res.data.results
    const totalHits = (officialResults.value.officials_hard?.length || 0) + (officialResults.value.officials_soft?.length || 0)

    Swal.fire({
      title: 'Scan Complete!',
      html: `<p>Processed <b>${res.data.total_processed}</b> rows.</p><p class="mt-2 font-bold text-amber-600">${totalHits} matches found.</p>`,
      icon: totalHits > 0 ? 'warning' : 'success',
      confirmButtonColor: '#1e3a8a'
    })
  } catch (e: any) {
    Swal.fire({
      title: 'Scan Failed',
      text: e.response?.data?.message || 'An error occurred during scanning.',
      icon: 'error',
      confirmButtonColor: '#dc2626'
    })
  } finally {
    loadingOfficial.value = false
  }
}

onMounted(() => {
  fetchProvinces()
})
</script>