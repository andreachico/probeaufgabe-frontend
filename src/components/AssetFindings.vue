<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useQuasar } from 'quasar'
import { api } from 'src/boot/axios'

const props = defineProps<{ assetId: string; severity: string }>()
const { assetId } = props

const $q = useQuasar()
const findings = ref([])
const loading = ref(false)
const selected = ref([])

async function load() {
  loading.value = true
  const res = await api.get('/api/findings?asset=' + assetId)
  findings.value = res.data
  loading.value = false
}

const visible = computed(() => {
  return findings.value
    .sort((a, b) => b.cvss - a.cvss)
    .filter((f) => f.severity == props.severity)
})

onMounted(() => {
  load()
  setInterval(load, 30000)
})

watch(() => props.assetId, load)

async function resolveSelected() {
  for (const f of selected.value) {
    f.status = 'resolved'
    await api.patch('/api/findings/' + f.id, { status: 'resolved' })
  }
  $q.notify('Erledigt')
}
</script>

<template>
  <q-table
    :rows="visible"
    row-key="title"
    selection="multiple"
    v-model:selected="selected"
    :loading="loading"
  >
    <template #body-cell-severity="props">
      <q-td :props="props">
        <q-icon name="circle" :color="props.value === 'critical' ? 'red' : 'grey'" />
      </q-td>
    </template>
    <template #body-cell-description="props">
      <q-td :props="props">
        <div v-html="props.row.description" />
      </q-td>
    </template>
  </q-table>
  <q-btn color="primary" @click="resolveSelected">Alle erledigen</q-btn>
</template>
