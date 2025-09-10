<template>
    <div class = "home-container">
        <h1 class = "title">欢迎来到赫赫学习乐园</h1>
        <div class = "button-container">
            <router-link to="/word" class="big-button hanzi">🀄 한글</router-link>
            <router-link to="/number" class="big-button number">🔢 수학</router-link>
            
        </div>
    </div>
</template>


<script>
export default
{
    name:'Home'
}
</script>

<style scoped>
.home-container
{
    display: flex;
    flex-direction:column;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    background:linear-gradient(135deg,#fdfcfb,#e2d1c3);
    font-family: "Comic Sans MS", "유치원", sans-serif;
    padding-top: 0; /* 首页不需要顶部间距 */
}


.title
{
    font-size:2.5rem;
    color:#ff69b4;
    margin-bottom:40px;
    text-shadow:1px 1px 2px #888;
}

.button-container
{
    display: flex;
    gap: 40px;
}


.big-button
{
    padding:30px 50px;
    font-size:2rem;
    border:none;
    border-radius:20px;
    cursor:pointer;
    text-decoration: none;
    color:white;
    box-shadow: 3px 3px 8px rgba(0,0,0,0.2);
    transition: transform 0.2s ease,background 0.3s ease;
}


.big-button:hover
{
    transform: scale(1.05);
}

.hanzi
{
    background-color: #f08080;
}

.number
{
    background-color: #87ceeb;
}
</style>