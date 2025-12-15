import { createApp } from 'vue'
import App from './App.vue'
import { createLogger } from './utils/logger'
import { enablePersistence, setMaxEntries } from './utils/logger'

const log = createLogger('Main')
enablePersistence(true, { maxEntries: 200 })
log.info('starting')

const app = createApp(App)
app.mount('#app')
log.info('mounted')
