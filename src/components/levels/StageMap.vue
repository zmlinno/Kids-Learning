<template>
    <div class="map-container">
        <h2 class="title">{{ getLevelTitle() }}</h2>
        <div class="map-grid">
            <router-link
                v-for="stage in 6"
                :key="stage"
                :to="`/word/level${levelId}/stage${stage}`"
                class="map-node"
                :class="{ 'completed': isStageCompleted(stage) }"
            >
                🌟 第{{ stage }}关
            </router-link>
        </div>
        <div class="back-button">
            <router-link to="/word" class="back-btn">
                ← 返回关卡选择
            </router-link>
        </div>
    </div>
</template>

<script>
export default {
    name: 'StageMap',
    data() {
        return {
            levelId: 1,
            completedStages: [] // 可以从本地存储或服务器获取已完成的关卡
        }
    },
    created() {
        this.levelId = this.$route.params.levelId;
        this.loadCompletedStages();
    },
    watch: {
        '$route.params.levelId'(newVal) {
            this.levelId = newVal;
            this.loadCompletedStages();
        }
    },
    methods: {
        getLevelTitle() {
            const level = parseInt(this.levelId);
            if (level <= 6) return `初级第${level}大关 - 关卡地图`;
            if (level <= 12) return `中级第${level - 6}大关 - 关卡地图`;
            return `高级第${level - 12}大关 - 关卡地图`;
        },
        isStageCompleted(stage) {
            return this.completedStages.includes(`${this.levelId}-${stage}`);
        },
        loadCompletedStages() {
            // 从本地存储加载已完成的关卡
            const saved = localStorage.getItem('completedStages');
            this.completedStages = saved ? JSON.parse(saved) : [];
        }
    }
}
</script>

<style scoped>
.map-container {
    background: linear-gradient(to bottom right, #f0fff0, #e0ffff);
    min-height: 100vh;
    padding: 100px 20px 40px 20px; /* 顶部留出导航栏空间 */
    font-family: "幼圆", "Comic Sans MS", sans-serif;
    text-align: center;
}

.title {
    font-size: 2.5rem;
    margin-bottom: 30px;
    color: #228b22;
    text-shadow: 1px 1px 2px #ccc;
}

.map-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 25px;
    max-width: 600px;
    margin: 0 auto 40px;
}

.map-node {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100px;
    background-color: #90ee90;
    border-radius: 20px;
    font-size: 1.2rem;
    text-decoration: none;
    color: #fff;
    box-shadow: 3px 3px 5px rgba(0, 0, 0, 0.2);
    transition: transform 0.2s ease;
}

.map-node:hover {
    transform: scale(1.05);
    background-color: #32cd32;
}

.map-node.completed {
    background-color: #ffd700;
    color: #333;
}

.back-button {
    margin-top: 30px;
}

.back-btn {
    padding: 15px 30px;
    background-color: #ff69b4;
    color: white;
    text-decoration: none;
    border-radius: 15px;
    font-size: 1.2rem;
    transition: background-color 0.2s ease;
}

.back-btn:hover {
    background-color: #ff1493;
}
</style>