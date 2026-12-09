import { createWebHashHistory, createRouter } from 'vue-router'
import Script from '@/views/Script.vue'
import Logger from '@/views/Logger.vue'


export default createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      component: Script
    },
    {
      path: '/logger',
      component: Logger
    }
  ]
})
