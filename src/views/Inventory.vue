<template>
  <AppLayout>
    <div class="p-4 sm:p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto">
      <!-- Header & Action Bar -->
      <div class="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold uppercase tracking-wider text-blue-600">DOLE Region VIII &bull; TSSD Logistics</span>
            <router-link
              to="/ppe-public"
              target="_blank"
              class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 transition"
            >
              Public View Link ↗
            </router-link>
          </div>
          <h1 class="text-2xl font-extrabold text-slate-900 mt-1">{{ selectedYear }} TUPAD PPE Inventory</h1>
          <p class="text-xs text-slate-500 mt-0.5">Manage Shirts, Caps, and IDs stock-in, releases, and monthly PDF reports</p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Year Selector -->
          <select
            v-model="selectedYear"
            @change="fetchInventory"
            class="border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option :value="2025">2025</option>
            <option :value="2026">2026</option>
            <option :value="2027">2027</option>
          </select>

          <!-- Month Selector for PDF Report -->
          <select
            v-model="reportMonth"
            class="border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option v-for="(m, idx) in months" :key="idx" :value="idx + 1">
              {{ m }}
            </option>
          </select>

          <!-- Edit Signatories Button -->
          <button
            @click="openSignatoryModal"
            class="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold px-3.5 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
            </svg>
            Signatories
          </button>

          <!-- Generate Monthly PDF Report Button -->
          <button
            @click="generateMonthlyPdf"
            class="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Monthly PDF
          </button>

          <!-- Add Delivered PPE Button -->
          <button
            @click="showDeliveryModal = true"
            class="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
          >
            + Add Stock
          </button>

          <!-- Release PPE Button -->
          <button
            @click="showReleaseModal = true"
            class="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
          >
            - Release PPE
          </button>
        </div>
      </div>

      <!-- 3 KPI BOX-CARDS: OVERALL SHIRTS, CAPS, AND IDs (AUTO-DEDUCTED ON RELEASE) -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
        <!-- Card 1: Overall Shirts -->
        <div class="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white rounded-2xl p-6 shadow-lg">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-blue-200">Overall Shirts Balance</p>
              <p class="text-4xl font-black mt-2 tracking-tight">{{ formatNumber(summary.overall_shirts) }}</p>
            </div>
            <div class="p-3 bg-white/15 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-7 h-7 text-blue-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6.5 3.5L2 7l3 3 2.5-1.5V20h9V8.5L19 10l3-3-4.5-3.5a3.5 3.5 0 01-11 0z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 pt-3 border-t border-white/15 flex justify-between text-xs text-blue-100">
            <span>Long Sleeves: <b>{{ formatNumber(longSleevesBucket?.shirts || 0) }}</b></span>
            <span>Dri-Fit: <b>{{ formatNumber(driFitBucket?.shirts || 0) }}</b></span>
          </div>
        </div>

        <!-- Card 2: Overall Caps -->
        <div class="bg-gradient-to-br from-amber-600 via-amber-700 to-orange-800 text-white rounded-2xl p-6 shadow-lg">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-amber-100">Overall Caps / Hats Balance</p>
              <p class="text-4xl font-black mt-2 tracking-tight">{{ formatNumber(summary.overall_caps) }}</p>
            </div>
            <div class="p-3 bg-white/15 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-7 h-7 text-amber-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a9 9 0 0118 0v1H3v-1zm18 1h2a1 1 0 010 2H3a1 1 0 010-2h18z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 pt-3 border-t border-white/15 flex justify-between text-xs text-amber-100">
            <span>Old Cap: <b>{{ formatNumber(longSleevesBucket?.caps || 0) }}</b></span>
            <span>TUPAD Cap: <b>{{ formatNumber(driFitBucket?.caps || 0) }}</b></span>
          </div>
        </div>

        <!-- Card 3: Overall IDs -->
        <div class="bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-800 text-white rounded-2xl p-6 shadow-lg">
          <div class="flex items-start justify-between">
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-emerald-100">Overall TUPAD IDs Balance</p>
              <p class="text-4xl font-black mt-2 tracking-tight">{{ formatNumber(summary.overall_ids) }}</p>
            </div>
            <div class="p-3 bg-white/15 rounded-xl">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-7 h-7 text-emerald-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 pt-3 border-t border-white/15 flex justify-between text-xs text-emerald-100">
            <span>New ID Stock: <b>{{ formatNumber(driFitBucket?.ids || 0) }}</b></span>
            <span>Auto-deducted on release</span>
          </div>
        </div>
      </div>

      <!-- MONTHLY DIVISION SUMMARY MATRIX -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 class="text-base font-extrabold text-slate-800">{{ selectedYear }} Monthly PPE Release Matrix by Division</h2>
            <p class="text-xs text-slate-500">Monthly distribution across Field Offices and Regional Office</p>
          </div>
          <span class="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-800 font-bold border border-blue-200 text-xs self-start sm:self-auto">
            Total Released ({{ selectedYear }}): {{ formatNumber(totalReleasedYear) }}
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-xs text-right border-collapse">
            <thead>
              <tr class="bg-slate-800 text-white">
                <th class="py-3 px-4 text-left font-bold sticky left-0 bg-slate-800 z-10">Division</th>
                <th v-for="m in months" :key="m" class="py-3 px-3 font-bold">{{ m.slice(0, 3) }}</th>
                <th class="py-3 px-4 font-extrabold bg-slate-900">Row Total</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              <tr v-for="div in divisions" :key="div" class="hover:bg-slate-50 transition">
                <td class="py-2.5 px-4 text-left sticky left-0 bg-white z-10 border-r border-slate-100">
                  <span :class="divisionBadgeClass(div)" class="inline-block px-2.5 py-0.5 rounded-md font-extrabold text-[11px]">
                    {{ div }}
                  </span>
                </td>
                <td v-for="mIdx in 12" :key="mIdx" class="py-2.5 px-3 font-mono text-slate-700">
                  <span v-if="(matrix[div]?.[mIdx] || 0) > 0" class="font-semibold text-slate-900">
                    {{ formatNumber(matrix[div]?.[mIdx] ?? 0) }}
                  </span>
                  <span v-else class="text-slate-300">-</span>
                </td>
                <td class="py-2.5 px-4 font-mono font-extrabold text-slate-900 bg-slate-50">
                  {{ formatNumber(getDivisionRowTotal(div)) }}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="bg-slate-100 font-extrabold text-slate-900 border-t-2 border-slate-300">
                <td class="py-3 px-4 text-left sticky left-0 bg-slate-100 z-10">TOTAL</td>
                <td v-for="mIdx in 12" :key="mIdx" class="py-3 px-3 font-mono">
                  {{ formatNumber(getMonthColTotal(mIdx)) }}
                </td>
                <td class="py-3 px-4 font-mono text-blue-700 bg-blue-50">
                  {{ formatNumber(totalReleasedYear) }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <!-- CURRENT PDF SIGNATORIES PREVIEW BAR -->
      <div class="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
          <div>
            <span class="text-slate-400 font-bold uppercase text-[10px]">Prepared By</span>
            <p class="font-extrabold text-slate-800">{{ signatories.prepared_by_name || '(Blank Line)' }}</p>
            <p class="text-slate-500">{{ signatories.prepared_by_designation }}</p>
          </div>
          <div>
            <span class="text-slate-400 font-bold uppercase text-[10px]">Reviewed By</span>
            <p class="font-extrabold text-slate-800">{{ signatories.reviewed_by_name }}</p>
            <p class="text-slate-500">{{ signatories.reviewed_by_designation }}</p>
          </div>
          <div>
            <span class="text-slate-400 font-bold uppercase text-[10px]">Noted By</span>
            <p class="font-extrabold text-slate-800">{{ signatories.noted_by_name }}</p>
            <p class="text-slate-500">{{ signatories.noted_by_designation }}</p>
          </div>
        </div>
        <button
          @click="openSignatoryModal"
          class="self-start md:self-center px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold transition cursor-pointer shrink-0"
        >
          Edit Signatories &amp; Designations
        </button>
      </div>

      <!-- TABS: PPE RELEASE LOG vs DELIVERED PPE LOG -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div class="flex items-center gap-2">
            <button
              @click="activeTab = 'releases'"
              :class="activeTab === 'releases' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              class="px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
            >
              PPE Release Log ({{ filteredReleases.length }})
            </button>
            <button
              @click="activeTab = 'deliveries'"
              :class="activeTab === 'deliveries' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              class="px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Delivered PPE Log ({{ deliveries.length }})
            </button>
          </div>

          <!-- Search & Filter Controls -->
          <div v-if="activeTab === 'releases'" class="flex flex-wrap items-center gap-2">
            <select
              v-model="filterMonth"
              class="border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50"
            >
              <option value="all">All Months</option>
              <option v-for="(m, idx) in months" :key="idx" :value="idx + 1">{{ m }}</option>
            </select>
            <select
              v-model="filterDivision"
              class="border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50"
            >
              <option value="all">All Divisions</option>
              <option v-for="div in divisions" :key="div" :value="div">{{ div }}</option>
            </select>
            <input
              v-model.trim="searchQuery"
              type="text"
              placeholder="Search LGU, ADL, or Type..."
              class="border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-700 w-56 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <!-- PPE Release Table -->
        <div v-if="activeTab === 'releases'" class="overflow-x-auto max-h-[520px]">
          <table class="w-full text-left text-xs border-collapse">
            <thead class="bg-emerald-900 text-white sticky top-0 z-10">
              <tr>
                <th class="py-3 px-4 font-bold">Date Released</th>
                <th class="py-3 px-4 font-bold">Division</th>
                <th class="py-3 px-4 font-bold">ADL No.</th>
                <th class="py-3 px-4 font-bold">LGU / Division</th>
                <th class="py-3 px-4 font-bold">Batch / Type</th>
                <th class="py-3 px-4 text-right font-bold">Shirts</th>
                <th class="py-3 px-4 text-right font-bold">Caps</th>
                <th class="py-3 px-4 text-right font-bold">IDs</th>
                <th class="py-3 px-4 text-right font-bold">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              <tr v-for="rel in filteredReleases" :key="rel.id" class="hover:bg-slate-50">
                <td class="py-3 px-4 text-slate-700 whitespace-nowrap">{{ formatDate(rel.date_released) }}</td>
                <td class="py-3 px-4">
                  <span :class="divisionBadgeClass(rel.division)" class="px-2.5 py-0.5 rounded font-bold text-[11px]">
                    {{ rel.division }}
                  </span>
                </td>
                <td class="py-3 px-4 font-mono text-slate-600">{{ rel.adl_number || '—' }}</td>
                <td class="py-3 px-4 font-semibold text-slate-800">{{ rel.lgu_division }}</td>
                <td class="py-3 px-4">
                  <span class="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                    {{ rel.ppe_type }}
                  </span>
                </td>
                <td class="py-3 px-4 text-right font-mono font-bold text-rose-700">
                  {{ rel.shirts_deducted > 0 ? '-' + formatNumber(rel.shirts_deducted) : '0' }}
                </td>
                <td class="py-3 px-4 text-right font-mono font-bold text-rose-700">
                  {{ rel.caps_deducted > 0 ? '-' + formatNumber(rel.caps_deducted) : '0' }}
                </td>
                <td class="py-3 px-4 text-right font-mono font-bold text-rose-700">
                  {{ rel.ids_deducted > 0 ? '-' + formatNumber(rel.ids_deducted) : '0' }}
                </td>
                <td class="py-3 px-4 text-right">
                  <button
                    @click="deleteRelease(rel.id)"
                    class="text-rose-600 hover:text-rose-800 font-bold text-xs px-2 py-1 rounded hover:bg-rose-50 cursor-pointer"
                  >
                    Undo
                  </button>
                </td>
              </tr>
              <tr v-if="filteredReleases.length === 0">
                <td colspan="9" class="py-8 text-center text-slate-400">No PPE release records found for the selected filter.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Delivered PPE Table -->
        <div v-else class="overflow-x-auto max-h-[520px]">
          <table class="w-full text-left text-xs border-collapse">
            <thead class="bg-slate-800 text-white sticky top-0 z-10">
              <tr>
                <th class="py-3 px-4 font-bold">Date Added</th>
                <th class="py-3 px-4 font-bold">Batch / Type</th>
                <th class="py-3 px-4 text-right font-bold">Shirts Added</th>
                <th class="py-3 px-4 text-right font-bold">Caps Added</th>
                <th class="py-3 px-4 text-right font-bold">IDs Added</th>
                <th class="py-3 px-4 font-bold">Remarks</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200">
              <tr v-for="del in deliveries" :key="del.id" class="hover:bg-slate-50">
                <td class="py-3 px-4 font-semibold text-slate-800">{{ formatDate(del.date_added) }}</td>
                <td class="py-3 px-4 font-bold text-slate-700">{{ del.ppe_type }}</td>
                <td class="py-3 px-4 text-right font-mono font-extrabold text-emerald-700">
                  {{ del.shirts_added > 0 ? '+' + formatNumber(del.shirts_added) : '0' }}
                </td>
                <td class="py-3 px-4 text-right font-mono font-extrabold text-emerald-700">
                  {{ del.caps_added > 0 ? '+' + formatNumber(del.caps_added) : '0' }}
                </td>
                <td class="py-3 px-4 text-right font-mono font-extrabold text-emerald-700">
                  {{ del.ids_added > 0 ? '+' + formatNumber(del.ids_added) : '0' }}
                </td>
                <td class="py-3 px-4 text-slate-500">{{ del.remarks || '—' }}</td>
              </tr>
              <tr v-if="deliveries.length === 0">
                <td colspan="6" class="py-8 text-center text-slate-400">No delivered PPE records logged yet.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- MODAL 1: RELEASE PPE (SEPARATE SHIRTS, CAPS, AND IDs INPUTS) -->
      <div v-if="showReleaseModal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
          <div class="bg-blue-900 text-white px-6 py-4 flex items-center justify-between">
            <h3 class="font-extrabold text-base">Release TUPAD PPE</h3>
            <button @click="showReleaseModal = false" class="text-blue-200 hover:text-white font-bold text-lg cursor-pointer">&times;</button>
          </div>

          <form @submit.prevent="submitRelease" class="p-6 space-y-4 text-sm">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Date Released *</label>
                <input v-model="releaseForm.date_released" type="date" required class="w-full border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Division *</label>
                <select v-model="releaseForm.division" required class="w-full border border-slate-300 rounded-xl px-3 py-2">
                  <option v-for="div in divisions" :key="div" :value="div">{{ div }}</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">LGU / Recipient Office *</label>
                <input v-model.trim="releaseForm.lgu_division" type="text" placeholder="e.g. LGU-PALO, Dulag" required class="w-full border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">ADL Number (Optional)</label>
                <input v-model.trim="releaseForm.adl_number" type="text" placeholder="e.g. 2026-08-0542" class="w-full border border-slate-300 rounded-xl px-3 py-2" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Shirt &amp; Cap Stock Category *</label>
              <select v-model="releaseForm.bucket_category" required class="w-full border border-slate-300 rounded-xl px-3 py-2">
                <option value="LONG_SLEEVES_OLD_CAP">Long Sleeves &amp; Old Cap (OLD PPE)</option>
                <option value="DRIFIT_TUPAD_CAP">Dri-Fit &amp; TUPAD Cap (NEW PPE)</option>
              </select>
            </div>

            <!-- Separate Inputs for Shirts, Caps, and IDs -->
            <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-extrabold uppercase tracking-wider text-slate-700">Separate Quantities to Release</span>
                <button
                  type="button"
                  @click="syncReleaseQuantities"
                  class="text-[11px] font-bold text-blue-600 hover:text-blue-800 underline cursor-pointer"
                >
                  Copy Shirts qty to Caps &amp; IDs
                </button>
              </div>

              <div class="grid grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs font-bold text-blue-900 mb-1">Shirts *</label>
                  <input
                    v-model.number="releaseForm.shirts_deducted"
                    type="number"
                    min="0"
                    required
                    class="w-full border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label class="block text-xs font-bold text-amber-800 mb-1">Caps / Hats *</label>
                  <input
                    v-model.number="releaseForm.caps_deducted"
                    type="number"
                    min="0"
                    required
                    class="w-full border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label class="block text-xs font-bold text-emerald-800 mb-1">TUPAD IDs *</label>
                  <input
                    v-model.number="releaseForm.ids_deducted"
                    type="number"
                    min="0"
                    required
                    class="w-full border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-900 bg-white"
                  />
                </div>
              </div>
            </div>

            <div class="flex justify-end gap-2 pt-2">
              <button type="button" @click="showReleaseModal = false" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer">
                Cancel
              </button>
              <button type="submit" :disabled="submitting" class="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer disabled:opacity-50">
                {{ submitting ? 'Processing...' : 'Confirm Release & Deduct' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- MODAL 2: ADD DELIVERED PPE STOCK (SEPARATE SHIRTS, CAPS, AND IDs INPUTS) -->
      <div v-if="showDeliveryModal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
          <div class="bg-emerald-800 text-white px-6 py-4 flex items-center justify-between">
            <h3 class="font-extrabold text-base">Add Delivered PPE Stock</h3>
            <button @click="showDeliveryModal = false" class="text-emerald-200 hover:text-white font-bold text-lg cursor-pointer">&times;</button>
          </div>

          <form @submit.prevent="submitDelivery" class="p-6 space-y-4 text-sm">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Date Added *</label>
                <input v-model="deliveryForm.date_added" type="date" required class="w-full border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Stock Category *</label>
                <select v-model="deliveryForm.bucket_category" required class="w-full border border-slate-300 rounded-xl px-3 py-2">
                  <option value="LONG_SLEEVES_OLD_CAP">Long Sleeves &amp; Old Cap</option>
                  <option value="DRIFIT_TUPAD_CAP">Dri-Fit &amp; TUPAD Cap</option>
                </select>
              </div>
            </div>

            <!-- Separate Inputs for Delivered Shirts, Caps, and IDs -->
            <div class="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-extrabold uppercase tracking-wider text-emerald-900">Separate Quantities Delivered</span>
                <button
                  type="button"
                  @click="syncDeliveryQuantities"
                  class="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 underline cursor-pointer"
                >
                  Copy Shirts qty to Caps &amp; IDs
                </button>
              </div>

              <div class="grid grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs font-bold text-blue-900 mb-1">Shirts Added *</label>
                  <input
                    v-model.number="deliveryForm.shirts_added"
                    type="number"
                    min="0"
                    required
                    class="w-full border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label class="block text-xs font-bold text-amber-800 mb-1">Caps Added *</label>
                  <input
                    v-model.number="deliveryForm.caps_added"
                    type="number"
                    min="0"
                    required
                    class="w-full border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-900 bg-white"
                  />
                </div>
                <div>
                  <label class="block text-xs font-bold text-emerald-800 mb-1">New IDs Added *</label>
                  <input
                    v-model.number="deliveryForm.ids_added"
                    type="number"
                    min="0"
                    required
                    class="w-full border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-900 bg-white"
                  />
                </div>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Remarks (Optional)</label>
              <input v-model.trim="deliveryForm.remarks" type="text" placeholder="Delivery receipt / batch note" class="w-full border border-slate-300 rounded-xl px-3 py-2" />
            </div>

            <div class="flex justify-end gap-2 pt-2">
              <button type="button" @click="showDeliveryModal = false" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer">
                Cancel
              </button>
              <button type="submit" :disabled="submitting" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer disabled:opacity-50">
                {{ submitting ? 'Saving...' : 'Add to Inventory' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- MODAL 3: EDIT PDF SIGNATORIES & DESIGNATIONS -->
      <div v-if="showSignatoryModal" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200">
          <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
            <h3 class="font-extrabold text-base">Edit Monthly PDF Report Signatories</h3>
            <button @click="showSignatoryModal = false" class="text-slate-300 hover:text-white font-bold text-lg cursor-pointer">&times;</button>
          </div>

          <form @submit.prevent="saveSignatories" class="p-6 space-y-4 text-sm">
            <!-- Prepared By -->
            <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
              <p class="text-xs font-extrabold uppercase tracking-wider text-blue-700">1. Prepared By</p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Full Name (Leave blank if unsigned)</label>
                  <input v-model.trim="signatoryForm.prepared_by_name" type="text" placeholder="e.g. ANTHONY JADE A. BROSAS" class="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Designation *</label>
                  <input v-model.trim="signatoryForm.prepared_by_designation" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white" />
                </div>
              </div>
            </div>

            <!-- Reviewed By -->
            <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
              <p class="text-xs font-extrabold uppercase tracking-wider text-blue-700">2. Reviewed By</p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                  <input v-model.trim="signatoryForm.reviewed_by_name" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Designation *</label>
                  <input v-model.trim="signatoryForm.reviewed_by_designation" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white" />
                </div>
              </div>
            </div>

            <!-- Noted By -->
            <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
              <p class="text-xs font-extrabold uppercase tracking-wider text-blue-700">3. Noted By</p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                  <input v-model.trim="signatoryForm.noted_by_name" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Designation *</label>
                  <input v-model.trim="signatoryForm.noted_by_designation" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white" />
                </div>
              </div>
            </div>

            <div class="flex justify-end gap-2 pt-2">
              <button type="button" @click="showSignatoryModal = false" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer">
                Cancel
              </button>
              <button type="submit" :disabled="submitting" class="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer disabled:opacity-50">
                {{ submitting ? 'Saving...' : 'Save Signatories' }}
              </button>
            </div>
          </form>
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

const divisions = ['NLFO', 'WLFO', 'SLFO', 'SFO', 'ESFO', 'NSFO', 'Region']
const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const selectedYear = ref<number>(new Date().getFullYear())
const reportMonth = ref<number>(new Date().getMonth() + 1)
const activeTab = ref<'releases' | 'deliveries'>('releases')
const filterMonth = ref<number | 'all'>('all')
const filterDivision = ref<string>('all')
const searchQuery = ref<string>('')

const showReleaseModal = ref(false)
const showDeliveryModal = ref(false)
const showSignatoryModal = ref(false)
const submitting = ref(false)

const summary = reactive({
  overall_shirts: 0,
  overall_caps: 0,
  overall_ids: 0,
  buckets: [] as any[],
})

const signatories = reactive({
  prepared_by_name: '',
  prepared_by_designation: 'TUPAD COORDINATOR',
  reviewed_by_name: 'GEMMA D. DE LA CRUZ',
  reviewed_by_designation: 'SENIOR LEO / DILEEP Regional Focal',
  noted_by_name: 'VIRGILIO A. DOROJA JR.',
  noted_by_designation: 'Chief LEO / Head, TSSD',
})

const signatoryForm = reactive({ ...signatories })

const matrix = ref<Record<string, Record<number, number>>>({})
const releases = ref<any[]>([])
const deliveries = ref<any[]>([])
const totalReleasedYear = ref<number>(0)

const releaseForm = reactive({
  date_released: new Date().toISOString().substring(0, 10),
  division: 'NLFO',
  adl_number: '',
  lgu_division: '',
  bucket_category: 'LONG_SLEEVES_OLD_CAP',
  shirts_deducted: 0,
  caps_deducted: 0,
  ids_deducted: 0,
  remarks: '',
})

const deliveryForm = reactive({
  date_added: new Date().toISOString().substring(0, 10),
  bucket_category: 'DRIFIT_TUPAD_CAP',
  shirts_added: 0,
  caps_added: 0,
  ids_added: 0,
  remarks: '',
})

const longSleevesBucket = computed(() =>
  summary.buckets.find((b) => b.category === 'LONG_SLEEVES_OLD_CAP')
)
const driFitBucket = computed(() =>
  summary.buckets.find((b) => b.category === 'DRIFIT_TUPAD_CAP')
)

const syncReleaseQuantities = () => {
  releaseForm.caps_deducted = Number(releaseForm.shirts_deducted) || 0
  releaseForm.ids_deducted = Number(releaseForm.shirts_deducted) || 0
}

const syncDeliveryQuantities = () => {
  deliveryForm.caps_added = Number(deliveryForm.shirts_added) || 0
  deliveryForm.ids_added = Number(deliveryForm.shirts_added) || 0
}

const openSignatoryModal = () => {
  Object.assign(signatoryForm, signatories)
  showSignatoryModal.value = true
}

const filteredReleases = computed(() => {
  return releases.value.filter((r) => {
    if (filterMonth.value !== 'all') {
      const m = new Date(r.date_released).getMonth() + 1
      if (m !== filterMonth.value) return false
    }
    if (filterDivision.value !== 'all' && r.division !== filterDivision.value) {
      return false
    }
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      const hay = `${r.lgu_division} ${r.adl_number || ''} ${r.ppe_type} ${r.division}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const fetchInventory = async () => {
  try {
    const res = await api.get(`/ppe-inventory?year=${selectedYear.value}`)
    summary.overall_shirts = res.data.summary.overall_shirts
    summary.overall_caps = res.data.summary.overall_caps
    summary.overall_ids = res.data.summary.overall_ids
    summary.buckets = res.data.summary.buckets
    matrix.value = res.data.matrix
    releases.value = res.data.releases
    deliveries.value = res.data.deliveries
    totalReleasedYear.value = res.data.total_released_year
    if (res.data.signatories) {
      Object.assign(signatories, res.data.signatories)
    }
  } catch (e) {
    console.error('Failed to load PPE inventory:', e)
  }
}

const submitRelease = async () => {
  submitting.value = true
  try {
    const res = await api.post('/ppe-inventory/releases', releaseForm)
    showReleaseModal.value = false
    releaseForm.adl_number = ''
    releaseForm.lgu_division = ''
    releaseForm.shirts_deducted = 0
    releaseForm.caps_deducted = 0
    releaseForm.ids_deducted = 0
    releaseForm.remarks = ''
    await fetchInventory()

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: res.data.message || 'PPE Released!',
      showConfirmButton: false,
      timer: 1800,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Release Blocked',
      text: err.response?.data?.message || 'Unable to process PPE release.',
    })
  } finally {
    submitting.value = false
  }
}

const submitDelivery = async () => {
  submitting.value = true
  try {
    const res = await api.post('/ppe-inventory/deliveries', deliveryForm)
    showDeliveryModal.value = false
    deliveryForm.shirts_added = 0
    deliveryForm.caps_added = 0
    deliveryForm.ids_added = 0
    deliveryForm.remarks = ''
    await fetchInventory()

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: res.data.message || 'Delivered PPE Added!',
      showConfirmButton: false,
      timer: 1800,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.response?.data?.message || 'Failed to add delivered PPE.',
    })
  } finally {
    submitting.value = false
  }
}

const saveSignatories = async () => {
  submitting.value = true
  try {
    const res = await api.post('/ppe-inventory/signatories', signatoryForm)
    Object.assign(signatories, res.data.signatories || signatoryForm)
    showSignatoryModal.value = false

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Signatories & Designations Saved!',
      showConfirmButton: false,
      timer: 1800,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.response?.data?.message || 'Failed to update signatories.',
    })
  } finally {
    submitting.value = false
  }
}

const deleteRelease = async (id: number) => {
  const confirm = await Swal.fire({
    title: 'Undo PPE Release?',
    text: 'This will remove the record and restore the deducted Shirts, Caps, and IDs back into stock.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, Restore Stock',
  })
  if (!confirm.isConfirmed) return

  try {
    await api.delete(`/ppe-inventory/releases/${id}`)
    await fetchInventory()
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Stock restored',
      showConfirmButton: false,
      timer: 1500,
    })
  } catch (e) {
    Swal.fire('Error', 'Failed to undo release record.', 'error')
  }
}

const generateMonthlyPdf = () => {
  const monthName = months[reportMonth.value - 1] ?? 'January'
  const monthReleases = releases.value.filter(
    (r) => new Date(r.date_released).getMonth() + 1 === reportMonth.value
  )

  const monthTotalQty = monthReleases.reduce((acc, r) => acc + Number(r.quantity || 0), 0)
  const monthShirts = monthReleases.reduce((acc, r) => acc + Number(r.shirts_deducted || 0), 0)
  const monthCaps = monthReleases.reduce((acc, r) => acc + Number(r.caps_deducted || 0), 0)
  const monthIds = monthReleases.reduce((acc, r) => acc + Number(r.ids_deducted || 0), 0)

  const rowsHtml = monthReleases.length
    ? monthReleases
        .map(
          (r, i) => `
        <tr>
          <td style="text-align:center;">${i + 1}</td>
          <td>${formatDate(r.date_released)}</td>
          <td><b>${r.division}</b></td>
          <td>${r.adl_number || '-'}</td>
          <td><b>${r.lgu_division}</b></td>
          <td>${r.ppe_type}</td>
          <td style="text-align:right;">${formatNumber(r.shirts_deducted)}</td>
          <td style="text-align:right;">${formatNumber(r.caps_deducted)}</td>
          <td style="text-align:right;">${formatNumber(r.ids_deducted)}</td>
          <td style="text-align:right;"><b>${formatNumber(r.quantity)}</b></td>
        </tr>`
        )
        .join('')
    : `<tr><td colspan="10" style="text-align:center; padding: 16px; color: #64748b;">No PPE releases recorded for ${monthName} ${selectedYear.value}.</td></tr>`

  const printWin = window.open('', '_blank', 'width=1050,height=800')
  if (!printWin) return

  printWin.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>TUPAD PPE Monthly Report - ${monthName} ${selectedYear.value}</title>
      <style>
        @page { size: A4 landscape; margin: 14mm; }
        body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; font-size: 11px; margin: 0; }
        .header { text-align: center; border-bottom: 2px solid #1e3a8a; padding-bottom: 10px; margin-bottom: 14px; }
        .header h2 { margin: 2px 0; font-size: 16px; color: #1e3a8a; text-transform: uppercase; }
        .header p { margin: 2px 0; font-size: 12px; font-weight: bold; }
        .summary-grid { display: flex; gap: 12px; margin-bottom: 16px; }
        .box { flex: 1; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px; background: #f8fafc; }
        .box-title { font-size: 10px; font-weight: bold; text-transform: uppercase; color: #475569; }
        .box-val { font-size: 18px; font-weight: 900; color: #0f172a; margin-top: 4px; }
        .box-sub { font-size: 10px; color: #334155; margin-top: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th, td { border: 1px solid #94a3b8; padding: 6px 8px; }
        th { background: #1e3a8a; color: #fff; font-size: 10px; text-transform: uppercase; }
        tr:nth-child(even) { background: #f8fafc; }
        .signatories { display: flex; justify-content: space-between; margin-top: 38px; padding-top: 10px; }
        .sig-block { width: 30%; }
        .sig-line { border-bottom: 1px solid #0f172a; height: 28px; margin-bottom: 4px; font-weight: bold; display: flex; align-items: flex-end; text-transform: uppercase; }
        .sig-role { font-size: 10px; color: #475569; }
      </style>
    </head>
    <body>
      <div class="header">
        <p style="font-size:11px; font-weight:normal;">Republic of the Philippines &bull; Department of Labor and Employment &bull; Regional Office No. VIII</p>
        <h2>${selectedYear.value} TUPAD PPE Monthly Inventory &amp; Release Report</h2>
        <p>Reporting Period: ${monthName.toUpperCase()} ${selectedYear.value}</p>
      </div>

      <div class="summary-grid">
        <div class="box">
          <div class="box-title">Total PPE Released (${monthName})</div>
          <div class="box-val">${formatNumber(monthTotalQty)} Max Headcount</div>
          <div class="box-sub">Shirts: <b>${formatNumber(monthShirts)}</b> | Caps: <b>${formatNumber(monthCaps)}</b> | IDs: <b>${formatNumber(monthIds)}</b></div>
        </div>
        <div class="box">
          <div class="box-title">Current Remaining Shirts</div>
          <div class="box-val">${formatNumber(summary.overall_shirts)}</div>
          <div class="box-sub">Long Sleeves: ${formatNumber(longSleevesBucket.value?.shirts || 0)} | Dri-Fit: ${formatNumber(driFitBucket.value?.shirts || 0)}</div>
        </div>
        <div class="box">
          <div class="box-title">Current Remaining Caps</div>
          <div class="box-val">${formatNumber(summary.overall_caps)}</div>
          <div class="box-sub">Old Cap: ${formatNumber(longSleevesBucket.value?.caps || 0)} | TUPAD Cap: ${formatNumber(driFitBucket.value?.caps || 0)}</div>
        </div>
        <div class="box">
          <div class="box-title">Current Remaining IDs</div>
          <div class="box-val">${formatNumber(summary.overall_ids)}</div>
          <div class="box-sub">New TUPAD Beneficiary IDs</div>
        </div>
      </div>

      <h3 style="font-size:12px; margin: 10px 0 4px; text-transform: uppercase;">LGUs &amp; Divisions Released PPE (${monthName} ${selectedYear.value})</h3>
      <table>
        <thead>
          <tr>
            <th style="width:32px;">#</th>
            <th>Date Released</th>
            <th>Division</th>
            <th>ADL No.</th>
            <th>LGU / Division</th>
            <th>Type of PPE</th>
            <th style="text-align:right;">Shirts</th>
            <th style="text-align:right;">Caps</th>
            <th style="text-align:right;">IDs</th>
            <th style="text-align:right;">Beneficiaries</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
        <tfoot>
          <tr style="background:#e2e8f0; font-weight:bold;">
            <td colspan="6" style="text-align:right;">TOTAL FOR ${monthName.toUpperCase()}:</td>
            <td style="text-align:right;">${formatNumber(monthShirts)}</td>
            <td style="text-align:right;">${formatNumber(monthCaps)}</td>
            <td style="text-align:right;">${formatNumber(monthIds)}</td>
            <td style="text-align:right;">${formatNumber(monthTotalQty)}</td>
          </tr>
        </tfoot>
      </table>

      <div class="signatories">
        <div class="sig-block">
          <div style="font-size:10px; margin-bottom:4px;">Prepared by:</div>
          <div class="sig-line">${signatories.prepared_by_name || ''}</div>
          <div class="sig-role">${signatories.prepared_by_designation}</div>
        </div>
        <div class="sig-block">
          <div style="font-size:10px; margin-bottom:4px;">Reviewed by:</div>
          <div class="sig-line">${signatories.reviewed_by_name}</div>
          <div class="sig-role">${signatories.reviewed_by_designation}</div>
        </div>
        <div class="sig-block">
          <div style="font-size:10px; margin-bottom:4px;">Noted by:</div>
          <div class="sig-line">${signatories.noted_by_name}</div>
          <div class="sig-role">${signatories.noted_by_designation}</div>
        </div>
      </div>

      <script>
        window.onload = function() { window.print(); };
      <\/script>
    </body>
    </html>
  `)
  printWin.document.close()
}

const getDivisionRowTotal = (div: string) => {
  const row = matrix.value[div] || {}
  return Object.values(row).reduce((sum, val) => sum + Number(val || 0), 0)
}

const getMonthColTotal = (monthIdx: number) => {
  return divisions.reduce((sum, div) => sum + Number(matrix.value[div]?.[monthIdx] || 0), 0)
}

const formatNumber = (val: number | string) => {
  return Number(val || 0).toLocaleString('en-US')
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-PH', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

const divisionBadgeClass = (div: string) => {
  switch (div) {
    case 'NLFO':
      return 'bg-red-600 text-white'
    case 'WLFO':
      return 'bg-blue-600 text-white'
    case 'SLFO':
      return 'bg-emerald-600 text-white'
    case 'SFO':
      return 'bg-slate-200 text-slate-800'
    case 'ESFO':
      return 'bg-yellow-300 text-slate-900'
    case 'NSFO':
      return 'bg-fuchsia-600 text-white'
    case 'Region':
      return 'bg-orange-500 text-white'
    default:
      return 'bg-slate-700 text-white'
  }
}

onMounted(() => {
  fetchInventory()
})
</script>