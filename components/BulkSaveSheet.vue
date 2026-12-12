<template>
  <Teleport to="body">
    <Transition name="bulk-sheet">
      <div v-if="state.open" class="fixed inset-0 z-[100000] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4" @click.self="onBackdrop">
        <div class="w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]">
          <div class="flex justify-center -mt-1 mb-3 sm:hidden">
            <span class="w-10 h-1 rounded-full bg-gray-300"></span>
          </div>

          <!-- Preparing -->
          <template v-if="state.phase === 'preparing'">
            <div class="flex items-center gap-3 mb-4">
              <div class="w-11 h-11 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Icon name="lucide:loader-2" class="w-5 h-5 animate-spin" />
              </div>
              <div>
                <p class="text-sm font-black text-gray-900">Preparando tus fotos</p>
                <p class="text-xs text-gray-500">{{ state.loaded }} de {{ state.total }} en alta calidad</p>
              </div>
            </div>
            <div class="h-2 rounded-full bg-gray-100 overflow-hidden">
              <div class="h-full bg-emerald-500 transition-all duration-300" :style="{ width: progress + '%' }"></div>
            </div>
            <button class="mt-4 w-full py-3 rounded-2xl text-sm font-bold text-gray-500 hover:bg-gray-50 cursor-pointer" @click="close">
              Cancelar
            </button>
          </template>

          <!-- Ready to save -->
          <template v-else-if="state.phase === 'ready'">
            <div class="flex items-center gap-3 mb-3">
              <div class="w-11 h-11 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Icon name="lucide:images" class="w-5 h-5" />
              </div>
              <div>
                <p class="text-sm font-black text-gray-900">{{ readyCount }} {{ readyCount === 1 ? 'foto lista' : 'fotos listas' }}</p>
                <p class="text-xs text-gray-500">
                  Toca el botón y elige <b>"Guardar imágenes"</b> para guardarlas en tu galería.
                </p>
              </div>
            </div>
            <p v-if="state.failed > 0" class="text-[11px] text-amber-700 bg-amber-50 rounded-xl px-3 py-2 mb-3">
              {{ state.failed }} {{ state.failed === 1 ? 'foto no se pudo preparar' : 'fotos no se pudieron preparar' }}. Puedes descargarlas luego desde tu panel.
            </p>
            <button
              class="w-full py-3.5 rounded-2xl bg-gray-900 hover:bg-black text-white text-sm font-black flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
              @click="saveNextBatch"
            >
              <Icon name="lucide:download" class="w-4 h-4" />
              <span v-if="state.batchCount > 1">Guardar en galería ({{ state.batchIndex + 1 }}/{{ state.batchCount }})</span>
              <span v-else>Guardar en galería</span>
            </button>
            <button class="mt-2 w-full py-3 rounded-2xl text-sm font-bold text-gray-500 hover:bg-gray-50 cursor-pointer" @click="close">
              Cerrar
            </button>
          </template>

          <!-- Done -->
          <template v-else-if="state.phase === 'done'">
            <div class="flex flex-col items-center text-center py-2">
              <div class="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 mb-3">
                <Icon name="lucide:check" class="w-6 h-6" />
              </div>
              <p class="text-sm font-black text-gray-900">¡Listo!</p>
              <p class="text-xs text-gray-500 mb-4">Tus fotos se enviaron a tu galería.</p>
              <button class="w-full py-3 rounded-2xl bg-gray-900 text-white text-sm font-bold cursor-pointer" @click="close">
                Cerrar
              </button>
            </div>
          </template>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue'
import { useBulkPhotoDownload } from '~/composables/useBulkPhotoDownload'

const { state, saveNextBatch, close } = useBulkPhotoDownload()

const progress = computed(() => state.value.total ? Math.round((state.value.loaded / state.value.total) * 100) : 0)
const readyCount = computed(() => state.value.total - state.value.failed)

function onBackdrop() {
  if (state.value.phase !== 'preparing') close()
}
</script>

<style scoped>
.bulk-sheet-enter-active,
.bulk-sheet-leave-active {
  transition: opacity 0.2s ease;
}
.bulk-sheet-enter-active > div,
.bulk-sheet-leave-active > div {
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.bulk-sheet-enter-from,
.bulk-sheet-leave-to {
  opacity: 0;
}
.bulk-sheet-enter-from > div,
.bulk-sheet-leave-to > div {
  transform: translateY(40px);
}
</style>
