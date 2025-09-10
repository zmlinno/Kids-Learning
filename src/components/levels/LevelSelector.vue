<template>
    <div class="level-container">
        <h2 class="title">选择学习等级</h2>
        <div class="level-buttons">
            <router-link 
                v-for="level in totalLevels" 
                :key="level"
                :to="`/word/level${level}`" 
                class="level-btn"
                :class="getLevelClass(level)"
            >
                {{ getLevelIcon(level) }} {{ getLevelName(level) }}
            </router-link>
        </div>
    </div>
</template>

<script>
export default {
    name: 'LevelSelector',
    data() {
        return {
            totalLevels: 20
        }
    },
    methods: {
        getLevelClass(level) {
            if (level <= 6) return 'beginner';
            if (level <= 12) return 'intermediate';
            return 'advanced';
        },
        getLevelIcon(level) {
            if (level <= 6) return '🌱';
            if (level <= 12) return '🌿';
            return '🌳';
        },
        getLevelName(level) {
            if (level <= 6) return `初级 ${level}`;
            if (level <= 12) return `中级 ${level - 6}`;
            return `高级 ${level - 12}`;
        }
    }
}
</script>

<style scoped>
.level-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    background: linear-gradient(to bottom right, #fff5e1, #ffe0f0);
    font-family: "Comic Sans MS", "幼圆", sans-serif;
    padding: 80px 20px 20px 20px; /* 顶部留出导航栏空间 */
}

.title {
    font-size: 2.5rem;
    margin-bottom: 40px;
    color: #ff69b4;
    text-shadow: 1px 1px 2px #aaa;
}

.level-buttons {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
    max-width: 1200px;
    width: 100%;
}

.level-btn {
    padding: 25px 40px;
    font-size: 1.5rem;
    border-radius: 20px;
    text-decoration: none;
    color: white;
    box-shadow: 3px 3px 6px rgba(0, 0, 0, 0.2);
    transition: transform 0.2s ease;
    text-align: center;
}

.level-btn:hover {
    transform: scale(1.05);
}

.beginner {
    background-color: #90ee90;
}

.intermediate {
    background-color: #ffa500;
}

.advanced {
    background-color: #4682b4;
}
</style>