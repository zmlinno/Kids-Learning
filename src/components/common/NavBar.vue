<template>
  <div class="navbar" v-if="showNavbar">
    <div class="navbar-content">
      <router-link to="/" class="home-btn">
        🏠 首页
      </router-link>
      
      <button 
        v-if="canGoBack" 
        @click="goBack" 
        class="back-btn"
      >
        ← 返回上一页
      </button>
      
      <div class="navbar-title">
        {{ getPageTitle() }}
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NavBar',
  data() {
    return {
      history: []
    }
  },
  computed: {
    showNavbar() {
      // 在首页不显示导航栏
      return this.$route.path !== '/'
    },
    canGoBack() {
      // 检查是否有历史记录可以返回
      return this.history.length > 0 || window.history.length > 1
    }
  },
  watch: {
    '$route'(to, from) {
      // 记录路由历史
      if (from.path !== '/' && from.path !== to.path) {
        this.history.push(from.path)
      }
    }
  },
  methods: {
    goBack() {
      if (this.history.length > 0) {
        // 如果有记录的历史，返回上一个页面
        const previousPath = this.history.pop()
        this.$router.push(previousPath)
      } else {
        // 否则使用浏览器的后退功能
        window.history.back()
      }
    },
    getPageTitle() {
      const path = this.$route.path
      
      if (path === '/word') {
        return '选择学习等级'
      } else if (path.startsWith('/word/level') && !path.includes('/stage')) {
        const levelId = this.$route.params.levelId
        const level = parseInt(levelId)
        if (level <= 6) return `初级第${level}大关`
        if (level <= 12) return `中级第${level - 6}大关`
        return `高级第${level - 12}大关`
      } else if (path.includes('/stage')) {
        const levelId = this.$route.params.levelId
        const stageId = this.$route.params.stageId
        const level = parseInt(levelId)
        const stage = parseInt(stageId)
        
        let levelName = ''
        if (level <= 6) levelName = `初级第${level}大关`
        else if (level <= 12) levelName = `中级第${level - 6}大关`
        else levelName = `高级第${level - 12}大关`
        
        return `${levelName} - 第${stage}小关`
      } else if (path === '/number') {
        return '数学学习'
      }
      
      return '赫赫学习乐园'
    }
  }
}
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: linear-gradient(135deg, #ff69b4, #ff1493);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 10px 0;
}

.navbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.home-btn, .back-btn {
  padding: 8px 16px;
  border-radius: 20px;
  text-decoration: none;
  font-size: 1rem;
  font-weight: bold;
  transition: all 0.3s ease;
  border: none;
  cursor: pointer;
  font-family: "Comic Sans MS", "幼圆", sans-serif;
}

.home-btn {
  background-color: #fff;
  color: #ff69b4;
}

.home-btn:hover {
  background-color: #f0f0f0;
  transform: scale(1.05);
}

.back-btn {
  background-color: rgba(255, 255, 255, 0.2);
  color: #fff;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.back-btn:hover {
  background-color: rgba(255, 255, 255, 0.3);
  transform: scale(1.05);
}

.navbar-title {
  color: #fff;
  font-size: 1.2rem;
  font-weight: bold;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
  font-family: "Comic Sans MS", "幼圆", sans-serif;
  flex: 1;
  text-align: center;
  margin: 0 20px;
}

/* 为页面内容添加顶部间距，避免被固定导航栏遮挡 */
:global(body) {
  padding-top: 60px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar-content {
    padding: 0 10px;
  }
  
  .home-btn, .back-btn {
    padding: 6px 12px;
    font-size: 0.9rem;
  }
  
  .navbar-title {
    font-size: 1rem;
    margin: 0 10px;
  }
  
  :global(body) {
    padding-top: 50px;
  }
}
</style>
