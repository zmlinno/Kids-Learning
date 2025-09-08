<template>
    <div class = "map-container">
        <h2 class="title">初级关卡地图</h2>
        <div class = "map-grid">
            <router-link
            v-for = "level in 20"
            :key = "level"
            :to="`/word/level1/stages/${level}`"
            class = "map-node"
            >
            🌟 第{{level}}关
            

            </router-link>

            
        </div>
    </div>
        <!-- Map content goes here -->
</template>


<script>
export default
{
    name:'WordMap'
}
</script>


<style scoped>

.map-container
{
    background: linear-gradient(to bottom right,#f0fff0,#e0ffff);
    min-height: 100vh;
    padding: 40px 20px;
    font-family: "幼圆", "Comic Sans MS", sans-serif;
    text-align: center;
}

.map-title
{
    font-size:2.5rem;
    margin-bottom:30px;
    color:#228b22;
    text-shadow:1px 1px 2px #ccc;
}


.map-grid
{
    display: grid;
    grid-template-columns:repeat(auto-fill,minmax(100px,1fr));
    gap:25px;
    max-width:800px;
    margin:0 auto;
}

.map-node
{
    display: flex;
    align-items:center;
    justify-content: center;
    height: 80px;
    background-color: #90ee90;
    border-radius: 20px;
    font-size:1.2rem;
    text-decoration: none;
    color:#fff;
    box-shadow: 3px 3px 5px rgba(0,0,0,0.2);
    transition: transform 0.2s ease;
}

.map-node:hover
{
    transform: scale(1.05);
    background-color: #32cd32;
}
</style>