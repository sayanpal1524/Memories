<script setup>
import { ref } from 'vue'
import Entry from './Entry.vue'
import { createLogger } from './utils/logger'

const log = createLogger('Gallery')

const images = ref([])
const url = ref('')
const viewerIndex = ref(-1)
const viewerVisible = ref(false)
const STORAGE_KEY = 'gallery-images'

log.info('initialized', { images: images.value.length })

function addFromUrl() {
  if (!url.value) return
  log.info('addFromUrl', url.value)
  images.value.push({ id: Date.now(), src: url.value, title: '' })
  url.value = ''
}

function handleFiles(e) {
  const files = e.target.files
  if (!files) return
  const names = Array.from(files).map(f => f.name)
  log.info('handleFiles', { count: files.length, names })
  for (const file of files) {
    const reader = new FileReader()
    reader.onload = (ev) => {
      log.debug('fileLoaded', { name: file.name })
      images.value.push({ id: Date.now() + Math.random(), src: ev.target.result, title: file.name })
    }
    reader.onerror = (err) => {
      log.error({ msg: 'fileReadError', file: file.name, err })
    }
    reader.readAsDataURL(file)
  }
  // reset input
  e.target.value = null
}

function openViewer(index) {
  log.info('openViewer', { index })
  viewerIndex.value = index
  viewerVisible.value = true
}

function closeViewer() {
  log.info('closeViewer', { index: viewerIndex.value })
  viewerVisible.value = false
}

function next() {
  if (images.value.length === 0) return
  viewerIndex.value = (viewerIndex.value + 1) % images.value.length
  log.info('viewerNext', { index: viewerIndex.value })
}

function prev() {
  if (images.value.length === 0) return
  viewerIndex.value = (viewerIndex.value - 1 + images.value.length) % images.value.length
  log.info('viewerPrev', { index: viewerIndex.value })
}
</script>

<template>
  <div class="gallery-app">
    <header>
      <h1>Memories — Gallery</h1>
      <p>Add images via URL or file upload, then click a thumbnail to view.</p>
    </header>

    <section class="controls">
      <input v-model="url" placeholder="Image URL" />
      <button @click="addFromUrl">Add URL</button>
      <input type="file" accept="image/*" multiple @change="handleFiles" />
    </section>

    <section class="grid">
      <div v-if="images.length === 0" class="empty">No images yet — add one above.</div>
      <div v-for="(img, i) in images" :key="img.id" class="tile" @click="openViewer(i)">
        <img :src="img.src" :alt="img.title || 'image'" />
      </div>
    </section>

    <Entry
      v-if="viewerVisible"
      :image="images[viewerIndex]"
      :index="viewerIndex"
      :total="images.length"
      @close="closeViewer"
      @next="next"
      @prev="prev"
    />
  </div>
</template>

<style scoped>
.gallery-app {
  max-width: 1000px;
  margin: 24px auto;
  padding: 0 16px;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
}
header h1 {
  margin: 0 0 6px 0;
}
.controls {
  display: flex;
  gap: 8px;
  align-items: center;
  margin: 12px 0 18px 0;
}
.controls input[type="file"] { }
.controls input[type="text"], .controls input[type="url"], .controls input:not([type]) {
  padding: 8px;
  flex: 1;
}
.controls button { padding: 8px 12px; }
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
}
.tile {
  background: #f6f6f6;
  border-radius: 6px;
  overflow: hidden;
  min-height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.tile img { width: 100%; height: 100%; object-fit: cover; display: block; }
.empty { color: #666; padding: 28px; text-align: center; grid-column: 1/-1 }
</style>
