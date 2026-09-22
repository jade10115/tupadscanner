<template>
  <AuthenticatedLayout>
    <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      
      <!-- Analytics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div class="bg-blue-100 p-6 rounded-lg shadow border border-blue-200">
          <h3 class="font-bold text-blue-800 text-lg">Male Availments</h3>
          <p class="text-sm mt-2">Yearly: <span class="font-bold">{{ stats.male_yearly }}</span></p>
          <p class="text-sm">Quarterly: <span class="font-bold">{{ stats.male_quarterly }}</span></p>
        </div>
        <div class="bg-pink-100 p-6 rounded-lg shadow border border-pink-200">
          <h3 class="font-bold text-pink-800 text-lg">Female Availments</h3>
          <p class="text-sm mt-2">Yearly: <span class="font-bold">{{ stats.female_yearly }}</span></p>
          <p class="text-sm">Quarterly: <span class="font-bold">{{ stats.female_quarterly }}</span></p>
        </div>
        <div class="bg-green-100 p-6 rounded-lg shadow border border-green-200">
          <h3 class="font-bold text-green-800 text-lg">Senior Citizens</h3>
          <p class="text-sm mt-2">Total Availments: <span class="font-bold">{{ stats.seniors }}</span></p>
        </div>
      </div>

      <!-- Scanner Form -->
      <div class="bg-white shadow rounded-lg p-6 mb-8">
        <h2 class="text-xl font-bold mb-4">LOB Dual Scanner</h2>
        <form @submit.prevent="submitScan" class="flex flex-col md:flex-row gap-4 items-end">
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700">TUPAD Start Date</label>
            <input type="date" v-model="form.start_date" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm" required>
          </div>
          <div class="w-full">
            <label class="block text-sm font-medium text-gray-700">Upload LOB (Excel)</label>
            <input type="file" @change="e => form.lob_file = e.target.files[0]" class="mt-1 block w-full text-sm" accept=".xls,.xlsx" required>
          </div>
          <button type="submit" class="bg-gray-900 text-white px-6 py-2 rounded-md hover:bg-gray-800 transition" :disabled="form.processing">
            {{ form.processing ? 'Scanning...' : 'Scan & Save' }}
          </button>
        </form>
      </div>

      <!-- Match Results -->
      <div v-if="$page.props.flash.results">
        <!-- TUPAD 1-Year Restriction Table -->
        <div class="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
          <h3 class="font-bold text-red-700 mb-2">Restricted TUPAD Beneficiaries (Claimed < 1 Year)</h3>
          <table class="w-full text-sm text-left">
            <tr v-for="match in $page.props.flash.results.tupad_dupes_hard" :key="match.id">
              <td class="py-1">🔴 HARD MATCH: {{ match.first_name }} {{ match.last_name }}</td>
              <td class="py-1">Last Claimed: {{ match.start_date }}</td>
            </tr>
          </table>
        </div>

        <!-- Barangay Official Hit Table -->
        <div class="bg-yellow-50 border-l-4 border-yellow-500 p-4">
          <h3 class="font-bold text-yellow-700 mb-2">Detected Barangay Officials</h3>
          <table class="w-full text-sm text-left">
            <tr v-for="official in $page.props.flash.results.officials_hard" :key="official.id">
              <td class="py-1">⚠️ HARD MATCH: {{ official.first_name }} {{ official.last_name }}</td>
              <td class="py-1">{{ official.position }}, {{ official.barangay }}</td>
            </tr>
          </table>
        </div>
      </div>

    </div>
  </AuthenticatedLayout>
</template>

<script setup>
import { useForm, usePage } from '.inertiajs/vue3';
import AuthenticatedLayout from './Layouts/AuthenticatedLayout.vue';

const props = defineProps({ stats: Object });
const form = useForm({ start_date: '', lob_file: null });

const submitScan = () => {
    form.post(route('scan.lob'), {
        preserveScroll: true,
        onSuccess: () => form.reset('lob_file')
    });
};
</script>