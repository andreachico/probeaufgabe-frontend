<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { api } from 'src/boot/axios'
import type { RawFinding } from 'src/types/finding'
import { normalizeSeverity, sanitizeScannerHtml } from 'src/utils/findings'

const props = defineProps<{ assetId: string; severity: string }>()

const $q = useQuasar()
const findings = ref<RawFinding[]>([])
const loading = ref(false)
const error = ref('')
const selected = ref<RawFinding[]>([])
let refreshTimer: number | undefined
let latestAssetId = props.assetId

async function load() {
  const requestedAssetId = props.assetId
  latestAssetId = requestedAssetId
  loading.value = true
  error.value = ''

  try {
    const response = await api.get<RawFinding[]>('/api/findings', {
      params: { asset: requestedAssetId },
    })
    if (latestAssetId === requestedAssetId) {
      findings.value = response.data
    }
  } catch {
    if (latestAssetId === requestedAssetId) {
      error.value = 'Die Findings konnten nicht geladen werden.'
    }
  } finally {
    if (latestAssetId === requestedAssetId) {
      loading.value = false
    }
  }
}

const visible = computed(() => [...findings.value]
  .filter((finding) => normalizeSeverity(finding.severity) === normalizeSeverity(props.severity))
  .sort((a, b) => b.cvss - a.cvss))

async function resolveSelected() {
  if (!selected.value.length) {
    $q.notify({ type: 'warning', message: 'Bitte mindestens ein Finding auswählen.' })
    return
  }

  const requests = selected.value.map((finding) => api.patch<RawFinding>(
    `/api/findings/${encodeURIComponent(finding.id)}`,
    { status: 'resolved' },
  ))

  const results = await Promise.allSettled(requests)
  let changed = 0

  results.forEach((result, index) => {
    if (result.status !== 'fulfilled') return

    const finding = selected.value[index]
    if (!finding) return

    const findingIndex = findings.value.findIndex((item) => item.id === finding.id)
    if (findingIndex >= 0) findings.value[findingIndex] = result.value.data
    changed += 1
  })

  selected.value = []
  $q.notify({
    type: changed ? 'positive' : 'negative',
    message: `${changed} von ${results.length} Findings als gelöst markiert.`,
  })
}

watch(() => props.assetId, load)

onMounted(() => {
  load()
  refreshTimer = window.setInterval(load, 30000)
})

onBeforeUnmount(() => {
  if (refreshTimer !== undefined) window.clearInterval(refreshTimer)
})
</script>

<template>
  <div>
    <q-banner v-if="error" class="bg-negative text-white q-mb-md" rounded>
      {{ error }}
      <template #action>
        <q-btn flat label="Erneut laden" @click="load" />
      </template>
    </q-banner>

    <q-table
      v-model:selected="selected"
      :rows="visible"
      row-key="id"
      selection="multiple"
      :loading="loading"
    >
      <template #body-cell-severity="slotProps">
        <q-td :props="slotProps">
          <q-icon
            name="circle"
            :color="normalizeSeverity(slotProps.row.severity) === 'critical' ? 'red' : 'grey'"
          />
          {{ normalizeSeverity(slotProps.row.severity) }}
        </q-td>
      </template>

      <template #body-cell-description="slotProps">
        <q-td :props="slotProps">
          <!-- eslint-disable-next-line vue/no-v-html -- Scanner HTML is sanitized in sanitizeScannerHtml(). -->
          <div v-html="sanitizeScannerHtml(slotProps.row.description)" />
        </q-td>
      </template>
    </q-table>

    <q-btn
      class="q-mt-md"
      color="primary"
      :disable="loading || !selected.length"
      @click="resolveSelected"
    >
      Ausgewählte erledigen
    </q-btn>
  </div>
</template>
