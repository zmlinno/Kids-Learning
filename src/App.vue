<template>
  <div id="app">
    <NavBar />
    <router-view/>
    <BackgroundMusic />
  </div>
</template>

<script>
import NavBar from './components/common/NavBar.vue'
import BackgroundMusic from './components/common/BackgroundMusic.vue'

export default {
  name: 'App',
  components: {
    NavBar,
    BackgroundMusic
  }
}
</script>