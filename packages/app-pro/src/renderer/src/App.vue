<template>

<router-view></router-view>

</template>

<script setup lang="ts" >
import { onMounted } from 'vue'
import { updateLogger } from './utils/loggerManganer';
import { systemIpc } from './ipc/system';

onMounted(() => {
  systemIpc.on('logger', (_, data)=> updateLogger(JSON.parse(data)))
})

</script>

<style scoped>

</style>
