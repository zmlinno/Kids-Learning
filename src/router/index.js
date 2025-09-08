import {createRouter,createWebHistory} from 'vue-router'
import Home from '../components/Home.vue'
import WordLevel from '../components/WordLevel.vue'
import Map from '../components/level1/Map.vue'
import Game from '../components/level1/Game.vue'
//临时用空组件站位
//删除这个临时的占位就好了。
//const WordLevel = {template:'<div>这是学汉字页面 - 开发中</div>'}
const NumberPage = {template:'<div>这是学习数学页面 - 开发中</div>'}


const routes = 
[
    {path: '/',component:Home},
    {path: '/word',component:WordLevel},
    { path: '/word/level1', component: Map },
    //下面写的这个是静态的写法，需要我们一条一条添加关卡，比较麻烦
    //我们改成动态的
    //{path: '/word/level1/stages1', component: Game },
    { path: '/word/level1/stages/:stageId', component: Game },
    { path: '/:pathMatch(.*)*', redirect: '/' }, // fallback 兜底页面
    {path: '/number',component: NumberPage}
    
    
]

const router = createRouter
({
    history:createWebHistory(),
    routes,
})

export default router