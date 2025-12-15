<script setup>
import { computed, watch, onMounted } from 'vue'
import { createLogger } from './utils/logger'

const log = createLogger('Viewer')

const props = defineProps({
  image: Object,
  index: Number,
  total: Number
})
const emits = defineEmits(['close', 'next', 'prev'])

const visible = computed(() => !!(typeof props.image !== 'undefined' && props.image))

onMounted(() => {
  log.debug('mounted')
})

watch(visible, (v) => {
  if (v) log.info('opened', { index: props.index })
  else log.info('closed')
})

watch(() => props.index, (i) => {
  log.debug('indexChanged', i)
})

function onOverlayClick(e) {
  // close when clicking outside the image
  if (e.target.classList.contains('viewer-overlay')) {
    doClose()
  }
}

function doClose() {
  log.info('closeRequested', { index: props.index })
  emits('close')
}

function doNext() {
  log.info('nextRequested', { index: props.index })
  emits('next')
}

function doPrev() {
  log.info('prevRequested', { index: props.index })
  emits('prev')
}
</script>

<template>
  <div class="viewer-overlay" @click="onOverlayClick">
    <div class="viewer">
      <button class="close" @click="doClose">✕</button>
      <div class="nav left" @click="doPrev">◀</div>
      <div class="content">
        <img v-if="image && image.src" :src="image.src" :alt="image.title || 'image'" />
        <div class="meta">{{ image?.title || '' }}</div>
      </div>
      <div class="nav right" @click="doNext">▶</div>
    </div>
  </div>
</template>

<style scoped>
.viewer-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.viewer {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
  display: flex;
  align-items: center;
}
.viewer .content { max-width: 100%; max-height: 100%; }
.viewer img { max-width: 80vw; max-height: 80vh; display:block; }
.close { position: absolute; top: -10px; right: -10px; background: #fff; border-radius: 50%; border: none; padding: 6px 8px; cursor: pointer }
.nav { color: #fff; font-size: 28px; padding: 12px; cursor: pointer; user-select: none }
.nav.left { margin-right: 8px }
.nav.right { margin-left: 8px }
.meta { color: #fff; text-align: center; margin-top: 8px }
</style>
