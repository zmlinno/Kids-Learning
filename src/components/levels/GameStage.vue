<template>
  <div class="game-container">
    <!-- 中级关卡使用连线游戏 -->
    <MatchingGame v-if="isIntermediateLevel()" />
    
    <!-- 高级关卡使用句子构建游戏 -->
    <SentenceBuilder v-else-if="isAdvancedLevel()" />
    
    <!-- 其他关卡使用原来的游戏模式 -->
    <div v-else>
      <h2 class="title">{{ getStageTitle() }}</h2>

      <img class="image" :src="imageUrl" alt="quiz" />

      <div class="word-options">
        <button
          v-for="word in words"
          :key="word"
          @click="checkAnswer(word)"
          class="word-btn"
          :disabled="gameCompleted"
        >
          {{ word }}
        </button>
      </div>

      <div v-if="result" class="result">
        {{ result }}
        <button v-if="showSpeaker" @click="speak(correctWord)" class="speaker-btn">
          🔊
        </button>
        <div class="navigation-buttons" v-if="gameCompleted">
          <router-link
            v-if="hasNextStage()"
            :to="getNextStageRoute()"
            class="next-btn"
          >
            下一关 ➡️
          </router-link>
          <router-link
            :to="getBackToMapRoute()"
            class="back-btn"
          >
            返回地图
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import MatchingGame from './MatchingGame.vue';
import SentenceBuilder from './SentenceBuilder.vue';

export default {
  name: "GameStage",
  components: {
    MatchingGame,
    SentenceBuilder
  },
  data() {
    return {
      levelId: 1,
      stageId: 1,
      result: "",
      words: [],
      correctWord: "",
      imageUrl: "",
      showSpeaker: false,
      gameCompleted: false
    };
  },
  created() {
    this.levelId = this.$route.params.levelId;
    this.stageId = this.$route.params.stageId;
    this.loadStage();
  },
  watch: {
    '$route.params'(newParams) {
      this.levelId = newParams.levelId;
      this.stageId = newParams.stageId;
      this.loadStage();
      this.resetGame();
    }
  },
  methods: {
    isIntermediateLevel() {
      // 中级关卡是levelId 7-12 (对应中级第1-6大关)
      const level = parseInt(this.levelId);
      return level >= 7 && level <= 12;
    },
    
    isAdvancedLevel() {
      // 高级关卡是levelId 13-20 (对应高级第1-8大关)
      const level = parseInt(this.levelId);
      return level >= 13 && level <= 20;
    },
    
    getStageTitle() {
      const level = parseInt(this.levelId);
      const stage = parseInt(this.stageId);
      let levelName = '';
      
      if (level <= 6) levelName = `初级第${level}大关`;
      else if (level <= 12) levelName = `中级第${level - 6}大关`;
      else levelName = `高级第${level - 12}大关`;
      
      return `${levelName} - 第${stage}小关`;
    },
    
    loadStage() {
      const levelId = parseInt(this.levelId);
      const stageId = parseInt(this.stageId);
      
      // 根据大关和小关生成不同的内容
      const stageData = this.getStageData(levelId, stageId);
      
      this.words = stageData.words;
      this.correctWord = stageData.correctWord;
      this.imageUrl = stageData.imageUrl;
    },
    
    getStageData(levelId, stageId) {
      // 这里可以根据不同的大关和小关返回不同的数据
      // 为了演示，我创建了一些示例数据
      const stageDataMap = {
        // 第1大关的6个小关
        '1-1': { words: ["가방", "우산", "운동화", "강아지", "사과"], correctWord: "강아지", imageUrl: "/assets/images/dog.jpg" },
        '1-2': { words: ["가방", "우산", "운동화", "강아지", "사과"], correctWord: "우산", imageUrl: "/assets/images/yusan.jpg" },
        '1-3': { words: ["가방", "우산", "운동화", "강아지", "사과"], correctWord: "사과", imageUrl: "/assets/images/apple.jpg" },
        '1-4': { words: ["가방", "우산", "운동화", "강아지", "사과"], correctWord: "가방", imageUrl: "/assets/images/dog.jpg" },
        '1-5': { words: ["가방", "우산", "운동화", "강아지", "사과"], correctWord: "운동화", imageUrl: "/assets/images/yusan.jpg" },
        '1-6': { words: ["가방", "우산", "운동화", "강아지", "사과"], correctWord: "강아지", imageUrl: "/assets/images/apple.jpg" },
        
        // 第2大关的6个小关 - 不同的词汇
        '2-1': { words: ["책상", "의자", "연필", "지우개", "공책"], correctWord: "책상", imageUrl: "/assets/images/zhuozi.jpg" },
        '2-2': { words: ["책상", "의자", "연필", "지우개", "공책"], correctWord: "의자", imageUrl: "/assets/images/yizi.jpg" },
        '2-3': { words: ["책상", "의자", "연필", "지우개", "공책"], correctWord: "연필", imageUrl: "/assets/images/qianbi.jpg" },
        '2-4': { words: ["책상", "의자", "연필", "지우개", "공책"], correctWord: "지우개", imageUrl: "/assets/images/xiangpi.jpg" },
        '2-5': { words: ["책상", "의자", "연필", "지우개", "공책"], correctWord: "공책", imageUrl: "/assets/images/bijiben.jpg" },
        
        '3-1': { words: ["호랑이", "사자", "컴퓨터", "휴대폰", "책"], correctWord: "호랑이", imageUrl: "/assets/images/laohu.jpg" },
        '3-2': { words: ["호랑이", "사자", "컴퓨터", "휴대폰", "책"], correctWord: "사자", imageUrl: "/assets/images/shizi.jpg" },
        '3-3': { words: ["호랑이", "사자", "컴퓨터", "휴대폰", "책"], correctWord: "컴퓨터", imageUrl: "/assets/images/diannao.jpg" },
        '3-4': { words: ["호랑이", "사자", "컴퓨터", "휴대폰", "책"], correctWord: "책", imageUrl: "/assets/images/shu.jpg" },
        '3-5': { words: ["호랑이", "사자", "컴퓨터", "휴대폰", "책"], correctWord: "휴대폰", imageUrl: "/assets/images/shouji.jpg" },

        '4-1': { words: ["표범", "코끼리", "학교", "리본", "두부"], correctWord: "코끼리", imageUrl: "/assets/images/daxiang.jpg" },
        '4-2': { words: ["표범", "코끼리", "학교", "리본", "두부"], correctWord: "학교", imageUrl: "/assets/images/xuexiao.jpg" },
        '4-3': { words: ["표범", "코끼리", "학교", "리본", "두부"], correctWord: "리본", imageUrl: "/assets/images/hudiejie.jpg" },
        '4-4': { words: ["표범", "코끼리", "학교", "리본", "두부"], correctWord: "두부", imageUrl: "/assets/images/doufu.jpg" },
        '4-5': { words: ["표범", "코끼리", "학교", "리본", "두부"], correctWord: "표범", imageUrl: "/assets/images/baozi.jpg" },


        '5-1': { words: ["아이패드","공원","놀이터","슬리퍼","양말"], correctWord: "아이패드", imageUrl: "/assets/images/pingban.jpg" },
        '5-2': { words: ["아이패드","공원","놀이터","슬리퍼","양말"], correctWord: "양말", imageUrl: "/assets/images/wazi.jpg" },
        '5-3': { words: ["아이패드","공원","놀이터","슬리퍼","양말"], correctWord: "슬리퍼", imageUrl: "/assets/images/tuoxie.jpg" },
        '5-4': { words: ["아이패드","공원","놀이터","슬리퍼","양말"], correctWord: "놀이터", imageUrl: "/assets/images/youleyuan.jpg" },
        '5-5': { words: ["아이패드","공원","놀이터","슬리퍼","양말"], correctWord: "공원", imageUrl: "/assets/images/gongyuan.jpg" },


        '7-1': { words: ["호랑이", "사자", "컴퓨터", "휴대폰", "책"], correctWord: "호랑이", imageUrl: "/assets/images/laohu.jpg" },
        '7-2': { words: ["호랑이", "사자", "컴퓨터", "휴대폰", "책"], correctWord: "사자", imageUrl: "/assets/images/shizi.jpg" },
        '7-3': { words: ["호랑이", "사자", "컴퓨터", "휴대폰", "책"], correctWord: "컴퓨터", imageUrl: "/assets/images/diannao.jpg" },
        '7-4': { words: ["호랑이", "사자", "컴퓨터", "휴대폰", "책"], correctWord: "책", imageUrl: "/assets/images/shu.jpg" },
        '7-5': { words: ["호랑이", "사자", "컴퓨터", "휴대폰", "책"], correctWord: "휴대폰", imageUrl: "/assets/images/shouji.jpg" },
      };
      
      const key = `${levelId}-${stageId}`;
      return stageDataMap[key] || {
        words: ["단어1", "단어2", "단어3", "단어4", "단어5"],
        correctWord: "단어3",
        imageUrl: "/assets/images/dog.jpg"
      };
    },
    
    checkAnswer(word) {
      if (word === this.correctWord) {
        this.result = "빙고! 🎉";
        this.showSpeaker = true;
        this.gameCompleted = true;
        this.playCorrectSound();
        this.saveProgress();
      } else {
        this.result = "다시 선택해 보세요~ 😅";
        this.showSpeaker = false;
      }
    },
    
    speak(text) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "ko-KR";
      window.speechSynthesis.speak(utter);
    },
    
    playCorrectSound() {
      const audio = new Audio('/sounds/correct.mp3');
      audio.play();
    },
    
    saveProgress() {
      // 保存进度到本地存储
      const saved = localStorage.getItem('completedStages');
      const completedStages = saved ? JSON.parse(saved) : [];
      const stageKey = `${this.levelId}-${this.stageId}`;
      
      if (!completedStages.includes(stageKey)) {
        completedStages.push(stageKey);
        localStorage.setItem('completedStages', JSON.stringify(completedStages));
      }
    },
    
    hasNextStage() {
      return parseInt(this.stageId) < 6;
    },
    
    getNextStageRoute() {
      const nextStage = parseInt(this.stageId) + 1;
      return `/word/level${this.levelId}/stage${nextStage}`;
    },
    
    getBackToMapRoute() {
      return `/word/level${this.levelId}`;
    },
    
    resetGame() {
      this.result = "";
      this.showSpeaker = false;
      this.gameCompleted = false;
    }
  }
};
</script>

<style scoped>
.game-container {
  text-align: center;
  padding: 100px 30px 30px 30px; /* 顶部留出导航栏空间 */
  font-family: "Comic Sans MS", "幼圆", sans-serif;
  background: linear-gradient(to bottom right, #f5fffa, #e0ffff);
  min-height: 100vh;
}

.title {
  font-size: 2rem;
  margin-bottom: 20px;
  color: #228b22;
}

.image {
  width: 200px;
  height: auto;
  margin: 20px 0;
  border-radius: 15px;
  box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.2);
}

.word-options {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px;
  margin-top: 20px;
}

.word-btn {
  padding: 15px 30px;
  font-size: 1.5rem;
  background-color: #87ceeb;
  color: white;
  border: none;
  border-radius: 15px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.word-btn:hover:not(:disabled) {
  background-color: #4682b4;
}

.word-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.result {
  margin-top: 30px;
  font-size: 2rem;
  font-weight: bold;
  color: #ff6347;
}

.speaker-btn {
  background: transparent;
  border: none;
  font-size: 24px;
  cursor: pointer;
  margin-left: 10px;
}

.speaker-btn:hover {
  transform: scale(1.2);
}

.navigation-buttons {
  margin-top: 20px;
  display: flex;
  justify-content: center;
  gap: 20px;
}

.next-btn, .back-btn {
  padding: 12px 24px;
  border-radius: 15px;
  text-decoration: none;
  font-size: 1.2rem;
  transition: background-color 0.2s ease;
}

.next-btn {
  background-color: #32cd32;
  color: white;
}

.next-btn:hover {
  background-color: #228b22;
}

.back-btn {
  background-color: #ff69b4;
  color: white;
}

.back-btn:hover {
  background-color: #ff1493;
}
</style>
