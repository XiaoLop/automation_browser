import { createWebHashHistory, createRouter } from 'vue-router'
import Home from '@/views/Home/index.vue'


export default createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      component: Home
    }
  ]
})
