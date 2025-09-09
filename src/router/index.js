import {createRouter,createWebHistory} from 'vue-router'
import Home from '../components/Home.vue'
import LevelSelector from '../components/levels/LevelSelector.vue'
import StageMap from '../components/levels/StageMap.vue'
import GameStage from '../components/levels/GameStage.vue'

// 保留旧的组件作为备份（可选）
import WordLevel from '../components/WordLevel.vue'
import Map from '../components/level1/Map.vue'
import Game from '../components/level1/Game.vue'

const NumberPage = {template:'<div>这是学习数学页面 - 开发中</div>'}

const routes = 
[
    {path: '/',component:Home},
    // 新的路由结构
    {path: '/word', component: LevelSelector},
    {path: '/word/level:levelId', component: StageMap},
    {path: '/word/level:levelId/stage:stageId', component: GameStage},
    
    // 保留旧的路由作为备份（可选，可以删除）
    {path: '/word/old', component: WordLevel},
    {path: '/word/level1/old', component: Map},
    {path: '/word/level1/stages/:stageId', component: Game},
    
    {path: '/number', component: NumberPage},
    {path: '/:pathMatch(.*)*', redirect: '/'} // fallback 兜底页面
]

const router = createRouter
({
    history:createWebHistory(),
    routes,
})

export default router