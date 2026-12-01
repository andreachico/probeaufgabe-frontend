import { createApp } from 'vue'
import { Quasar, Notify, Dialog } from 'quasar'
import quasarLang from 'quasar/lang/de-DE'
import 'material-icons.css'
import 'quasar/dist/quasar.css'

import App from './App.vue'
import { router } from './router'

createApp(App)
  .use(Quasar, {
    plugins: { Notify, Dialog },
    lang: quasarLang,
    config: {
      brand: { primary: '#e91e63' },
    },
  })
  .use(router)
  .mount('#app')
