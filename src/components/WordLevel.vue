<template>
    <div class = "level-container">
        <h2 class = "title">选择学习等级</h2>
        <div class = "level-buttons">
                <router-link to="/word/level1" class="level-btn beginner">🌱 初级</router-link>
                <router-link to="/word/level2" class="level-btn intermediate">🌿 中级</router-link>
                <router-link to="/word/level3" class="level-btn advanced">🌳 高级</router-link>
        </div>
        
    </div>
</template>


<script>
export default
{
    name:'WordLevel'
}
</script>


<style scoped>
.level-container
{
    display: flex;
    flex-direction:column;
    align-items:center;
    justify-content: center;
    min-height: 100vh;
    background: linear-gradient(to bottom right,#fff5e1,#ffe0f0);
    font-family: "Comic Sans MS", "幼圆", sans-serif;
}


.title
{
    font-size:2.5rem;
    margin-bottom:40px;
    color:#ff69b4;
    text-shadow:1px 1px 2px #aaa;

}

.lever-buttons
{
    display:flex;
    gap:30px;
    flex-wrap:wrap;
    justify-content: center;
}


.level-btn
{
    padding:25px 40px;
    font-size:1.8rem;
    border-radius: 20px;
    text-decoration: none;
    color:white;
    box-shadow:3px 3px 6px rgba(0,0,0,0.2);
    transition:transform 0.2s ease;

}

.level-btn:hover
{
    transform: scale(1.08);
}

.beginner
{
    background-color: #90ee90;;
}

.intermediate
{
    background-color: #ffa500;
}

.addvanced
{
    background-color: #4682b4;
}
</style>