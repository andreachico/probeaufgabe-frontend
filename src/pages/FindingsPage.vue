<template>
  <q-page padding>
    <div class="row items-center justify-between q-mb-md">
      <div>
        <h1 class="text-h5 q-my-none">Findings</h1>
        <div class="text-caption text-grey-7">
          {{ visibleFindings.length }} von {{ findings.length }} Einträgen
        </div>
      </div>
      <q-btn
        color="primary" icon="done_all" label="Auswahl lösen"
        :disable="loading || !selected.length" @click="resolveSelected"
      />
    </div>

    <div class="row q-col-gutter-sm q-mb-md">
      <div class="col-12 col-md-3">
        <q-input v-model="search" outlined dense clearable label="Volltextsuche">
          <template #prepend><q-icon name="search" /></template>
        </q-input>
      </div>
      <div class="col-6 col-md-2">
        <q-select v-model="severity" outlined dense emit-value map-options label="Severity" :options="severityOptions" />
      </div>
      <div class="col-6 col-md-2">
        <q-select v-model="status" outlined dense emit-value map-options label="Status" :options="statusOptions" />
      </div>
      <div class="col-12 col-md-3">
        <q-select v-model="asset" outlined dense emit-value map-options use-input label="Asset" :options="assetOptions" />
      </div>
      <div class="col-12 col-md-2">
        <q-select v-model="sortBy" outlined dense emit-value map-options label="Sortierung" :options="sortOptions" />
      </div>
    </div>

    <div class="row items-center q-mb-md">
      <q-btn-toggle
        v-model="sortDirection" dense rounded unelevated toggle-color="primary"
        :options="[{ label: 'Aufsteigend', value: 'asc' }, { label: 'Absteigend', value: 'desc' }]"
      />
    </div>

    <q-banner v-if="error" class="bg-negative text-white q-mb-md" rounded>
      {{ error }}
      <template #action><q-btn flat label="Erneut laden" @click="loadFindings" /></template>
    </q-banner>

    <div v-if="loading" class="text-center q-pa-xl">
      <q-spinner size="48px" color="primary" />
      <div class="q-mt-sm">Findings werden geladen…</div>
    </div>

    <div v-else-if="!error && !visibleFindings.length" class="text-center q-pa-xl bg-grey-1 rounded-borders">
      <q-icon name="search_off" size="48px" color="grey-6" />
      <div class="text-h6 q-mt-sm">Keine Findings gefunden</div>
      <div class="text-grey-7">Filter oder Volltextsuche können angepasst werden.</div>
    </div>

    <q-table
      v-if="!loading && !error && visibleFindings.length" v-model:selected="selected"
      class="desktop-table" :rows="visibleFindings" :columns="columns" row-key="id"
      selection="multiple" :rows-per-page-options="[25, 50, 100, 0]"
    >
      <template #body-cell-id="props">
        <q-td :props="props">{{ props.row.id }}</q-td>
      </template>
      <template #body-cell-title="props">
        <q-td :props="props">
          <q-btn
            flat dense no-caps align="left" :label="props.row.title"
            @click="openDetail(props.row, $event)"
          />
        </q-td>
      </template>
      <template #body-cell-cve="props">
        <q-td :props="props">
          {{ props.row.cve || '—' }}
          <q-chip v-if="duplicateIds.has(props.row.id)" dense color="orange-2" text-color="dark">Duplikat</q-chip>
        </q-td>
      </template>
      <template #body-cell-severity="props">
        <q-td :props="props">
          <q-chip dense :color="normalizeSeverity(props.row.severity) === 'critical' ? 'red-2' : 'grey-3'" text-color="dark">
            {{ severityLabel(props.row.severity) }}
          </q-chip>
          <q-icon v-if="hasSeverityMismatch(props.row)" name="warning" color="negative">
            <q-tooltip>
              Widerspruch: CVSS {{ props.row.cvss }} entspricht {{ severityFromCvss(props.row.cvss) }};
              das Scanner-Label lautet {{ normalizeSeverity(props.row.severity) }}.
            </q-tooltip>
          </q-icon>
        </q-td>
      </template>
      <template #body-cell-cvss="props">
        <q-td :props="props"><strong>{{ props.row.cvss.toFixed(1) }}</strong></q-td>
      </template>
      <template #body-cell-hostname="props">
        <q-td :props="props">{{ props.row.asset.hostname || '—' }}</q-td>
      </template>
      <template #body-cell-ip="props">
        <q-td :props="props">{{ props.row.asset.ip }}</q-td>
      </template>
      <template #body-cell-firstSeen="props">
        <q-td :props="props">{{ formatTimestamp(props.row.firstSeen) }}</q-td>
      </template>
      <template #body-cell-lastSeen="props">
        <q-td :props="props">{{ formatTimestamp(props.row.lastSeen) }}</q-td>
      </template>
      <template #body-cell-status="props">
        <q-td :props="props">{{ statusLabel(props.row.status) }}</q-td>
      </template>
    </q-table>

    <div v-if="!loading && !error && visibleFindings.length" class="mobile-list">
      <q-card v-for="finding in visibleFindings" :key="finding.id" class="q-mb-sm" bordered>
        <q-card-section>
          <div class="row items-start no-wrap">
            <q-checkbox v-model="selected" :val="finding" />
            <div class="col">
              <q-btn
                flat dense no-caps align="left" class="full-width text-left"
                :label="finding.title" @click="openDetail(finding, $event)"
              />
              <div class="text-caption">{{ finding.cve || 'Keine CVE' }} · {{ assetLabel(finding) }}</div>
            </div>
          </div>
          <div class="row items-center q-gutter-xs q-mt-sm">
            <q-chip dense>{{ severityLabel(finding.severity) }}</q-chip>
            <strong>CVSS {{ finding.cvss.toFixed(1) }}</strong>
            <q-chip dense>{{ statusLabel(finding.status) }}</q-chip>
            <q-icon v-if="hasSeverityMismatch(finding)" name="warning" color="negative">
              <q-tooltip>CVSS {{ finding.cvss }} widerspricht dem Label {{ normalizeSeverity(finding.severity) }}</q-tooltip>
            </q-icon>
            <q-chip v-if="duplicateIds.has(finding.id)" dense color="orange-2">Duplikat</q-chip>
          </div>
        </q-card-section>
      </q-card>
    </div>

    <q-dialog v-model="detailOpen" @before-hide="closeDetail">
      <q-card v-if="detail" style="width: 760px; max-width: 95vw">
        <q-card-section class="row items-center justify-between">
          <div>
            <div class="text-h6">{{ detail.title }}</div>
            <div class="text-caption">{{ detail.cve || 'Keine CVE' }} · {{ detail.id }}</div>
          </div>
          <q-btn icon="close" flat round aria-label="Detailansicht schließen" @click="closeDetail" />
        </q-card-section>
        <q-separator />
        <q-card-section>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6"><strong>Asset:</strong> {{ assetLabel(detail) }} ({{ detail.asset.ip }})</div>
            <div class="col-6"><strong>Severity:</strong> {{ severityLabel(detail.severity) }}</div>
            <div class="col-6"><strong>CVSS:</strong> {{ detail.cvss.toFixed(1) }}</div>
            <div class="col-6"><strong>Erkannt:</strong> {{ formatTimestamp(detail.firstSeen) }}</div>
            <div class="col-6"><strong>Zuletzt gesehen:</strong> {{ formatTimestamp(detail.lastSeen) }}</div>
          </div>
          <q-banner v-if="hasSeverityMismatch(detail)" class="bg-negative text-white q-mt-md" rounded>
            Widerspruch: CVSS {{ detail.cvss }} ergibt „{{ severityFromCvss(detail.cvss) }}“,
            aber das Scanner-Label lautet „{{ normalizeSeverity(detail.severity) }}“.
          </q-banner>
          <div class="q-mt-md">
            <strong>Beschreibung</strong>
            <!-- eslint-disable-next-line vue/no-v-html -- Scanner HTML is sanitized in sanitizeScannerHtml(). -->
            <div class="scanner-description q-mt-sm" v-html="sanitizeScannerHtml(detail.description)" />
          </div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn
            v-if="detail.status === 'open'" flat color="primary" label="Quittieren"
            @click="updateStatus(detail, 'acknowledged')"
          />
          <q-btn
            v-if="detail.status !== 'resolved'" color="primary" label="Als gelöst markieren"
            @click="updateStatus(detail, 'resolved')"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { api } from 'src/boot/axios'
import type { FindingStatus, RawFinding } from 'src/types/finding'
import {
  assetLabel,
  formatTimestamp,
  hasSeverityMismatch,
  markDuplicateIds,
  normalizeSeverity,
  sanitizeScannerHtml,
  severityFromCvss,
  timestampToMillis,
  type Severity,
} from 'src/utils/findings'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()

const findings = ref<RawFinding[]>([])
const loading = ref(false)
const error = ref('')
const search = ref('')
const severity = ref<'all' | Severity>('all')
const status = ref<'all' | FindingStatus>('all')
const asset = ref('all')
const sortBy = ref<'cvss' | 'severity' | 'asset' | 'title' | 'lastSeen'>('cvss')
const sortDirection = ref<'asc' | 'desc'>('desc')
const selected = ref<RawFinding[]>([])
const detailOpen = ref(false)
const detail = ref<RawFinding | null>(null)
const detailOpener = ref<HTMLElement | null>(null)

const severityOptions = [
  { label: 'Alle', value: 'all' },
  { label: 'Kritisch', value: 'critical' },
  { label: 'High', value: 'high' },
  { label: 'Medium', value: 'medium' },
  { label: 'Low', value: 'low' },
  { label: 'Info', value: 'info' },
]

const statusOptions = [
  { label: 'Alle', value: 'all' },
  { label: 'Offen', value: 'open' },
  { label: 'Quittiert', value: 'acknowledged' },
  { label: 'Gelöst', value: 'resolved' },
]

const sortOptions = [
  { label: 'CVSS', value: 'cvss' },
  { label: 'Severity', value: 'severity' },
  { label: 'Asset', value: 'asset' },
  { label: 'Titel', value: 'title' },
  { label: 'Zuletzt gesehen', value: 'lastSeen' },
]

async function loadFindings() {
  loading.value = true
  error.value = ''
  try {
    const response = await api.get<RawFinding[]>('/api/findings')
    findings.value = response.data
  } catch {
    error.value = 'Die Findings konnten nicht geladen werden. Bitte erneut versuchen.'
  } finally {
    loading.value = false
  }
}

const assetOptions = computed(() => {
  const labels = [...new Set(findings.value.map(assetLabel))]
    .sort((a, b) => a.localeCompare(b, 'de'))
  return [
    { label: 'Alle Assets', value: 'all' },
    ...labels.map((label) => ({ label, value: label })),
  ]
})

const duplicateIds = computed(() => markDuplicateIds(findings.value))

const visibleFindings = computed(() => {
  const query = search.value.trim().toLowerCase()

  const visible = findings.value.filter((finding) => {
    const searchable = [
      finding.id,
      finding.cve,
      finding.title,
      finding.description,
      finding.asset.hostname,
      finding.asset.ip,
    ].some((value) => String(value || '').toLowerCase().includes(query))

    return (!query || searchable)
      && (severity.value === 'all' || normalizeSeverity(finding.severity) === severity.value)
      && (status.value === 'all' || finding.status === status.value)
      && (asset.value === 'all' || assetLabel(finding) === asset.value)
  })

  return [...visible].sort((a, b) => {
    let comparison: number
    if (sortBy.value === 'cvss') comparison = a.cvss - b.cvss
    else if (sortBy.value === 'severity') {
      const rank: Record<Severity, number> = { critical: 5, high: 4, medium: 3, low: 2, info: 1 }
      comparison = rank[normalizeSeverity(a.severity)] - rank[normalizeSeverity(b.severity)]
    } else if (sortBy.value === 'asset') comparison = assetLabel(a).localeCompare(assetLabel(b), 'de')
    else if (sortBy.value === 'lastSeen') comparison = timestampToMillis(a.lastSeen) - timestampToMillis(b.lastSeen)
    else comparison = a.title.localeCompare(b.title, 'de')

    return sortDirection.value === 'asc' ? comparison : -comparison
  })
})

const columns = [
  { name: 'id', label: 'ID', field: 'id', align: 'left' as const },
  { name: 'title', label: 'Titel', field: 'title', align: 'left' as const },
  { name: 'cve', label: 'CVE', field: 'cve', align: 'left' as const },
  { name: 'severity', label: 'Severity', field: 'severity', align: 'left' as const },
  { name: 'cvss', label: 'CVSS', field: 'cvss', align: 'left' as const },
  { name: 'hostname', label: 'Hostname', align: 'left' as const },
  { name: 'ip', label: 'IP', field: (row: RawFinding) => row.asset.ip, align: 'left' as const },
  { name: 'firstSeen', label: 'Erkannt', align: 'left' as const },
  { name: 'lastSeen', label: 'Zuletzt gesehen', align: 'left' as const },
  { name: 'status', label: 'Status', field: 'status', align: 'left' as const },
]

function applyUrlState() {
  search.value = String(route.query.q || '')
  const severityQuery = String(route.query.severity || 'all')
  severity.value = ['all', 'critical', 'high', 'medium', 'low', 'info'].includes(severityQuery)
    ? severityQuery as 'all' | Severity
    : 'all'
  const statusQuery = String(route.query.status || 'all')
  status.value = ['all', 'open', 'acknowledged', 'resolved'].includes(statusQuery)
    ? statusQuery as 'all' | FindingStatus
    : 'all'
  asset.value = String(route.query.asset || 'all')
  const sortQuery = String(route.query.sort || 'cvss')
  sortBy.value = ['cvss', 'severity', 'asset', 'title', 'lastSeen'].includes(sortQuery)
    ? sortQuery as typeof sortBy.value
    : 'cvss'
  sortDirection.value = route.query.direction === 'asc' ? 'asc' : 'desc'
}

let syncingUrl = false
async function updateUrl() {
  if (syncingUrl) return
  await router.replace({
    query: {
      q: search.value || undefined,
      severity: severity.value === 'all' ? undefined : severity.value,
      status: status.value === 'all' ? undefined : status.value,
      asset: asset.value === 'all' ? undefined : asset.value,
      sort: sortBy.value === 'cvss' ? undefined : sortBy.value,
      direction: sortDirection.value === 'desc' ? undefined : 'asc',
    },
  })
}

watch([search, severity, status, asset, sortBy, sortDirection], updateUrl)
watch(() => route.query, () => {
  syncingUrl = true
  applyUrlState()
  queueMicrotask(() => { syncingUrl = false })
})

function severityLabel(value: string): string {
  const labels: Record<Severity, string> = {
    critical: 'Kritisch', high: 'High', medium: 'Medium', low: 'Low', info: 'Info',
  }
  return labels[normalizeSeverity(value)]
}

function statusLabel(value: FindingStatus): string {
  const labels: Record<FindingStatus, string> = {
    open: 'Offen', acknowledged: 'Quittiert', resolved: 'Gelöst',
  }
  return labels[value]
}

function openDetail(finding: RawFinding, event: Event) {
  detailOpener.value = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
  detail.value = finding
  detailOpen.value = true
}

function closeDetail() {
  detailOpen.value = false
  requestAnimationFrame(() => detailOpener.value?.focus())
}

async function updateStatus(finding: RawFinding, nextStatus: FindingStatus) {
  try {
    const response = await api.patch<RawFinding>(
      `/api/findings/${encodeURIComponent(finding.id)}`,
      { status: nextStatus },
    )
    const index = findings.value.findIndex((item) => item.id === finding.id)
    if (index >= 0) findings.value[index] = response.data
    if (detail.value?.id === finding.id) detail.value = response.data
    $q.notify({ type: 'positive', message: `Status auf „${statusLabel(nextStatus)}“ geändert.` })
  } catch {
    $q.notify({ type: 'negative', message: 'Der Status konnte nicht geändert werden.' })
  }
}

async function resolveSelected() {
  if (!selected.value.length) {
    $q.notify({ type: 'warning', message: 'Bitte mindestens ein Finding markieren.' })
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
    message: changed
      ? `${changed} von ${results.length} Findings als gelöst markiert.`
      : 'Keine Statusänderung konnte gespeichert werden.',
  })
}

onMounted(() => {
  applyUrlState()
  loadFindings()
})
</script>

<style scoped>
.mobile-list { display: none; }
.scanner-description :deep(a) { color: #e91e68; }
@media (max-width: 700px) {
  .desktop-table { display: none; }
  .mobile-list { display: block; }
}
</style>
