<template>
  <AppLayout>
    <!-- Scan filled walk-in forms (PDF/photo) -> review -> add to LOB -->
    <WalkInScanReview v-model="showScanReview" :project="activeProject" @saved="onWalkInFormsSaved" />
    <BulkWalkInScanReview
      v-model="showBulkScanReview"
      :project="activeProject"
      @saved="onWalkInFormsSaved"
    />

    <div class="p-4 sm:p-6 md:p-8 space-y-6 max-w-[1600px] mx-auto">
      <!-- Header -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="h-1.5 w-full bg-gradient-to-r from-blue-900 via-indigo-600 to-amber-500"></div>
        <div class="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div class="flex items-start sm:items-center gap-3.5">
            <div v-if="doleLogo || tupadLogo" class="flex items-center -space-x-2 shrink-0">
              <img v-if="doleLogo" :src="doleLogo" alt="DOLE Logo" class="w-11 h-11 rounded-full object-contain bg-white p-0.5 shadow border border-slate-200" />
              <img v-if="tupadLogo" :src="tupadLogo" alt="TUPAD Logo" class="w-11 h-11 rounded-full object-contain bg-white p-0.5 shadow border border-slate-200" />
            </div>
            <div>
              <span class="text-xs font-bold uppercase tracking-widest text-blue-700">
                DOLE Region VIII &bull; Project &amp; LOB Generator
              </span>
              <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                TUPAD Projects &amp; Beneficiary Encoding
              </h1>
              <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
                Create projects, upload LOB Excel files, verify 1-year TUPAD &amp; Barangay Officials, and export official templates
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <button
              v-if="activeProject"
              @click="closeProjectWorkspace"
              class="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer"
            >
              &larr; Back to Projects
            </button>
            <router-link
              to="/encode-project"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 transition"
            >
              Public Encoder Portal ↗
            </router-link>
            <button
              @click="openCreateProjectModal"
              class="inline-flex items-center gap-2 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md transition cursor-pointer"
            >
              + Create Project
            </button>
          </div>
        </div>
      </div>

      <!-- VIEW MODE 1: PROJECTS DIRECTORY -->
      <div v-if="!activeProject" class="space-y-4">
        <div class="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <select
              v-model="filterDivision"
              class="border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 bg-slate-50"
            >
              <option value="all">All Divisions</option>
              <option v-for="div in divisions" :key="div" :value="div">{{ div }}</option>
            </select>
            <input
              v-model.trim="projectSearch"
              type="text"
              placeholder="Search project name, #number, location, or secret key..."
              class="border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-800 w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <span class="text-xs font-bold text-slate-500">
            Showing {{ filteredProjects.length }} project(s)
          </span>
        </div>

        <div v-if="loadingProjects" class="bg-white rounded-2xl p-12 text-center text-xs text-slate-500 border border-slate-200">
          Loading TUPAD projects...
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <div
            v-for="proj in filteredProjects"
            :key="proj.id"
            class="bg-white rounded-2xl shadow-sm border border-slate-200 hover:border-blue-400 transition flex flex-col justify-between overflow-hidden"
          >
            <div class="p-5 space-y-3.5">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-1.5">
                  <span :class="divisionBadgeClass(proj.division)" class="px-2.5 py-0.5 rounded-md font-extrabold text-[11px]">
                    {{ proj.division }}
                  </span>
                  <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-mono font-extrabold text-[11px]" title="Project number - searchable">
                    #{{ proj.id }}
                  </span>
                </div>
                <span class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-900 border border-blue-200 font-mono font-extrabold text-xs">
                  {{ proj.encoded_count }} / {{ proj.target_beneficiaries }} Encoded
                </span>
              </div>

              <div>
                <h3 class="text-base font-extrabold text-slate-900 line-clamp-2">{{ proj.project_name }}</h3>
                <p class="text-xs text-slate-500 mt-1">
                  {{ proj.location }}, {{ proj.province }} <span v-if="proj.district">({{ proj.district }} Dist.)</span>
                </p>
              </div>

              <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span class="font-semibold text-slate-500">Overall Amount Requested:</span>
                <span class="font-mono font-extrabold text-blue-900">₱{{ formatMoney(proj.financials?.amount_requested) }}</span>
              </div>

              <div class="flex flex-wrap gap-1.5">
                <span
                  v-for="(nw, idx) in proj.nature_of_work.slice(0, 3)"
                  :key="idx"
                  class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-semibold border border-slate-200"
                >
                  {{ nw }}
                </span>
                <span
                  v-if="proj.nature_of_work.length > 3"
                  class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[11px] font-bold"
                >
                  +{{ proj.nature_of_work.length - 3 }} more
                </span>
              </div>

              <div>
                <div class="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                  <span>Encoding Progress</span>
                  <span>{{ Math.min(100, Math.round((proj.encoded_count / proj.target_beneficiaries) * 100)) }}%</span>
                </div>
                <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    :style="{ width: Math.min(100, (proj.encoded_count / proj.target_beneficiaries) * 100) + '%' }"
                    class="h-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all"
                  ></div>
                </div>
              </div>

              <div class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between gap-2 text-xs">
                <div class="min-w-0">
                  <span class="block text-[10px] font-bold uppercase text-amber-700">Field Office Secret Key</span>
                  <span class="font-mono font-extrabold text-slate-900 truncate block">{{ proj.secret_key }}</span>
                </div>
                <button
                  @click="copySecretLink(proj)"
                  class="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] shrink-0 cursor-pointer"
                >
                  Copy Link
                </button>
              </div>
            </div>

            <div class="px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <button
                @click="openProjectWorkspace(proj.id)"
                class="flex-1 min-w-[140px] bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-3 rounded-xl transition cursor-pointer"
              >
                Open &amp; Encode ({{ proj.encoded_count }}/{{ proj.target_beneficiaries }})
              </button>
              <button
                @click="openScanForProject(proj)"
                class="p-2 rounded-xl border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold cursor-pointer"
                title="Scan filled walk-in forms (PDF) and add to LOB"
              >
                📥 Scan
              </button>
              <button
                @click="openBulkScanForProject(proj)"
                class="p-2 rounded-xl border border-violet-300 bg-violet-50 hover:bg-violet-100 text-violet-800 text-xs font-bold cursor-pointer"
                title="Bulk upload multiple filled walk-in forms"
              >
                📚 Bulk
              </button>
              <button
                @click="openPrintFormDialog(proj)"
                class="p-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold cursor-pointer"
                title="Print blank walk-in beneficiary form"
              >
                🖨 Form
              </button>
              <button
                @click="openEditProjectModal(proj)"
                class="p-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                title="Edit Project"
              >
                Edit
              </button>
              <button
                @click="deleteProject(proj)"
                class="p-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                title="Delete Project"
              >
                Del
              </button>
            </div>
          </div>

          <div
            v-if="filteredProjects.length === 0"
            class="col-span-full bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-2"
          >
            <p class="text-sm font-bold text-slate-700">No TUPAD projects found.</p>
            <p class="text-xs text-slate-500">Click "+ Create Project" to set up a new beneficiary encoding batch.</p>
          </div>
        </div>
      </div>

      <!-- VIEW MODE 2: ACTIVE PROJECT WORKSPACE -->
      <div v-else class="space-y-6">
        <div class="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div class="space-y-1">
              <button
                @click="closeProjectWorkspace"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-bold transition cursor-pointer mb-1"
              >
                &larr; Back to All Projects
              </button>
              <div class="flex flex-wrap items-center gap-2.5">
                <h2 class="text-xl font-extrabold text-slate-900">{{ activeProject.project_name }}</h2>
                <span :class="divisionBadgeClass(activeProject.division)" class="px-2.5 py-0.5 rounded font-extrabold text-xs">
                  {{ activeProject.division }}
                </span>
                <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 font-mono font-extrabold text-xs border border-emerald-300">
                  Encoded: {{ activeProject.encoded_count }} / {{ activeProject.target_beneficiaries }}
                </span>
              </div>
              <p class="text-xs text-slate-500">
                Location: <b>{{ activeProject.location }}, {{ activeProject.province }}</b> &bull;
                Nature of Work: <b>{{ activeProject.nature_of_work.join(', ') }}</b> &bull;
                Secret Key: <code class="bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-bold">{{ activeProject.secret_key }}</code>
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <input
                ref="lobUploadInput"
                type="file"
                accept=".xlsx,.xls"
                class="hidden"
                @change="handleLobUpload"
              />
              <button
                @click="triggerLobUpload"
                :disabled="importingLob || activeProject.encoded_count >= activeProject.target_beneficiaries"
                class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow cursor-pointer disabled:opacity-50"
              >
                {{ importingLob ? 'Uploading & Scanning...' : '↑ Upload LOB (.xlsx)' }}
              </button>
              <button
                @click="showScanReview = true"
                :disabled="activeProject.encoded_count >= activeProject.target_beneficiaries"
                class="bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow cursor-pointer disabled:opacity-50"
                title="Upload scanned PDF of filled walk-in forms, review the handwriting, then add to LOB"
              >
                📥 Scan PDF → Add to LOB
              </button>
              <button
                @click="showBulkScanReview = true"
                :disabled="activeProject.encoded_count >= activeProject.target_beneficiaries"
                class="bg-violet-700 hover:bg-violet-800 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow cursor-pointer disabled:opacity-50"
                title="Upload multiple PDFs/images and review extracted beneficiary records"
              >
                📚 Bulk PDF Upload
              </button>
              <button
                @click="openPrintFormDialog(activeProject)"
                class="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow cursor-pointer"
              >
                🖨 Print Walk-in Form
              </button>
              <button
                @click="runEligibilityCheck"
                :disabled="checkingEligibility || beneficiaries.length === 0"
                class="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow cursor-pointer disabled:opacity-50"
              >
                {{ checkingEligibility ? 'Checking...' : 'Check 1-Yr & Officials' }}
              </button>
              <button
                @click="openBeneficiaryModal()"
                :disabled="activeProject.encoded_count >= activeProject.target_beneficiaries"
                class="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow cursor-pointer disabled:opacity-50"
              >
                + Encode Beneficiary
              </button>
              <button
                @click="openSignatoriesModal"
                class="bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl cursor-pointer"
              >
                Edit Signatories
              </button>
              <button
                @click="openEditProjectModal(activeProject)"
                class="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl cursor-pointer"
              >
                Project Settings
              </button>
            </div>
          </div>

          <!-- 6 TEMPLATE EXPORT BUTTONS -->
          <div class="pt-3 border-t border-slate-200 flex flex-wrap items-center gap-2">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mr-1">
              Export Official Templates:
            </span>
            <button
              @click="downloadTemplate('lob', 'LOB.xlsx')"
              :disabled="exportingType !== ''"
              class="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50"
            >
              {{ exportingType === 'lob' ? 'Exporting...' : '1. Export LOB (.xlsx)' }}
            </button>
            <button
              @click="downloadTemplate('cos', 'COS.docx')"
              :disabled="exportingType !== ''"
              class="px-3 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50"
            >
              {{ exportingType === 'cos' ? 'Exporting...' : '2. Export COS (.docx)' }}
            </button>
            <button
              @click="downloadTemplate('gsis', 'GSIS.xlsx')"
              :disabled="exportingType !== ''"
              class="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50"
            >
              {{ exportingType === 'gsis' ? 'Exporting...' : '3. Export GSIS (.xlsx)' }}
            </button>
            <button
              @click="downloadTemplate('appraisal', 'Appraisal.docx')"
              :disabled="exportingType !== ''"
              class="px-3 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50"
            >
              {{ exportingType === 'appraisal' ? 'Exporting...' : '4. Export Appraisal (.docx)' }}
            </button>
            <button
              @click="downloadTemplate('work-program', 'workprogram.xlsx')"
              :disabled="exportingType !== ''"
              class="px-3 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50"
            >
              {{ exportingType === 'work-program' ? 'Exporting...' : '5. Export Work Program (.xlsx)' }}
            </button>
            <button
              @click="downloadTemplate('payroll', 'payroll.xlsx')"
              :disabled="exportingType !== ''"
              class="px-3 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50"
            >
              {{ exportingType === 'payroll' ? 'Exporting...' : '6. Export Payroll (.xlsx)' }}
            </button>
          </div>
        </div>

        <!-- OVERALL TARGET PROJECT COMPUTATION CARDS -->
        <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
            <p class="text-[11px] font-bold uppercase text-slate-400">Overall Total Wages</p>
            <p class="text-lg font-black text-slate-900 mt-1">₱{{ formatMoney(activeProject.financials?.total_wages) }}</p>
            <p class="text-[11px] text-slate-500 mt-0.5">{{ activeProject.target_beneficiaries }} pax &times; {{ activeProject.days }}d @ ₱{{ activeProject.daily_wage }}</p>
          </div>
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
            <p class="text-[11px] font-bold uppercase text-slate-400">Overall Total PPE</p>
            <p class="text-lg font-black text-slate-900 mt-1">₱{{ formatMoney(activeProject.financials?.total_ppe) }}</p>
            <p class="text-[11px] text-slate-500 mt-0.5">₱{{ activeProject.ppe_rate }} &times; {{ activeProject.target_beneficiaries }} beneficiaries</p>
          </div>
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
            <p class="text-[11px] font-bold uppercase text-slate-400">Overall Total GSIS</p>
            <p class="text-lg font-black text-slate-900 mt-1">₱{{ formatMoney(activeProject.financials?.total_gsis) }}</p>
            <p class="text-[11px] text-slate-500 mt-0.5">₱{{ activeProject.gsis_rate }} &times; {{ activeProject.target_beneficiaries }} beneficiaries</p>
          </div>
          <div class="bg-gradient-to-br from-blue-900 to-indigo-900 text-white p-4 rounded-2xl shadow">
            <p class="text-[11px] font-bold uppercase text-blue-200">Amount Requested</p>
            <p class="text-lg font-black mt-1">₱{{ formatMoney(activeProject.financials?.amount_requested) }}</p>
            <p class="text-[11px] text-blue-200 mt-0.5">Wages + PPE + GSIS</p>
          </div>
          <div class="bg-gradient-to-br from-amber-600 to-orange-700 text-white p-4 rounded-2xl shadow col-span-2 lg:col-span-1">
            <p class="text-[11px] font-bold uppercase text-amber-100">ACP Counterpart ({{ activeProject.acp_percentage }}%)</p>
            <p class="text-lg font-black mt-1">₱{{ formatMoney(activeProject.financials?.acp_counterpart) }}</p>
            <p class="text-[11px] text-amber-100 mt-0.5">Grand Total: ₱{{ formatMoney(activeProject.financials?.total_project_cost) }}</p>
          </div>
        </div>

        <!-- WORK PROGRAM BARANGAY BREAKDOWN PREVIEW -->
        <div v-if="activeProject.barangay_summary?.length" class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-800">
              Work Program Barangay Breakdown ({{ activeProject.barangay_summary.length }} Barangays)
            </h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left border-collapse">
              <thead class="bg-slate-800 text-white">
                <tr>
                  <th class="py-2.5 px-4">Barangay</th>
                  <th class="py-2.5 px-4">Municipality</th>
                  <th class="py-2.5 px-4 text-center">Beneficiaries</th>
                  <th class="py-2.5 px-4 text-right">Wages</th>
                  <th class="py-2.5 px-4 text-right">PPE</th>
                  <th class="py-2.5 px-4 text-right">GSIS</th>
                  <th class="py-2.5 px-4 text-right">Amount Requested</th>
                  <th class="py-2.5 px-4 text-right">Equity ({{ activeProject.acp_percentage }}%)</th>
                  <th class="py-2.5 px-4 text-right">Total</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                <tr v-for="bg in activeProject.barangay_summary" :key="bg.barangay" class="hover:bg-slate-50">
                  <td class="py-2 px-4 font-bold text-slate-900">{{ bg.barangay }}</td>
                  <td class="py-2 px-4 text-slate-600">{{ bg.city_municipality }}</td>
                  <td class="py-2 px-4 text-center font-mono font-extrabold text-blue-700">{{ bg.beneficiaries }}</td>
                  <td class="py-2 px-4 text-right font-mono">₱{{ formatMoney(bg.wages) }}</td>
                  <td class="py-2 px-4 text-right font-mono">₱{{ formatMoney(bg.ppe) }}</td>
                  <td class="py-2 px-4 text-right font-mono">₱{{ formatMoney(bg.gsis) }}</td>
                  <td class="py-2 px-4 text-right font-mono font-bold">₱{{ formatMoney(bg.amount_requested) }}</td>
                  <td class="py-2 px-4 text-right font-mono">₱{{ formatMoney(bg.equity) }}</td>
                  <td class="py-2 px-4 text-right font-mono font-extrabold text-emerald-700">₱{{ formatMoney(bg.total) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- ELIGIBILITY CHECK RESULTS BANNER (1-YEAR TUPAD & BARANGAY OFFICIALS) -->
        <div v-if="eligibilityReport" class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div
            :class="eligibilityReport.flagged_count > 0 ? 'bg-red-700 text-white' : 'bg-emerald-700 text-white'"
            class="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold"
          >
            <span>
              Eligibility Check (Cutoff: {{ eligibilityReport.cutoff_date }} to {{ eligibilityReport.reference_date }}):
              {{ eligibilityReport.total_checked }} Checked &bull;
              {{ eligibilityReport.flagged_count }} Flagged &bull;
              {{ eligibilityReport.clean_count }} Cleared
            </span>
            <div class="flex items-center gap-3">
              <button
                v-if="eligibilityReport.flagged_count > 0"
                @click="removeAllFlaggedBeneficiaries"
                :disabled="removingAllFlagged"
                class="px-3 py-1 rounded-lg bg-white text-red-700 hover:bg-red-50 font-extrabold text-[11px] shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                {{ removingAllFlagged ? 'Removing...' : `Remove All Flagged (${eligibilityReport.flagged_count})` }}
              </button>
              <button @click="eligibilityReport = null" class="underline cursor-pointer">Dismiss</button>
            </div>
          </div>

          <div v-if="eligibilityReport.flagged_count > 0" class="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            <div class="border border-red-200 rounded-xl overflow-hidden">
              <div class="bg-red-50 px-3.5 py-2 font-extrabold text-red-900 border-b border-red-200">
                1-Year TUPAD Duplicates ({{ eligibilityReport.tupad_dupes.length }})
              </div>
              <div class="divide-y divide-red-100 max-h-60 overflow-y-auto">
                <div v-for="item in eligibilityReport.tupad_dupes" :key="'td-' + item.id" class="p-3 flex items-center justify-between gap-2">
                  <div>
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <p class="font-bold text-slate-900">{{ item.full_name }}</p>
                      <button
                        v-if="item.project_id"
                        type="button"
                        @click="searchProjectNumber(item.project_id)"
                        :title="`Open project list and search #${item.project_id}${item.project_name ? ' (' + item.project_name + ')' : ''}`"
                        class="px-1.5 py-0.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-mono text-[10px] font-extrabold cursor-pointer"
                      >
                        Project #{{ item.project_id }}
                      </button>
                      <span
                        v-if="item.match_type"
                        :class="item.match_type === 'HARD MATCH' ? 'bg-red-600 text-white' : 'bg-amber-500 text-white'"
                        class="px-1.5 py-0.5 rounded text-[10px] font-extrabold"
                      >
                        {{ item.match_type }}
                      </span>
                    </div>
                    <p class="text-[11px] text-red-700 mt-0.5">{{ item.reason }}</p>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="text-[11px] font-semibold text-slate-500">{{ item.barangay }}</span>
                    <button
                      @click="removeFlaggedBeneficiary(item.id, item.full_name)"
                      class="px-2 py-1 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-[11px] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div v-if="eligibilityReport.tupad_dupes.length === 0" class="p-4 text-center text-slate-400">
                  No 1-year TUPAD duplicates found.
                </div>
              </div>
            </div>

            <div class="border border-amber-200 rounded-xl overflow-hidden">
              <div class="bg-amber-50 px-3.5 py-2 font-extrabold text-amber-900 border-b border-amber-200">
                Barangay Officials Detected ({{ eligibilityReport.officials.length }})
              </div>
              <div class="divide-y divide-amber-100 max-h-60 overflow-y-auto">
                <div v-for="item in eligibilityReport.officials" :key="'of-' + item.id" class="p-3 flex items-center justify-between gap-2">
                  <div>
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <p class="font-bold text-slate-900">{{ item.full_name }}</p>
                      <span
                        v-if="item.match_type"
                        :class="item.match_type === 'HARD MATCH' ? 'bg-red-600 text-white' : 'bg-amber-500 text-white'"
                        class="px-1.5 py-0.5 rounded text-[10px] font-extrabold"
                      >
                        {{ item.match_type }}
                      </span>
                    </div>
                    <p class="text-[11px] text-amber-800 mt-0.5">{{ item.reason }}</p>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="text-[11px] font-semibold text-slate-500">{{ item.barangay }}</span>
                    <button
                      @click="removeFlaggedBeneficiary(item.id, item.full_name)"
                      class="px-2 py-1 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-[11px] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div v-if="eligibilityReport.officials.length === 0" class="p-4 text-center text-slate-400">
                  No Barangay Officials detected.
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ENCODED LIST OF BENEFICIARIES TABLE (CRUD) -->
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div class="p-4 sm:px-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 class="text-base font-extrabold text-slate-900">
                Encoded List of Beneficiaries ({{ filteredBeneficiaries.length }})
              </h3>
              <p class="text-xs text-slate-500">Includes Wage, PPE, GSIS Dependent, and Annex B LOB profile fields</p>
            </div>
            <input
              v-model.trim="beneficiarySearch"
              type="text"
              placeholder="Search name, barangay, or ID..."
              class="border border-slate-300 rounded-xl px-3.5 py-2 text-xs w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <!-- Mobile Card View (< sm) -->
          <div class="sm:hidden divide-y divide-slate-200">
            <div
              v-for="(b, idx) in filteredBeneficiaries"
              :key="'mb-' + b.id"
              :class="eligibilityReport?.flagged_map?.[b.id] ? 'bg-red-50/80' : ''"
              class="p-4 space-y-2"
            >
              <div class="flex items-center justify-between">
                <span class="text-xs font-mono font-bold text-blue-700">#{{ idx + 1 }} &bull; {{ b.barangay }}</span>
                <span class="text-[11px] font-semibold text-slate-500">{{ b.sex }} &bull; {{ b.age }} yrs</span>
              </div>
              <p class="font-extrabold text-sm text-slate-900">
                {{ b.first_name }} {{ b.middle_name }} {{ b.last_name }} {{ b.extension_name }}
              </p>
              <p v-if="eligibilityReport?.flagged_map?.[b.id]" class="text-[11px] font-bold text-red-700">
                ⚠ {{ eligibilityReport.flagged_map[b.id].join(' | ') }}
              </p>
              <p class="text-xs text-slate-600">
                ID: {{ b.id_type }} ({{ b.id_number }}) &bull; Dependent: {{ b.dependent_name }}
              </p>
              <div class="flex items-center justify-between pt-1 text-xs font-mono">
                <span>Wage: <b>₱{{ formatMoney(b.wage) }}</b> | PPE: <b>₱{{ formatMoney(b.ppe) }}</b></span>
                <div class="flex gap-2">
                  <button @click="openBeneficiaryModal(b)" class="text-blue-600 font-bold cursor-pointer">Edit</button>
                  <button @click="deleteBeneficiary(b)" class="text-rose-600 font-bold cursor-pointer">Delete</button>
                </div>
              </div>
            </div>
            <div v-if="filteredBeneficiaries.length === 0" class="p-8 text-center text-xs text-slate-400">
              No beneficiaries encoded in this project yet.
            </div>
          </div>

          <!-- Desktop Table (>= sm) -->
          <div class="hidden sm:block overflow-x-auto max-h-[550px]">
            <table class="w-full text-left text-xs border-collapse">
              <thead class="bg-slate-900 text-white sticky top-0 z-10">
                <tr>
                  <th class="py-3 px-4">#</th>
                  <th class="py-3 px-4">Full Name</th>
                  <th class="py-3 px-4">Birthdate / Age</th>
                  <th class="py-3 px-4">Sex</th>
                  <th class="py-3 px-4">Barangay</th>
                  <th class="py-3 px-4">ID Type &amp; No.</th>
                  <th class="py-3 px-4">Dependent</th>
                  <th class="py-3 px-4 text-right">Wage</th>
                  <th class="py-3 px-4 text-right">PPE</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200">
                <tr
                  v-for="(b, idx) in filteredBeneficiaries"
                  :key="b.id"
                  :class="eligibilityReport?.flagged_map?.[b.id] ? 'bg-red-50/80 hover:bg-red-100/70' : 'hover:bg-slate-50'"
                >
                  <td class="py-2.5 px-4 font-mono font-bold text-slate-500">{{ idx + 1 }}</td>
                  <td class="py-2.5 px-4">
                    <div class="font-bold text-slate-900">
                      {{ b.first_name }} {{ b.middle_name }} {{ b.last_name }} {{ b.extension_name }}
                    </div>
                    <div v-if="eligibilityReport?.flagged_map?.[b.id]" class="text-[11px] font-bold text-red-700 mt-0.5">
                      ⚠ {{ eligibilityReport.flagged_map[b.id].join(' | ') }}
                    </div>
                  </td>
                  <td class="py-2.5 px-4 font-mono">{{ b.birthdate }} ({{ b.age }})</td>
                  <td class="py-2.5 px-4">{{ b.sex }}</td>
                  <td class="py-2.5 px-4 font-semibold text-blue-900">{{ b.barangay }}</td>
                  <td class="py-2.5 px-4">{{ b.id_type }}: <span class="font-mono">{{ b.id_number }}</span></td>
                  <td class="py-2.5 px-4">{{ b.dependent_name }}</td>
                  <td class="py-2.5 px-4 text-right font-mono font-bold">₱{{ formatMoney(b.wage) }}</td>
                  <td class="py-2.5 px-4 text-right font-mono font-bold">₱{{ formatMoney(b.ppe) }}</td>
                  <td class="py-2.5 px-4 text-right whitespace-nowrap space-x-2">
                    <button @click="openBeneficiaryModal(b)" class="text-blue-600 hover:underline font-bold cursor-pointer">Edit</button>
                    <button @click="deleteBeneficiary(b)" class="text-rose-600 hover:underline font-bold cursor-pointer">Delete</button>
                  </td>
                </tr>
                <tr v-if="filteredBeneficiaries.length === 0">
                  <td colspan="10" class="py-8 text-center text-slate-400">No beneficiaries encoded in this project yet.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- MODAL 1: CREATE / EDIT PROJECT -->
      <div v-if="showProjectModal" class="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div class="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 my-8">
          <div class="bg-blue-900 text-white px-6 py-4 flex items-center justify-between">
            <h3 class="font-extrabold text-base">{{ editingProjectId ? 'Edit TUPAD Project' : 'Create New TUPAD Project' }}</h3>
            <button @click="showProjectModal = false" class="text-blue-200 hover:text-white font-bold text-xl cursor-pointer">&times;</button>
          </div>

          <form @submit.prevent="saveProject" class="p-6 space-y-4 text-xs sm:text-sm max-h-[82vh] overflow-y-auto">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Project Name *</label>
              <input v-model.trim="projectForm.project_name" type="text" placeholder="e.g. TUPAD 2026 - 2ND DISTRICT OF LEYTE" required class="w-full border border-slate-300 rounded-xl px-3.5 py-2" />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">
                Nature of Work * (Select Multiple: {{ projectForm.nature_of_work.length }} selected)
              </label>
              <div class="border border-slate-300 rounded-xl p-3 max-h-48 overflow-y-auto bg-slate-50 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div v-for="(items, group) in natureOfWorkGroups" :key="group" class="space-y-1">
                  <p class="text-[11px] font-extrabold uppercase text-blue-800">{{ group }}</p>
                  <label v-for="item in items" :key="item" class="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                    <input type="checkbox" :value="item" v-model="projectForm.nature_of_work" class="mt-0.5 rounded text-blue-600" />
                    <span>{{ item }}</span>
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Who can join? (Coverage) *</label>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                <label v-for="o in SCOPE_OPTIONS" :key="o.value"
                       :class="projectForm.location_scope === o.value ? 'border-blue-500 bg-blue-50' : 'border-slate-300'"
                       class="border rounded-xl px-3 py-2 cursor-pointer text-xs">
                  <input type="radio" :value="o.value" v-model="projectForm.location_scope" @change="onScopeChange" class="mr-1.5" />
                  <b>{{ o.label }}</b>
                  <span class="block text-[10px] text-slate-500 mt-0.5">{{ o.hint }}</span>
                </label>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <LocationPicker
                :data="projectForm"
                :keys="{ municipality: 'location', province: 'province', district: 'district' }"
                :hide-municipality="projectForm.location_scope !== 'lgu'"
                :hide-province="projectForm.location_scope === 'region'"
                :hide-district="projectForm.location_scope !== 'lgu'"
                @edit="onProjectLocEdit"
              />
              <div v-if="projectForm.location_scope === 'district'" class="sm:col-span-2">
                <label class="block text-xs font-bold text-slate-700 mb-1">District(s) covered *</label>
                <div v-if="projectDistrictChoices.length" class="flex flex-wrap gap-3 py-1.5">
                  <label v-for="d in projectDistrictChoices" :key="d" class="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                    <input type="checkbox" :checked="selectedProjectDistricts.includes(d)" @change="toggleProjectDistrict(d)" class="rounded text-blue-600" />
                    {{ d }} District
                  </label>
                </div>
                <p v-else class="text-[11px] text-slate-500 py-1.5">Choose a province first.</p>
              </div>
              <p v-if="projectForm.location_scope === 'district'" class="sm:col-span-3 text-[11px] text-slate-500">
                Walk-in beneficiaries can come from any LGU in this province, but only from the ticked district(s).
              </p>
              <p v-if="projectForm.location_scope === 'region'" class="sm:col-span-3 text-[11px] text-slate-500">
                Region VIII (Eastern Visayas): walk-in beneficiaries can come from any province and LGU.
              </p>
              <p v-else-if="projectForm.location_scope === 'province'" class="sm:col-span-3 text-[11px] text-slate-500">
                Walk-in beneficiaries can come from any LGU inside this province.
              </p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Division *</label>
                <select v-model="projectForm.division" required class="w-full border border-slate-300 rounded-xl px-3 py-2">
                  <option v-for="div in divisions" :key="div" :value="div">{{ div }}</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Target No. of Beneficiaries *</label>
                <input v-model.number="projectForm.target_beneficiaries" type="number" min="1" required class="w-full border border-slate-300 rounded-xl px-3 py-2 font-mono font-bold" />
              </div>
              <div>
                <label class="block text-xs font-bold text-amber-800 mb-1">Secret Key (Outsider Access) *</label>
                <div class="flex gap-1.5">
                  <input v-model.trim="projectForm.secret_key" type="text" required class="w-full border border-amber-300 bg-amber-50 rounded-xl px-3 py-2 font-mono font-bold uppercase" />
                  <button type="button" @click="regenerateSecretKey" class="px-2.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold cursor-pointer">New</button>
                </div>
              </div>
            </div>

            <div class="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 space-y-3">
              <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 mb-1">Days *</label>
                  <input v-model.number="projectForm.days" type="number" min="1" required class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-mono" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 mb-1">Daily Wage (₱) *</label>
                  <input v-model.number="projectForm.daily_wage" type="number" step="0.01" required class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-mono" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 mb-1">PPE / Head (₱) *</label>
                  <input v-model.number="projectForm.ppe_rate" type="number" step="0.01" required class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-mono" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-700 mb-1">GSIS / Head (₱) *</label>
                  <input v-model.number="projectForm.gsis_rate" type="number" step="0.01" required class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-mono" />
                </div>
                <div class="col-span-2 sm:col-span-1">
                  <label class="block text-[11px] font-bold text-slate-700 mb-1">ACP Equity (%) *</label>
                  <input v-model.number="projectForm.acp_percentage" type="number" step="0.01" required class="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-mono" />
                </div>
              </div>

              <div class="pt-2 border-t border-blue-200 flex flex-wrap justify-between gap-2 text-xs text-blue-950 font-mono">
                <span>Requested: <b>₱{{ formatMoney(modalTargetPreview.requested) }}</b></span>
                <span>ACP Equity ({{ projectForm.acp_percentage }}%): <b>₱{{ formatMoney(modalTargetPreview.equity) }}</b></span>
                <span>Grand Total: <b>₱{{ formatMoney(modalTargetPreview.total) }}</b></span>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">ADL Number (Optional)</label>
                <input v-model.trim="projectForm.adl_number" type="text" placeholder="e.g. 2026-07-0428" class="w-full border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Period of Coverage (Optional)</label>
                <input v-model.trim="projectForm.period_coverage" type="text" placeholder="e.g. Dec 1 - Dec 10, 2026" class="w-full border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Implementation Quarter</label>
                <select v-model="projectForm.quarter" class="w-full border border-slate-300 rounded-xl px-3 py-2">
                  <option value="Q1">Q1</option>
                  <option value="Q2">Q2</option>
                  <option value="Q3">Q3</option>
                  <option value="Q4">Q4</option>
                </select>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <input id="allow-public" type="checkbox" v-model="projectForm.allow_public_encoding" class="rounded text-blue-600" />
              <label for="allow-public" class="text-xs font-bold text-slate-700">
                Allow Field Office / Non-DOLE encoders to encode using the Secret Key
              </label>
            </div>

            <div class="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button type="button" @click="showProjectModal = false" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer">
                Cancel
              </button>
              <button type="submit" :disabled="submitting" class="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer disabled:opacity-50">
                {{ submitting ? 'Saving...' : 'Save Project' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- MODAL 2: ENCODE / EDIT BENEFICIARY -->
      <div v-if="showBeneficiaryModal" class="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div class="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden border border-slate-200 my-8">
          <div class="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
            <h3 class="font-extrabold text-base">
              {{ editingBeneficiaryId ? 'Edit Beneficiary Record' : 'Encode TUPAD Beneficiary' }}
            </h3>
            <button @click="showBeneficiaryModal = false" class="text-slate-300 hover:text-white font-bold text-xl cursor-pointer">&times;</button>
          </div>

          <form @submit.prevent="saveBeneficiary" class="p-6 space-y-4 text-xs sm:text-sm max-h-[82vh] overflow-y-auto">
            <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">First Name *</label>
                <input v-model.trim="benForm.first_name" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Middle Name</label>
                <input v-model.trim="benForm.middle_name" type="text" class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Last Name *</label>
                <input v-model.trim="benForm.last_name" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Extension (Jr/Sr)</label>
                <input v-model.trim="benForm.extension_name" type="text" class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Birthdate *</label>
                <input v-model="benForm.birthdate" type="date" required class="w-full border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Sex *</label>
                <select v-model="benForm.sex" required class="w-full border border-slate-300 rounded-xl px-3 py-2">
                  <option value="MALE">MALE</option>
                  <option value="FEMALE">FEMALE</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Civil Status *</label>
                <select v-model="benForm.civil_status" required class="w-full border border-slate-300 rounded-xl px-3 py-2">
                  <option value="SINGLE">SINGLE</option>
                  <option value="MARRIED">MARRIED</option>
                  <option value="WIDOW">WIDOW</option>
                  <option value="SEPARATED">SEPARATED</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Occupation</label>
                <input v-model.trim="benForm.occupation" type="text" placeholder="e.g. FARMER, HOUSEWIFE" class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <LocationPicker :data="benForm" :district-choices="allowedDistricts(activeProject)" @edit="onBenLocEdit" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Type of ID *</label>
                <select v-model="benForm.id_type" required class="w-full border border-slate-300 rounded-xl px-3 py-2">
                  <option value="NATIONAL ID">NATIONAL ID</option>
                  <option value="VOTER'S ID">VOTER'S ID</option>
                  <option value="SENIOR ID">SENIOR ID</option>
                  <option value="BARANGAY ID">BARANGAY ID</option>
                  <option value="DRIVER'S LICENSE">DRIVER'S LICENSE</option>
                  <option value="PHILHEALTH">PHILHEALTH</option>
                  <option value="POSTAL ID">POSTAL ID</option>
                  <option value="UMID">UMID</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">ID Number *</label>
                <input v-model.trim="benForm.id_number" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Contact No.</label>
                <input v-model.trim="benForm.contact_number" type="text" placeholder="09XXXXXXXXX" class="w-full border border-slate-300 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">GSIS Dependent Name *</label>
                <input v-model.trim="benForm.dependent_name" type="text" required class="w-full border border-slate-300 rounded-xl px-3 py-2 uppercase" />
              </div>
            </div>

            <div class="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label class="block text-xs font-extrabold text-blue-900 mb-1">Wage Amount (₱) *</label>
                <input v-model.number="benForm.wage" type="number" step="0.01" min="0" required class="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white font-mono font-bold" />
              </div>
              <div>
                <label class="block text-xs font-extrabold text-amber-800 mb-1">PPE Amount (₱) *</label>
                <input v-model.number="benForm.ppe" type="number" step="0.01" min="0" required class="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white font-mono font-bold" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Monthly Income (₱)</label>
                <input v-model.number="benForm.avg_monthly_income" type="number" step="0.01" class="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white font-mono" />
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">4Ps Beneficiary</label>
                <select v-model="benForm.is_4ps" class="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white">
                  <option value="NO">NO</option>
                  <option value="YES">YES</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Skills Training</label>
                <input v-model.trim="benForm.skills_training" type="text" placeholder="NONE / FARMING" class="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white uppercase" />
              </div>
            </div>

            <div class="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button type="button" @click="showBeneficiaryModal = false" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer">
                Cancel
              </button>
              <button type="submit" :disabled="submitting" class="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer disabled:opacity-50">
                {{ submitting ? 'Saving...' : 'Save Beneficiary' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- MODAL 3: EDIT DOCUMENT SIGNATORIES (APPRAISAL, GSIS, COS, WORK PROGRAM, PAYROLL) -->
      <div v-if="showSignatoriesModal" class="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div class="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 my-8">
          <div class="bg-indigo-900 text-white px-6 py-4 flex items-center justify-between">
            <div>
              <h3 class="font-extrabold text-base">Edit Document Signatories</h3>
              <p class="text-[11px] text-indigo-200">Applies to Appraisal, GSIS, Contract of Service, Work Program, and Payroll exports</p>
            </div>
            <button @click="showSignatoriesModal = false" class="text-indigo-200 hover:text-white font-bold text-xl cursor-pointer">&times;</button>
          </div>

          <div class="px-6 pt-4 border-b border-slate-200 flex flex-wrap gap-2 bg-slate-50">
            <button
              type="button"
              v-for="tab in signatoryTabs"
              :key="tab.key"
              @click="activeSignatoryTab = tab.key"
              :class="activeSignatoryTab === tab.key ? 'bg-indigo-700 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'"
              class="px-3.5 py-2 rounded-t-xl text-xs font-bold transition cursor-pointer"
            >
              {{ tab.label }}
            </button>
          </div>

          <form @submit.prevent="saveSignatories" class="p-6 space-y-4 text-xs sm:text-sm max-h-[70vh] overflow-y-auto">
            <!-- TAB 1: APPRAISAL -->
            <div v-if="activeSignatoryTab === 'appraisal'" class="space-y-3">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Reviewed/Evaluated By (Name)</label>
                  <input v-model.trim="signatoryForm.appraisal.reviewed_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.appraisal.reviewed_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Recommending Approval 1 (TSSD Head)</label>
                  <input v-model.trim="signatoryForm.appraisal.tssd_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.appraisal.tssd_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Recommending Approval 2 (Accountant)</label>
                  <input v-model.trim="signatoryForm.appraisal.accountant_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.appraisal.accountant_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Recommending Approval 3 (ARD)</label>
                  <input v-model.trim="signatoryForm.appraisal.ard_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.appraisal.ard_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-blue-50 rounded-xl border border-blue-200">
                <div>
                  <label class="block text-[11px] font-bold text-blue-900 mb-1">Approving Official (Regional Director)</label>
                  <input v-model.trim="signatoryForm.appraisal.rd_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-blue-900 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.appraisal.rd_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>
            </div>

            <!-- TAB 2: GSIS -->
            <div v-if="activeSignatoryTab === 'gsis'" class="space-y-3">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Prepared By (Name)</label>
                  <input v-model.trim="signatoryForm.gsis.prepared_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.gsis.prepared_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Submitted By (Name)</label>
                  <input v-model.trim="signatoryForm.gsis.submitted_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.gsis.submitted_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>
            </div>

            <!-- TAB 3: CONTRACT OF SERVICE (COS) -->
            <div v-if="activeSignatoryTab === 'cos'" class="space-y-3">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-blue-50 rounded-xl border border-blue-200">
                <div>
                  <label class="block text-[11px] font-bold text-blue-900 mb-1">First Party (Regional Director)</label>
                  <input v-model.trim="signatoryForm.cos.rd_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-blue-900 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.cos.rd_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Witness 1 (Authorized Coordinator Name)</label>
                  <input v-model.trim="signatoryForm.cos.coordinator_name" type="text" placeholder="Leave blank if unsigned" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.cos.coordinator_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Witness 2 (Field Office Head)</label>
                  <input v-model.trim="signatoryForm.cos.witness_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.cos.witness_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>
            </div>

            <!-- TAB 4: WORK PROGRAM -->
            <div v-if="activeSignatoryTab === 'work_program'" class="space-y-3">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Prepared By (Name)</label>
                  <input v-model.trim="signatoryForm.work_program.prepared_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.work_program.prepared_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Certified True and Correct By (Name)</label>
                  <input v-model.trim="signatoryForm.work_program.certified_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.work_program.certified_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>
            </div>

            <!-- TAB 5: PAYROLL -->
            <div v-if="activeSignatoryTab === 'payroll'" class="space-y-3">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">1. Certified Correct By (Name)</label>
                  <input v-model.trim="signatoryForm.payroll.certified_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.payroll.certified_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-blue-50 rounded-xl border border-blue-200">
                <div>
                  <label class="block text-[11px] font-bold text-blue-900 mb-1">2. Approved Payable By (Regional Director)</label>
                  <input v-model.trim="signatoryForm.payroll.approved_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-blue-900 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.payroll.approved_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">3. Certified Paid By (Cashier Designate)</label>
                  <input v-model.trim="signatoryForm.payroll.cashier_name" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white uppercase" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Designation</label>
                  <input v-model.trim="signatoryForm.payroll.cashier_desig" type="text" class="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white" />
                </div>
              </div>
            </div>

            <div class="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" @click="showSignatoriesModal = false" class="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer">
                Cancel
              </button>
              <button type="submit" :disabled="submitting" class="px-5 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs cursor-pointer disabled:opacity-50">
                {{ submitting ? 'Saving...' : 'Save All Signatories' }}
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
import WalkInScanReview from '../views/WalkInScanReview.vue'
import BulkWalkInScanReview from '../views/BulkWalkInScanReview.vue'
import { api } from '../stores/auth'
import LocationPicker from '../components/LocationPicker.vue'
import { districtsFor } from '../composables/usePsgc'
import { doleLogo, tupadLogo } from '../utils/logos'

const divisions = ['NLFO', 'WLFO', 'SLFO', 'SFO', 'ESFO', 'NSFO', 'Region']

const natureOfWorkGroups: Record<string, string[]> = {
  'Emergency Response Method': [
    'Street and sidewalk sweeping',
    'Cleaning of public facilities',
    'River/coastal clean-up',
    'Tree planting',
    'Seeding preparation',
    'Reforestation',
    'Planting of mangroves',
    'Planting of bamboo',
    'Crop growing',
    'Vegetable farming that require land preparation',
    'Community vegetable gardening',
    'Assist LGU in the delivery of basic good and services',
    'Disinfection in community areas',
  ],
  'Labor-Intensive Method': [
    'De-clogging of canals and creeks',
    'Debris segregation',
    'Materials recovery',
    'Stockpiling',
    'Clearing during the aftermath of calamity/disaster',
    'Waste management',
  ],
}

const projects = ref<any[]>([])
const loadingProjects = ref(false)
const filterDivision = ref('all')
const projectSearch = ref('')

const activeProject = ref<any | null>(null)
const beneficiaries = ref<any[]>([])
const beneficiarySearch = ref('')
const exportingType = ref('')

const lobUploadInput = ref<HTMLInputElement | null>(null)
const importingLob = ref(false)
const checkingEligibility = ref(false)
const removingAllFlagged = ref(false)
const eligibilityReport = ref<any | null>(null)

// Scan filled walk-in forms (PDF/photo) -> review -> add to LOB
const showScanReview = ref(false)
const showBulkScanReview = ref(false)

const showProjectModal = ref(false)
const editingProjectId = ref<number | null>(null)
const showBeneficiaryModal = ref(false)
const editingBeneficiaryId = ref<number | null>(null)
const submitting = ref(false)

const showSignatoriesModal = ref(false)
const activeSignatoryTab = ref<'appraisal' | 'gsis' | 'cos' | 'work_program' | 'payroll'>('appraisal')

const signatoryTabs = [
  { key: 'appraisal' as const, label: '1. Appraisal' },
  { key: 'gsis' as const, label: '2. GSIS' },
  { key: 'cos' as const, label: '3. Contract (COS)' },
  { key: 'work_program' as const, label: '4. Work Program' },
  { key: 'payroll' as const, label: '5. Payroll' },
]

const signatoryForm = reactive({
  appraisal: {
    reviewed_name: '',
    reviewed_desig: '',
    tssd_name: '',
    tssd_desig: '',
    accountant_name: '',
    accountant_desig: '',
    ard_name: '',
    ard_desig: '',
    rd_name: '',
    rd_desig: '',
  },
  gsis: {
    prepared_name: '',
    prepared_desig: '',
    submitted_name: '',
    submitted_desig: '',
  },
  cos: {
    rd_name: '',
    rd_desig: '',
    coordinator_name: '',
    coordinator_desig: '',
    witness_name: '',
    witness_desig: '',
  },
  work_program: {
    prepared_name: '',
    prepared_desig: '',
    certified_name: '',
    certified_desig: '',
  },
  payroll: {
    certified_name: '',
    certified_desig: '',
    approved_name: '',
    approved_desig: '',
    cashier_name: '',
    cashier_desig: '',
  },
})

const projectForm = reactive({
  project_name: '',
  nature_of_work: [] as string[],
  location_scope: 'lgu' as 'lgu' | 'district' | 'province' | 'region',
  location: '',
  province: 'LEYTE',
  district: '1ST',
  division: 'NLFO',
  target_beneficiaries: 100,
  secret_key: '',
  allow_public_encoding: true,
  days: 10,
  daily_wage: 480,
  ppe_rate: 350,
  gsis_rate: 50,
  acp_percentage: 25,
  adl_number: '',
  period_coverage: '',
  quarter: 'Q4',
})

const SCOPE_OPTIONS = [
  { value: 'lgu', label: 'One LGU', hint: 'One municipality / city only' },
  { value: 'district', label: 'Province + district(s)', hint: 'e.g. Samar, 2nd district only' },
  { value: 'province', label: 'Whole province', hint: 'Any LGU in the chosen province' },
  { value: 'region', label: 'Any LGU in Region VIII', hint: 'Any province and LGU in Eastern Visayas' },
]

// 'lgu' (default) = one municipality, 'province' = any LGU in the province, 'region' = any LGU in Region VIII
const scopeOfProject = (p: any): string => String(p?.location_scope || 'lgu')

const projectDistrictChoices = computed(() => districtsFor(projectForm.province))
const selectedProjectDistricts = computed(() =>
  projectForm.district.split(',').map((d) => d.trim().toUpperCase()).filter(Boolean)
)
const toggleProjectDistrict = (d: string) => {
  const cur = selectedProjectDistricts.value
  const next = cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]
  projectForm.district = projectDistrictChoices.value.filter((x) => next.includes(x)).join(',')
}

// districts a "district" project covers (['2ND']) and the district to pre-fill for walk-ins
const allowedDistricts = (p: any): string[] =>
  scopeOfProject(p) === 'district'
    ? String(p?.district || '').split(',').map((d) => d.trim().toUpperCase()).filter(Boolean)
    : []
const defaultDistrict = (p: any): string => {
  const sc = scopeOfProject(p)
  if (sc === 'lgu') return String(p?.district || '')
  if (sc === 'district') {
    const a = allowedDistricts(p)
    return a.length === 1 ? (a[0] ?? '') : ''
  }
  return ''
}

const onScopeChange = () => {
  if (projectForm.location_scope !== 'lgu') {
    projectForm.location = ''
    projectForm.district = ''
  }
  if (projectForm.location_scope === 'region') projectForm.province = ''
}
const onProjectLocEdit = (key: string, value: string) => {
  ;(projectForm as Record<string, any>)[key] = value
}
const onBenLocEdit = (key: string, value: string) => {
  ;(benForm as Record<string, any>)[key] = value
}

const benForm = reactive({
  first_name: '',
  middle_name: '',
  last_name: '',
  extension_name: '',
  birthdate: '',
  barangay: '',
  city_municipality: '',
  province: '',
  district: '',
  id_type: 'NATIONAL ID',
  id_number: '',
  contact_number: '',
  epayment_account: '',
  is_4ps: 'NO',
  exited_4ps: 'NO',
  occupation: 'LABORER',
  sex: 'MALE',
  civil_status: 'SINGLE',
  avg_monthly_income: 3000,
  dependent_name: '',
  interested_wage_employment: 'YES',
  skills_training: 'NONE',
  wage: 4800,
  ppe: 350,
})

const modalTargetPreview = computed(() => {
  const pax = Number(projectForm.target_beneficiaries) || 0
  const wages = pax * (Number(projectForm.days) || 0) * (Number(projectForm.daily_wage) || 0)
  const ppe = pax * (Number(projectForm.ppe_rate) || 0)
  const gsis = pax * (Number(projectForm.gsis_rate) || 0)
  const requested = wages + ppe + gsis
  const equity = requested * ((Number(projectForm.acp_percentage) || 0) / 100)
  return {
    requested,
    equity,
    total: requested + equity,
  }
})

const filteredProjects = computed(() => {
  return projects.value.filter((p) => {
    if (filterDivision.value !== 'all' && p.division !== filterDivision.value) return false
    if (projectSearch.value) {
      const q = projectSearch.value.toLowerCase()
      const num = q.replace(/^(project\s*)?#?\s*/, '')
      const hay = `${p.project_name} ${p.location} ${p.province} ${p.secret_key} #${p.id}`.toLowerCase()
      const idMatch = /^\d+$/.test(num) && String(p.id) === num
      if (!idMatch && !hay.includes(q)) return false
    }
    return true
  })
})

const filteredBeneficiaries = computed(() => {
  if (!beneficiarySearch.value) return beneficiaries.value
  const q = beneficiarySearch.value.toLowerCase()
  return beneficiaries.value.filter((b) =>
    `${b.first_name} ${b.middle_name} ${b.last_name} ${b.barangay} ${b.id_number}`
      .toLowerCase()
      .includes(q)
  )
})

const regenerateSecretKey = () => {
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase()
  projectForm.secret_key = `${projectForm.division}-${new Date().getFullYear()}-${rand}`
}

const fetchProjects = async () => {
  loadingProjects.value = true
  try {
    const res = await api.get('/projects')
    projects.value = res.data
  } catch (e) {
    console.error(e)
  } finally {
    loadingProjects.value = false
  }
}

const openCreateProjectModal = () => {
  editingProjectId.value = null
  projectForm.project_name = ''
  projectForm.nature_of_work = []
  projectForm.location_scope = 'lgu'
  projectForm.location = ''
  projectForm.province = 'LEYTE'
  projectForm.district = '1ST'
  projectForm.division = 'NLFO'
  projectForm.target_beneficiaries = 100
  projectForm.allow_public_encoding = true
  projectForm.days = 10
  projectForm.daily_wage = 480
  projectForm.ppe_rate = 350
  projectForm.gsis_rate = 50
  projectForm.acp_percentage = 25
  projectForm.adl_number = ''
  projectForm.period_coverage = ''
  projectForm.quarter = 'Q4'
  regenerateSecretKey()
  showProjectModal.value = true
}

const openEditProjectModal = (proj: any) => {
  editingProjectId.value = proj.id
  Object.assign(projectForm, {
    project_name: proj.project_name,
    nature_of_work: [...(proj.nature_of_work || [])],
    location_scope: (proj.location_scope || 'lgu') as 'lgu' | 'district' | 'province' | 'region',
    location: proj.location_scope && proj.location_scope !== 'lgu' ? '' : proj.location,
    province: proj.location_scope === 'region' ? '' : proj.province,
    district: proj.district || '',
    division: proj.division,
    target_beneficiaries: proj.target_beneficiaries,
    secret_key: proj.secret_key,
    allow_public_encoding: Boolean(proj.allow_public_encoding),
    days: proj.days,
    daily_wage: Number(proj.daily_wage),
    ppe_rate: Number(proj.ppe_rate),
    gsis_rate: Number(proj.gsis_rate),
    acp_percentage: Number(proj.acp_percentage),
    adl_number: proj.adl_number || '',
    period_coverage: proj.period_coverage || '',
    quarter: proj.quarter || 'Q4',
  })
  showProjectModal.value = true
}

const saveProject = async () => {
  if (projectForm.nature_of_work.length === 0) {
    Swal.fire('Required', 'Please select at least one Nature of Work.', 'warning')
    return
  }

  if (projectForm.location_scope === 'lgu' && !projectForm.location) {
    Swal.fire('Required', 'Please choose the municipality / city.', 'warning')
    return
  }
  if (projectForm.location_scope !== 'region' && !projectForm.province) {
    Swal.fire('Required', 'Please choose the province.', 'warning')
    return
  }
  if (projectForm.location_scope === 'district' && selectedProjectDistricts.value.length === 0) {
    Swal.fire('Required', 'Please tick at least one district.', 'warning')
    return
  }

  submitting.value = true
  try {
    if (editingProjectId.value) {
      await api.put(`/projects/${editingProjectId.value}`, projectForm)
    } else {
      await api.post('/projects', projectForm)
    }

    showProjectModal.value = false
    await fetchProjects()
    if (activeProject.value && editingProjectId.value === activeProject.value.id) {
      await openProjectWorkspace(activeProject.value.id)
    }

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Project saved!',
      showConfirmButton: false,
      timer: 1600,
    })
  } catch (err: any) {
    Swal.fire('Error', err.response?.data?.message || 'Failed to save project.', 'error')
  } finally {
    submitting.value = false
  }
}

const deleteProject = async (proj: any) => {
  const res = await Swal.fire({
    title: 'Delete Project?',
    text: `Delete "${proj.project_name}" and all ${proj.encoded_count} encoded beneficiaries?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    confirmButtonText: 'Yes, Delete',
  })
  if (!res.isConfirmed) return

  await api.delete(`/projects/${proj.id}`)
  await fetchProjects()
}

const openProjectWorkspace = async (projectId: number) => {
  try {
    const res = await api.get(`/projects/${projectId}`)
    activeProject.value = res.data.project
    beneficiaries.value = res.data.beneficiaries
  } catch (e) {
    Swal.fire('Error', 'Unable to load project details.', 'error')
  }
}

// Jump from a "Project #N" chip (1-year duplicate) to the project list filtered by that number
const searchProjectNumber = async (projectId: number | string) => {
  await closeProjectWorkspace()
  filterDivision.value = 'all'
  projectSearch.value = `#${projectId}`
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const closeProjectWorkspace = async () => {
  activeProject.value = null
  beneficiaries.value = []
  eligibilityReport.value = null
  showScanReview.value = false
  showBulkScanReview.value = false
  await fetchProjects()
}

const openSignatoriesModal = () => {
  if (!activeProject.value?.signatories) return
  if (activeProject.value.signatories.appraisal) {
    Object.assign(signatoryForm.appraisal, activeProject.value.signatories.appraisal)
  }
  if (activeProject.value.signatories.gsis) {
    Object.assign(signatoryForm.gsis, activeProject.value.signatories.gsis)
  }
  if (activeProject.value.signatories.cos) {
    Object.assign(signatoryForm.cos, activeProject.value.signatories.cos)
  }
  if (activeProject.value.signatories.work_program) {
    Object.assign(signatoryForm.work_program, activeProject.value.signatories.work_program)
  }
  if (activeProject.value.signatories.payroll) {
    Object.assign(signatoryForm.payroll, activeProject.value.signatories.payroll)
  }
  activeSignatoryTab.value = 'appraisal'
  showSignatoriesModal.value = true
}

const saveSignatories = async () => {
  if (!activeProject.value) return
  submitting.value = true
  try {
    const res = await api.put(`/projects/${activeProject.value.id}/signatories`, {
      signatories: signatoryForm,
    })
    activeProject.value = res.data.project
    showSignatoriesModal.value = false

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'Signatories saved for all 5 forms!',
      showConfirmButton: false,
      timer: 1800,
    })
  } catch (err: any) {
    Swal.fire('Error', err.response?.data?.message || 'Failed to save signatories.', 'error')
  } finally {
    submitting.value = false
  }
}

const triggerLobUpload = () => {
  lobUploadInput.value?.click()
}

const handleLobUpload = async (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file || !activeProject.value) return

  const formData = new FormData()
  formData.append('lob_file', file)

  importingLob.value = true
  Swal.fire({ title: 'Uploading & Scanning LOB Excel...', allowOutsideClick: false, didOpen: () => Swal.showLoading() })

  try {
    const res = await api.post(`/projects/${activeProject.value.id}/import-lob`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    eligibilityReport.value = res.data.eligibility_report || null
    await openProjectWorkspace(activeProject.value.id)

    const flagged = res.data.eligibility_report?.flagged_count ?? 0
    Swal.fire({
      icon: flagged > 0 ? 'warning' : 'success',
      title: 'LOB Uploaded & Scanned!',
      html: `<p>Imported <b>${res.data.imported}</b> beneficiaries.</p>` +
        (flagged > 0
          ? `<p class="text-xs text-red-700 font-bold mt-1">⚠ ${flagged} flagged (${res.data.eligibility_report.tupad_dupes.length} 1-Yr TUPAD, ${res.data.eligibility_report.officials.length} Officials).</p>`
          : `<p class="text-xs text-emerald-700 font-bold mt-1">✓ All beneficiaries cleared (0 duplicates / 0 officials).</p>`) +
        (res.data.skipped_dupes ? `<p class="text-xs text-amber-700 mt-1">Skipped ${res.data.skipped_dupes} duplicate(s) already in project.</p>` : '') +
        (res.data.skipped_limit ? `<p class="text-xs text-rose-700 mt-1">Skipped ${res.data.skipped_limit} row(s) exceeding target limit.</p>` : ''),
      confirmButtonColor: flagged > 0 ? '#dc2626' : '#059669',
    })
  } catch (err: any) {
    Swal.fire('Upload Failed', err.response?.data?.message || 'Failed to import LOB Excel file.', 'error')
  } finally {
    importingLob.value = false
    target.value = ''
  }
}

const runEligibilityCheck = async () => {
  if (!activeProject.value) return
  checkingEligibility.value = true
  Swal.fire({ title: 'Checking 1-Year TUPAD & Officials...', allowOutsideClick: false, didOpen: () => Swal.showLoading() })

  try {
    const res = await api.post(`/projects/${activeProject.value.id}/check-eligibility`)
    eligibilityReport.value = res.data

    Swal.fire({
      icon: res.data.flagged_count > 0 ? 'warning' : 'success',
      title: 'Eligibility Check Complete',
      html: `<p>Checked <b>${res.data.total_checked}</b> beneficiaries (Cutoff: <b>${res.data.cutoff_date}</b>).</p>
             <p class="mt-1 font-bold ${res.data.flagged_count > 0 ? 'text-red-600' : 'text-emerald-600'}">
               ${res.data.flagged_count} flagged (${res.data.tupad_dupes.length} 1-Yr TUPAD, ${res.data.officials.length} Officials)
             </p>`,
      confirmButtonColor: '#1e3a8a',
    })
  } catch (err: any) {
    Swal.fire('Check Failed', err.response?.data?.message || 'Failed to run eligibility check.', 'error')
  } finally {
    checkingEligibility.value = false
  }
}

const removeFlaggedBeneficiary = async (benId: number, fullName: string) => {
  if (!activeProject.value) return
  const res = await Swal.fire({
    title: 'Remove Flagged Beneficiary?',
    text: `Remove ${fullName} from this project?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    confirmButtonText: 'Yes, Remove',
  })
  if (!res.isConfirmed) return

  await api.delete(`/projects/${activeProject.value.id}/beneficiaries/${benId}`)
  await openProjectWorkspace(activeProject.value.id)
  await runEligibilityCheck()
}

const removeAllFlaggedBeneficiaries = async () => {
  if (!activeProject.value || !eligibilityReport.value?.flagged_map) return

  const ids = Object.keys(eligibilityReport.value.flagged_map)
    .map((id) => Number(id))
    .filter((id) => !Number.isNaN(id))

  if (ids.length === 0) return

  const res = await Swal.fire({
    title: `Remove All ${ids.length} Flagged?`,
    text: 'This will permanently remove all flagged 1-year TUPAD duplicates and Barangay Officials from this project.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#dc2626',
    confirmButtonText: `Yes, Remove All (${ids.length})`,
  })
  if (!res.isConfirmed) return

  removingAllFlagged.value = true
  Swal.fire({ title: 'Removing flagged records...', allowOutsideClick: false, didOpen: () => Swal.showLoading() })

  try {
    const delRes = await api.post(`/projects/${activeProject.value.id}/beneficiaries/bulk-delete`, { ids })
    eligibilityReport.value = null
    await openProjectWorkspace(activeProject.value.id)

    Swal.fire({
      icon: 'success',
      title: 'Flagged Records Removed',
      text: delRes.data.message || `Removed ${ids.length} flagged beneficiary record(s).`,
      confirmButtonColor: '#059669',
    })
  } catch (err: any) {
    Swal.fire('Error', err.response?.data?.message || 'Failed to remove flagged beneficiaries.', 'error')
  } finally {
    removingAllFlagged.value = false
  }
}

const openBeneficiaryModal = (ben: any = null) => {
  if (!activeProject.value) return
  if (ben) {
    editingBeneficiaryId.value = ben.id
    Object.assign(benForm, ben)
  } else {
    editingBeneficiaryId.value = null
    Object.assign(benForm, {
      first_name: '',
      middle_name: '',
      last_name: '',
      extension_name: '',
      birthdate: '',
      barangay: '',
      city_municipality: scopeOfProject(activeProject.value) === 'lgu' ? activeProject.value.location : '',
      province: scopeOfProject(activeProject.value) === 'region' ? '' : activeProject.value.province,
      district: defaultDistrict(activeProject.value),
      id_type: 'NATIONAL ID',
      id_number: '',
      contact_number: '',
      epayment_account: '',
      is_4ps: 'NO',
      exited_4ps: 'NO',
      occupation: 'LABORER',
      sex: 'MALE',
      civil_status: 'SINGLE',
      avg_monthly_income: 3000,
      dependent_name: '',
      interested_wage_employment: 'YES',
      skills_training: 'NONE',
      wage: Number(activeProject.value.days) * Number(activeProject.value.daily_wage),
      ppe: Number(activeProject.value.ppe_rate),
    })
  }
  showBeneficiaryModal.value = true
}

const saveBeneficiary = async () => {
  if (!activeProject.value) return
  submitting.value = true
  try {
    if (editingBeneficiaryId.value) {
      await api.put(
        `/projects/${activeProject.value.id}/beneficiaries/${editingBeneficiaryId.value}`,
        benForm
      )
    } else {
      await api.post(`/projects/${activeProject.value.id}/beneficiaries`, benForm)
    }

    showBeneficiaryModal.value = false
    await openProjectWorkspace(activeProject.value.id)

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: `Encoded (${activeProject.value.encoded_count} / ${activeProject.value.target_beneficiaries})`,
      showConfirmButton: false,
      timer: 1600,
    })
  } catch (err: any) {
    Swal.fire('Blocked', err.response?.data?.message || 'Failed to save beneficiary.', 'error')
  } finally {
    submitting.value = false
  }
}

const deleteBeneficiary = async (ben: any) => {
  if (!activeProject.value) return
  const res = await Swal.fire({
    title: 'Remove Beneficiary?',
    text: `Remove ${ben.first_name} ${ben.last_name} from this project?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    confirmButtonText: 'Remove',
  })
  if (!res.isConfirmed) return

  await api.delete(`/projects/${activeProject.value.id}/beneficiaries/${ben.id}`)
  await openProjectWorkspace(activeProject.value.id)
}

const downloadTemplate = async (type: string, fallbackName: string) => {
  if (!activeProject.value) return
  exportingType.value = type
  try {
    const res = await api.get(`/projects/${activeProject.value.id}/export/${type}`, {
      responseType: 'blob',
    })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `${activeProject.value.project_name}_${fallbackName}`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  } catch (e) {
    Swal.fire('Export Failed', 'Could not generate document template.', 'error')
  } finally {
    exportingType.value = ''
  }
}

const copySecretLink = (proj: any) => {
  const link = `${window.location.origin}/encode-project?key=${encodeURIComponent(proj.secret_key)}`
  navigator.clipboard.writeText(link)
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'success',
    title: `Copied encoding link & key (${proj.secret_key})!`,
    showConfirmButton: false,
    timer: 2000,
  })
}

const formatMoney = (val: number | string) =>
  Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const divisionBadgeClass = (div: string) => {
  switch (div) {
    case 'NLFO': return 'bg-red-600 text-white'
    case 'WLFO': return 'bg-blue-600 text-white'
    case 'SLFO': return 'bg-emerald-600 text-white'
    case 'SFO': return 'bg-slate-200 text-slate-800'
    case 'ESFO': return 'bg-yellow-300 text-slate-900'
    case 'NSFO': return 'bg-fuchsia-600 text-white'
    case 'Region': return 'bg-orange-500 text-white'
    default: return 'bg-slate-700 text-white'
  }
}

// =========================================================================
// SCAN FILLED WALK-IN FORMS (PDF) -> REVIEW -> ADD TO LOB
// =========================================================================

/** Card shortcut: open the project workspace, then the scanner. */
const openScanForProject = async (proj: any) => {
  await openProjectWorkspace(proj.id)
  if (activeProject.value) {
    showScanReview.value = true
  }
}

/** Card shortcut: open the project workspace, then the BULK scanner. */
const openBulkScanForProject = async (proj: any) => {
  await openProjectWorkspace(proj.id)
  if (activeProject.value) {
    showBulkScanReview.value = true
  }
}

/** Called after approved forms are saved into the project's LOB list. */
const onWalkInFormsSaved = async () => {
  if (!activeProject.value) return
  await openProjectWorkspace(activeProject.value.id)
  await runEligibilityCheck()
}

// =========================================================================
// PRINTABLE WALK-IN BENEFICIARY PROFILING FORM (LOB-based, OCR-friendly)
// =========================================================================

const escHtml = (val: any): string =>
  String(val ?? '').replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
    return map[c] ?? c
  })
/** One-letter-per-box comb field. Optional pre-filled text (printed). */
const combBoxes = (count: number, text = ''): string => {
  const chars = String(text || '').toUpperCase().slice(0, count).split('')
  let html = ''
  for (let i = 0; i < count; i++) {
    html += `<span class="bx">${escHtml(chars[i] ?? '')}</span>`
  }
  return `<span class="bxs">${html}</span>`
}

/** Tick-box options (circle the answer by ticking the square). */
const tickOptions = (options: string[]): string =>
  options.map((o) => `<span class="ck"><i class="sq"></i>${escHtml(o)}</span>`).join('')

const formRow = (label: string, content: string, hint = ''): string => `
  <div class="row">
    <div class="lbl">${label}${hint ? `<small>${hint}</small>` : ''}</div>
    <div class="val">${content}</div>
  </div>`

const buildWalkInFormPage = (proj: any, serial: number, prefill: boolean): string => {
  const code = `TUPAD-${proj.id}-${String(serial).padStart(3, '0')}`
  const sc = scopeOfProject(proj)
  // Only pre-print what is fixed for everyone. Any-LGU projects leave the box empty to be written by hand.
  const muni = prefill && sc === 'lgu' ? proj.location : ''
  const prov = prefill && sc !== 'region' ? proj.province : ''
  const dist = prefill ? defaultDistrict(proj) : ''
  const locText =
    sc === 'lgu'
      ? `${proj.location}, ${proj.province}`
      : sc === 'district'
        ? `ANY LGU IN ${proj.province} (${proj.district} DISTRICT)`
        : sc === 'province'
          ? `ANY LGU IN ${proj.province}`
          : 'ANY LGU IN REGION VIII'

  return `
  <section class="page">
    <i class="mk tl"></i><i class="mk tr"></i><i class="mk bl"></i><i class="mk br"></i>

    <header class="hdr">
      <div class="hdr-t">
        <div class="agency">Republic of the Philippines &bull; Department of Labor and Employment &bull; Region VIII</div>
        <div class="title">TUPAD BENEFICIARY PROFILING FORM</div>
        <div class="sub">(LOB Basis &mdash; Walk-in Beneficiary)</div>
      </div>
      <div class="code">FORM CODE<br><b>${escHtml(code)}</b></div>
    </header>

    <div class="proj">
      <div><b>IA / PROJECT:</b> ${escHtml(proj.project_name)}</div>
      <div><b>LOCATION:</b> ${escHtml(locText)}
        &nbsp;&bull;&nbsp; <b>ADL NO.:</b> ${escHtml(proj.adl_number || '—')}</div>
    </div>

    <div class="note">
      <b>INSTRUCTIONS:</b> Use a <b>BLACK ballpen</b>. Write <b>ONE CAPITAL LETTER or NUMBER per box</b>.
      Do not touch the box lines. Leave unused boxes empty. For tick boxes, put a clear <b>X</b> or check inside the square (one only).
      Dates: YYYY / MM / DD. Do not fold or staple this form.
    </div>

    ${formRow('LAST NAME', combBoxes(24))}
    ${formRow('FIRST NAME', combBoxes(24))}
    ${formRow('MIDDLE NAME', combBoxes(24), 'Leave blank if none')}
    ${formRow('EXTENSION NAME', combBoxes(5) + '<span class="hint">&nbsp;JR / SR / III</span>')}

    ${formRow(
      'BIRTHDATE',
      combBoxes(4) + '<span class="sep">/</span>' + combBoxes(2) + '<span class="sep">/</span>' + combBoxes(2) +
      '<span class="hint">&nbsp;YYYY / MM / DD</span>' +
      '<span class="agebox"><b>AGE</b> ' + combBoxes(3) + '</span>'
    )}

    ${formRow('BARANGAY', combBoxes(24), 'Project Location')}
    ${formRow('CITY / MUNICIPALITY', combBoxes(24, muni))}
    ${formRow('PROVINCE', combBoxes(24, prov))}
    ${formRow('DISTRICT', combBoxes(6, dist))}

    ${formRow(
      'TYPE OF ID',
      `<div class="opts">${tickOptions([
        'NATIONAL ID', "VOTER'S ID", 'SENIOR ID', 'BARANGAY ID',
        "DRIVER'S LICENSE", 'PHILHEALTH', 'POSTAL ID', 'UMID', 'OTHERS',
      ])}</div>`
    )}
    ${formRow('ID NUMBER', combBoxes(24), 'Copy exactly as printed on ID')}
    ${formRow('CONTACT NO.', combBoxes(11) + '<span class="hint">&nbsp;09XXXXXXXXX</span>')}
    ${formRow('E-PAYMENT / ACCOUNT NO.', combBoxes(16), 'GCash / Bank No.')}

    ${formRow(
      'TYPE OF BENEFICIARY',
      `<div class="opts">${tickOptions(['UNDEREMPLOYED', 'SELF-EMPLOYED', 'DISPLACED', 'OTHERS'])}</div>`
    )}
    ${formRow(
      '4Ps BENEFICIARY',
      `<div class="opts">${tickOptions(['YES', 'NO'])}</div>
       <span class="agebox"><b>4Ps EXITED</b> <span class="opts">${tickOptions(['YES', 'NO', 'N/A'])}</span></span>`
    )}

    ${formRow('OCCUPATION', combBoxes(24), 'Write N/A if none')}
    ${formRow(
      'SEX',
      `<div class="opts">${tickOptions(['MALE', 'FEMALE'])}</div>`
    )}
    ${formRow(
      'CIVIL STATUS',
      `<div class="opts">${tickOptions(['SINGLE', 'MARRIED', 'WIDOW/ER', 'SEPARATED'])}</div>`
    )}
    ${formRow('AVE. MONTHLY INCOME', '<span class="peso">&#8369;</span>' + combBoxes(7) + '<span class="hint">&nbsp;Numbers only, no comma</span>')}
    ${formRow('NAME OF 1 DEPENDENT', combBoxes(24), 'For GSIS Micro-Insurance')}
    ${formRow(
      'INTERESTED IN WAGE EMPLOYMENT OR SELF-EMPLOYMENT?',
      `<div class="opts">${tickOptions(['YES', 'NO'])}</div>`
    )}
    ${formRow('SKILLS TRAINING NEEDED', combBoxes(24), 'Write NONE if no need')}

    <footer class="ftr">
      <div class="sig">
        <div class="line"></div>
        <div>SIGNATURE OVER PRINTED NAME OF BENEFICIARY</div>
      </div>
      <div class="sig sm">
        <div class="line"></div>
        <div>DATE ACCOMPLISHED (YYYY/MM/DD)</div>
      </div>
      <div class="sig sm">
        <div class="line"></div>
        <div>DOLE / LGU VERIFIER</div>
      </div>
    </footer>
    <div class="foot-note">I certify that the information above is true and correct. &bull; ${escHtml(code)}</div>
  </section>`
}

const WALKIN_FORM_CSS = `
  @page { size: A4 portrait; margin: 8mm; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; color: #000; font-family: Arial, Helvetica, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .page { position: relative; width: 194mm; height: 280mm; padding: 7mm 6mm 4mm 6mm; page-break-after: always; overflow: hidden; }
  .page:last-child { page-break-after: auto; }
  .mk { position: absolute; width: 5mm; height: 5mm; background: #000; }
  .mk.tl { top: 0; left: 0; } .mk.tr { top: 0; right: 0; }
  .mk.bl { bottom: 0; left: 0; } .mk.br { bottom: 0; right: 0; }
  .hdr { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 0.5mm solid #000; padding-bottom: 1.5mm; }
  .hdr-t { text-align: center; flex: 1; }
  .agency { font-size: 6.5pt; letter-spacing: 0.2px; }
  .title { font-size: 13pt; font-weight: 800; margin-top: 0.8mm; }
  .sub { font-size: 7.5pt; margin-top: 0.3mm; }
  .code { font-size: 6.5pt; text-align: right; border: 0.3mm solid #000; padding: 1mm 1.8mm; font-family: "Courier New", monospace; }
  .code b { font-size: 8.5pt; }
  .proj { font-size: 7.5pt; margin: 1.5mm 0; display: flex; justify-content: space-between; gap: 4mm; border-bottom: 0.2mm solid #666; padding-bottom: 1mm; }
  .note { font-size: 6.6pt; border: 0.3mm solid #000; padding: 1.2mm 2mm; margin-bottom: 2mm; background: #f2f2f2; line-height: 1.35; }
  .row { display: flex; align-items: center; margin: 0 0 1.55mm 0; min-height: 7.3mm; }
  .lbl { width: 46mm; font-size: 7.2pt; font-weight: 800; line-height: 1.12; padding-right: 2mm; }
  .lbl small { display: block; font-size: 5.8pt; font-weight: 400; color: #333; }
  .val { flex: 1; display: flex; align-items: center; flex-wrap: wrap; font-size: 7pt; }
  .bxs { display: inline-flex; }
  .bx { display: inline-flex; align-items: center; justify-content: center; width: 5.8mm; height: 7.3mm; border: 0.3mm solid #000; margin-right: -0.3mm; font-family: "Courier New", monospace; font-size: 10.5pt; font-weight: 700; }
  .sep { font-size: 11pt; font-weight: 700; margin: 0 1mm; }
  .hint { font-size: 6pt; color: #333; white-space: nowrap; }
  .agebox { margin-left: 4mm; display: inline-flex; align-items: center; gap: 1.5mm; font-size: 7pt; }
  .peso { font-size: 11pt; font-weight: 700; margin-right: 1.5mm; }
  .opts { display: flex; flex-wrap: wrap; gap: 1.2mm 4mm; }
  .ck { display: inline-flex; align-items: center; gap: 1.3mm; font-size: 7pt; font-weight: 700; white-space: nowrap; }
  .sq { display: inline-block; width: 4.6mm; height: 4.6mm; border: 0.35mm solid #000; }
  .ftr { display: flex; gap: 5mm; margin-top: 4mm; align-items: flex-end; }
  .sig { flex: 2; font-size: 6.3pt; text-align: center; font-weight: 700; }
  .sig.sm { flex: 1; }
  .sig .line { border-bottom: 0.3mm solid #000; height: 9mm; margin-bottom: 0.8mm; }
  .foot-note { font-size: 6pt; text-align: center; margin-top: 2mm; color: #222; }
`

const printWalkInFormDocument = (proj: any, copies: number, prefill: boolean) => {
  const pages: string[] = []
  for (let i = 1; i <= copies; i++) {
    pages.push(buildWalkInFormPage(proj, i, prefill))
  }

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>TUPAD Beneficiary Profiling Form - ${escHtml(proj.project_name)}</title>
<style>${WALKIN_FORM_CSS}</style>
</head>
<body>
${pages.join('\n')}
</body>
</html>`

  const iframe = document.createElement('iframe')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  document.body.appendChild(iframe)

  const doc = iframe.contentDocument || iframe.contentWindow?.document
  if (!doc || !iframe.contentWindow) {
    iframe.remove()
    Swal.fire('Print Failed', 'Unable to open the print preview.', 'error')
    return
  }

  doc.open()
  doc.write(html)
  doc.close()

  const win = iframe.contentWindow
  setTimeout(() => {
    win.focus()
    win.print()
    setTimeout(() => iframe.remove(), 2000)
  }, 400)
}

const openPrintFormDialog = async (proj: any) => {
  if (!proj) return

  const res = await Swal.fire({
    title: 'Print Walk-in Beneficiary Form',
    html: `
      <div style="text-align:left;font-size:13px">
        <p style="margin-bottom:8px"><b>${escHtml(proj.project_name)}</b></p>
        <label style="display:block;font-weight:700;margin-bottom:4px">Number of blank copies (1 page each)</label>
        <input id="pf-copies" type="number" min="1" max="200" value="10"
          style="width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:8px;margin-bottom:12px" />
        <label style="display:flex;gap:8px;align-items:center;cursor:pointer">
          <input id="pf-prefill" type="checkbox" checked />
          <span>Pre-fill Municipality, Province &amp; District from this project (only when they apply to everyone)</span>
        </label>
        <p style="margin-top:10px;color:#64748b;font-size:11px">
          Tip: print on A4 at 100% scale (no "fit to page"), then scan at 300 DPI in black &amp; white or grayscale for best handwriting recognition.
        </p>
      </div>`,
    showCancelButton: true,
    confirmButtonText: '🖨 Print',
    confirmButtonColor: '#0d9488',
    focusConfirm: false,
    preConfirm: () => {
      const copiesEl = document.getElementById('pf-copies') as HTMLInputElement | null
      const prefillEl = document.getElementById('pf-prefill') as HTMLInputElement | null
      const copies = Math.floor(Number(copiesEl?.value || 0))
      if (!copies || copies < 1 || copies > 200) {
        Swal.showValidationMessage('Enter a number of copies between 1 and 200.')
        return false
      }
      return { copies, prefill: Boolean(prefillEl?.checked) }
    },
  })

  if (!res.isConfirmed || !res.value) return
  printWalkInFormDocument(proj, res.value.copies, res.value.prefill)
}

onMounted(fetchProjects)
</script>