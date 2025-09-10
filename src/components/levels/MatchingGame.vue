<template>
  <div class="matching-game-container">
    <h2 class="title">{{ getStageTitle() }}</h2>
    <p class="instruction">将图片与对应的单词连线！</p>
    
    <div class="game-area">
      <!-- 图片区域 -->
      <div class="images-section">
        <h3>图片</h3>
        <div class="images-grid">
          <div
            v-for="(image, index) in shuffledImages"
            :key="`img-${index}`"
            :class="['image-item', { 'selected': selectedImage === index, 'matched': image.matched }]"
            @click="selectImage(index)"
          >
            <img :src="image.url" :alt="image.word" />
            <div v-if="image.matched" class="checkmark">✓</div>
          </div>
        </div>
      </div>
      
      <!-- 单词区域 -->
      <div class="words-section">
        <h3>单词</h3>
        <div class="words-grid">
          <div
            v-for="(word, index) in shuffledWords"
            :key="`word-${index}`"
            :class="['word-item', { 'selected': selectedWord === index, 'matched': word.matched }]"
            @click="selectWord(index)"
          >
            {{ word.text }}
            <div v-if="word.matched" class="checkmark">✓</div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 连线显示 -->
    <svg class="connection-lines" v-if="connections.length > 0">
      <line
        v-for="(connection, index) in connections"
        :key="index"
        :x1="connection.x1"
        :y1="connection.y1"
        :x2="connection.x2"
        :y2="connection.y2"
        stroke="#ff69b4"
        stroke-width="3"
        stroke-dasharray="5,5"
      />
    </svg>
    
    <!-- 游戏状态显示 -->
    <div class="game-status">
      <div class="progress">
        已完成: {{ matchedPairs }}/5
      </div>
      <div v-if="gameCompleted" class="completion-message">
        <h3>🎉 太棒了！全部连线成功！</h3>
        <div class="completion-buttons">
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
export default {
  name: "MatchingGame",
  data() {
    return {
      levelId: 1,
      stageId: 1,
      images: [],
      words: [],
      shuffledImages: [],
      shuffledWords: [],
      selectedImage: null,
      selectedWord: null,
      connections: [],
      matchedPairs: 0,
      gameCompleted: false
    };
  },
  created() {
    this.levelId = this.$route.params.levelId;
    this.stageId = this.$route.params.stageId;
    this.loadGameData();
  },
  watch: {
    '$route.params'(newParams) {
      this.levelId = newParams.levelId;
      this.stageId = newParams.stageId;
      this.loadGameData();
      this.resetGame();
    }
  },
  methods: {
    getStageTitle() {
      const level = parseInt(this.levelId);
      const stage = parseInt(this.stageId);
      let levelName = '';
      
      if (level <= 6) levelName = `初级第${level}大关`;
      else if (level <= 12) levelName = `中级第${level - 6}大关`;
      else levelName = `高级第${level - 12}大关`;
      
      return `${levelName} - 第${stage}小关`;
    },
    
    loadGameData() {
      const levelId = parseInt(this.levelId);
      const stageId = parseInt(this.stageId);
      
      // 为中级关卡创建图片-单词配对数据
      const gameData = this.getMatchingGameData(levelId, stageId);
      
      this.images = gameData.images;
      this.words = gameData.words;
      this.shuffleItems();
    },
    
    getMatchingGameData(levelId, stageId) {
      // 中级关卡 (levelId 7-12) 使用连线游戏
      const matchingData = {
        // 中级第1大关
        '7-1': {
          images: [
            { url: "/assets/images/apple.jpg", word: "사과", matched: false },
            { url: "/assets/images/dog.jpg", word: "강아지", matched: false },
            { url: "/assets/images/yusan.jpg", word: "우산", matched: false },
            { url: "/assets/images/laohu.jpg", word: "호랑이", matched: false },
            { url: "/assets/images/shu.jpg", word: "책", matched: false }
          ],
          words: [
            { text: "사과", matched: false },
            { text: "강아지", matched: false },
            { text: "우산", matched: false },
            { text: "호랑이", matched: false },
            { text: "책", matched: false }
          ]
        },
        '7-2': {
          images: [
            { url: "/assets/images/zhuozi.jpg", word: "책상", matched: false },
            { url: "/assets/images/yizi.jpg", word: "의자", matched: false },
            { url: "/assets/images/qianbi.jpg", word: "연필", matched: false },
            { url: "/assets/images/xiangpi.jpg", word: "지우개", matched: false },
            { url: "/assets/images/bijiben.jpg", word: "공책", matched: false }
          ],
          words: [
            { text: "책상", matched: false },
            { text: "의자", matched: false },
            { text: "연필", matched: false },
            { text: "지우개", matched: false },
            { text: "공책", matched: false }
          ]
        },
        '7-3': {
          images: [
            { url: "/assets/images/diannao.jpg", word: "컴퓨터", matched: false },
            { url: "/assets/images/shouji.jpg", word: "휴대폰", matched: false },
            { url: "/assets/images/pingban.jpg", word: "아이패드", matched: false },
            { url: "/assets/images/shizi.jpg", word: "사자", matched: false },
            { url: "/assets/images/daxiang.jpg", word: "코끼리", matched: false }
          ],
          words: [
            { text: "컴퓨터", matched: false },
            { text: "휴대폰", matched: false },
            { text: "아이패드", matched: false },
            { text: "사자", matched: false },
            { text: "코끼리", matched: false }
          ]
        },
        '7-4': {
          images: [
            { url: "/assets/images/xuexiao.jpg", word: "학교", matched: false },
            { url: "/assets/images/gongyuan.jpg", word: "공원", matched: false },
            { url: "/assets/images/youleyuan.jpg", word: "놀이터", matched: false },
            { url: "/assets/images/hudiejie.jpg", word: "리본", matched: false },
            { url: "/assets/images/doufu.jpg", word: "두부", matched: false }
          ],
          words: [
            { text: "학교", matched: false },
            { text: "공원", matched: false },
            { text: "놀이터", matched: false },
            { text: "리본", matched: false },
            { text: "두부", matched: false }
          ]
        },
        '7-5': {
          images: [
            { url: "/assets/images/tuoxie.jpg", word: "슬리퍼", matched: false },
            { url: "/assets/images/wazi.jpg", word: "양말", matched: false },
            { url: "/assets/images/baozi.jpg", word: "표범", matched: false },
            { url: "/assets/images/apple.jpg", word: "사과", matched: false },
            { url: "/assets/images/dog.jpg", word: "강아지", matched: false }
          ],
          words: [
            { text: "슬리퍼", matched: false },
            { text: "양말", matched: false },
            { text: "표범", matched: false },
            { text: "사과", matched: false },
            { text: "강아지", matched: false }
          ]
        },
        '7-6': {
          images: [
            { url: "/assets/images/laohu.jpg", word: "호랑이", matched: false },
            { url: "/assets/images/yusan.jpg", word: "우산", matched: false },
            { url: "/assets/images/shu.jpg", word: "책", matched: false },
            { url: "/assets/images/zhuozi.jpg", word: "책상", matched: false },
            { url: "/assets/images/yizi.jpg", word: "의자", matched: false }
          ],
          words: [
            { text: "호랑이", matched: false },
            { text: "우산", matched: false },
            { text: "책", matched: false },
            { text: "책상", matched: false },
            { text: "의자", matched: false }
          ]
        },
        
        // 中级第2大关
        '8-1': {
          images: [
            { url: "/assets/images/diannao.jpg", word: "컴퓨터", matched: false },
            { url: "/assets/images/shouji.jpg", word: "휴대폰", matched: false },
            { url: "/assets/images/pingban.jpg", word: "아이패드", matched: false },
            { url: "/assets/images/bijiben.jpg", word: "공책", matched: false },
            { url: "/assets/images/qianbi.jpg", word: "연필", matched: false }
          ],
          words: [
            { text: "컴퓨터", matched: false },
            { text: "휴대폰", matched: false },
            { text: "아이패드", matched: false },
            { text: "공책", matched: false },
            { text: "연필", matched: false }
          ]
        },
        '8-2': {
          images: [
            { url: "/assets/images/xiangpi.jpg", word: "지우개", matched: false },
            { url: "/assets/images/zhuozi.jpg", word: "책상", matched: false },
            { url: "/assets/images/yizi.jpg", word: "의자", matched: false },
            { url: "/assets/images/shu.jpg", word: "책", matched: false },
            { url: "/assets/images/apple.jpg", word: "사과", matched: false }
          ],
          words: [
            { text: "지우개", matched: false },
            { text: "책상", matched: false },
            { text: "의자", matched: false },
            { text: "책", matched: false },
            { text: "사과", matched: false }
          ]
        },
        '8-3': {
          images: [
            { url: "/assets/images/dog.jpg", word: "강아지", matched: false },
            { url: "/assets/images/laohu.jpg", word: "호랑이", matched: false },
            { url: "/assets/images/shizi.jpg", word: "사자", matched: false },
            { url: "/assets/images/daxiang.jpg", word: "코끼리", matched: false },
            { url: "/assets/images/baozi.jpg", word: "표범", matched: false }
          ],
          words: [
            { text: "강아지", matched: false },
            { text: "호랑이", matched: false },
            { text: "사자", matched: false },
            { text: "코끼리", matched: false },
            { text: "표범", matched: false }
          ]
        },
        '8-4': {
          images: [
            { url: "/assets/images/xuexiao.jpg", word: "학교", matched: false },
            { url: "/assets/images/gongyuan.jpg", word: "공원", matched: false },
            { url: "/assets/images/youleyuan.jpg", word: "놀이터", matched: false },
            { url: "/assets/images/yusan.jpg", word: "우산", matched: false },
            { url: "/assets/images/hudiejie.jpg", word: "리본", matched: false }
          ],
          words: [
            { text: "학교", matched: false },
            { text: "공원", matched: false },
            { text: "놀이터", matched: false },
            { text: "우산", matched: false },
            { text: "리본", matched: false }
          ]
        },
        '8-5': {
          images: [
            { url: "/assets/images/doufu.jpg", word: "두부", matched: false },
            { url: "/assets/images/tuoxie.jpg", word: "슬리퍼", matched: false },
            { url: "/assets/images/wazi.jpg", word: "양말", matched: false },
            { url: "/assets/images/apple.jpg", word: "사과", matched: false },
            { url: "/assets/images/dog.jpg", word: "강아지", matched: false }
          ],
          words: [
            { text: "두부", matched: false },
            { text: "슬리퍼", matched: false },
            { text: "양말", matched: false },
            { text: "사과", matched: false },
            { text: "강아지", matched: false }
          ]
        },
        '8-6': {
          images: [
            { url: "/assets/images/shu.jpg", word: "책", matched: false },
            { url: "/assets/images/bijiben.jpg", word: "공책", matched: false },
            { url: "/assets/images/qianbi.jpg", word: "연필", matched: false },
            { url: "/assets/images/xiangpi.jpg", word: "지우개", matched: false },
            { url: "/assets/images/zhuozi.jpg", word: "책상", matched: false }
          ],
          words: [
            { text: "책", matched: false },
            { text: "공책", matched: false },
            { text: "연필", matched: false },
            { text: "지우개", matched: false },
            { text: "책상", matched: false }
          ]
        },
        
        // 中级第3大关
        '9-1': {
          images: [
            { url: "/assets/images/laohu.jpg", word: "호랑이", matched: false },
            { url: "/assets/images/shizi.jpg", word: "사자", matched: false },
            { url: "/assets/images/daxiang.jpg", word: "코끼리", matched: false },
            { url: "/assets/images/baozi.jpg", word: "표범", matched: false },
            { url: "/assets/images/dog.jpg", word: "강아지", matched: false }
          ],
          words: [
            { text: "호랑이", matched: false },
            { text: "사자", matched: false },
            { text: "코끼리", matched: false },
            { text: "표범", matched: false },
            { text: "강아지", matched: false }
          ]
        },
        '9-2': {
          images: [
            { url: "/assets/images/diannao.jpg", word: "컴퓨터", matched: false },
            { url: "/assets/images/shouji.jpg", word: "휴대폰", matched: false },
            { url: "/assets/images/pingban.jpg", word: "아이패드", matched: false },
            { url: "/assets/images/yusan.jpg", word: "우산", matched: false },
            { url: "/assets/images/hudiejie.jpg", word: "리본", matched: false }
          ],
          words: [
            { text: "컴퓨터", matched: false },
            { text: "휴대폰", matched: false },
            { text: "아이패드", matched: false },
            { text: "우산", matched: false },
            { text: "리본", matched: false }
          ]
        },
        '9-3': {
          images: [
            { url: "/assets/images/xuexiao.jpg", word: "학교", matched: false },
            { url: "/assets/images/gongyuan.jpg", word: "공원", matched: false },
            { url: "/assets/images/youleyuan.jpg", word: "놀이터", matched: false },
            { url: "/assets/images/shu.jpg", word: "책", matched: false },
            { url: "/assets/images/bijiben.jpg", word: "공책", matched: false }
          ],
          words: [
            { text: "학교", matched: false },
            { text: "공원", matched: false },
            { text: "놀이터", matched: false },
            { text: "책", matched: false },
            { text: "공책", matched: false }
          ]
        },
        '9-4': {
          images: [
            { url: "/assets/images/qianbi.jpg", word: "연필", matched: false },
            { url: "/assets/images/xiangpi.jpg", word: "지우개", matched: false },
            { url: "/assets/images/zhuozi.jpg", word: "책상", matched: false },
            { url: "/assets/images/yizi.jpg", word: "의자", matched: false },
            { url: "/assets/images/apple.jpg", word: "사과", matched: false }
          ],
          words: [
            { text: "연필", matched: false },
            { text: "지우개", matched: false },
            { text: "책상", matched: false },
            { text: "의자", matched: false },
            { text: "사과", matched: false }
          ]
        },
        '9-5': {
          images: [
            { url: "/assets/images/doufu.jpg", word: "두부", matched: false },
            { url: "/assets/images/tuoxie.jpg", word: "슬리퍼", matched: false },
            { url: "/assets/images/wazi.jpg", word: "양말", matched: false },
            { url: "/assets/images/dog.jpg", word: "강아지", matched: false },
            { url: "/assets/images/laohu.jpg", word: "호랑이", matched: false }
          ],
          words: [
            { text: "두부", matched: false },
            { text: "슬리퍼", matched: false },
            { text: "양말", matched: false },
            { text: "강아지", matched: false },
            { text: "호랑이", matched: false }
          ]
        },
        '9-6': {
          images: [
            { url: "/assets/images/shizi.jpg", word: "사자", matched: false },
            { url: "/assets/images/daxiang.jpg", word: "코끼리", matched: false },
            { url: "/assets/images/baozi.jpg", word: "표범", matched: false },
            { url: "/assets/images/diannao.jpg", word: "컴퓨터", matched: false },
            { url: "/assets/images/shouji.jpg", word: "휴대폰", matched: false }
          ],
          words: [
            { text: "사자", matched: false },
            { text: "코끼리", matched: false },
            { text: "표범", matched: false },
            { text: "컴퓨터", matched: false },
            { text: "휴대폰", matched: false }
          ]
        }
      };
      
      const key = `${levelId}-${stageId}`;
      return matchingData[key] || matchingData['7-1'];
    },
    
    shuffleItems() {
      // 打乱图片和单词的顺序
      this.shuffledImages = [...this.images].sort(() => Math.random() - 0.5);
      this.shuffledWords = [...this.words].sort(() => Math.random() - 0.5);
    },
    
    selectImage(index) {
      if (this.shuffledImages[index].matched) return;
      
      this.selectedImage = index;
      this.checkMatch();
    },
    
    selectWord(index) {
      if (this.shuffledWords[index].matched) return;
      
      this.selectedWord = index;
      this.checkMatch();
    },
    
    checkMatch() {
      if (this.selectedImage !== null && this.selectedWord !== null) {
        const selectedImageData = this.shuffledImages[this.selectedImage];
        const selectedWordData = this.shuffledWords[this.selectedWord];
        
        if (selectedImageData.word === selectedWordData.text) {
          // 匹配成功
          selectedImageData.matched = true;
          selectedWordData.matched = true;
          this.matchedPairs++;
          
          // 播放成功音效
          this.playCorrectSound();
          
          // 检查游戏是否完成
          if (this.matchedPairs === 5) {
            this.gameCompleted = true;
            this.saveProgress();
          }
        } else {
          // 匹配失败，短暂显示错误状态
          setTimeout(() => {
            this.selectedImage = null;
            this.selectedWord = null;
          }, 500);
        }
      }
    },
    
    playCorrectSound() {
      const audio = new Audio('/sounds/correct.mp3');
      audio.play();
    },
    
    saveProgress() {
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
      this.selectedImage = null;
      this.selectedWord = null;
      this.connections = [];
      this.matchedPairs = 0;
      this.gameCompleted = false;
    }
  }
};
</script>

<style scoped>
.matching-game-container {
  text-align: center;
  padding: 100px 20px 30px 20px;
  font-family: "Comic Sans MS", "幼圆", sans-serif;
  background: linear-gradient(to bottom right, #f5fffa, #e0ffff);
  min-height: 100vh;
  position: relative;
}

.title {
  font-size: 2rem;
  margin-bottom: 10px;
  color: #228b22;
}

.instruction {
  font-size: 1.2rem;
  color: #666;
  margin-bottom: 30px;
}

.game-area {
  display: flex;
  justify-content: space-around;
  align-items: flex-start;
  max-width: 1200px;
  margin: 0 auto;
  gap: 40px;
}

.images-section, .words-section {
  flex: 1;
  max-width: 400px;
}

.images-section h3, .words-section h3 {
  font-size: 1.5rem;
  color: #ff69b4;
  margin-bottom: 20px;
}

.images-grid, .words-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.image-item, .word-item {
  position: relative;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 15px;
  padding: 15px;
  background: white;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.image-item {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-item img {
  max-width: 100%;
  max-height: 100%;
  object-fit: cover;
  border-radius: 10px;
}

.word-item {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 80px;
  font-size: 1.3rem;
  font-weight: bold;
  color: #333;
}

.image-item:hover, .word-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

.image-item.selected, .word-item.selected {
  background: #ffeb3b;
  transform: scale(1.05);
}

.image-item.matched, .word-item.matched {
  background: #4caf50;
  color: white;
  cursor: default;
}

.checkmark {
  position: absolute;
  top: 5px;
  right: 5px;
  background: #4caf50;
  color: white;
  border-radius: 50%;
  width: 25px;
  height: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
}

.connection-lines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

.game-status {
  margin-top: 30px;
}

.progress {
  font-size: 1.3rem;
  color: #ff69b4;
  font-weight: bold;
  margin-bottom: 20px;
}

.completion-message {
  background: linear-gradient(45deg, #4caf50, #8bc34a);
  color: white;
  padding: 30px;
  border-radius: 20px;
  margin: 20px auto;
  max-width: 500px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

.completion-message h3 {
  margin: 0 0 20px 0;
  font-size: 1.8rem;
}

.completion-buttons {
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
  color: white;
}

.next-btn {
  background-color: #32cd32;
}

.next-btn:hover {
  background-color: #228b22;
}

.back-btn {
  background-color: #ff69b4;
}

.back-btn:hover {
  background-color: #ff1493;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .game-area {
    flex-direction: column;
    gap: 20px;
  }
  
  .images-grid, .words-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .completion-buttons {
    flex-direction: column;
    align-items: center;
  }
}
</style>
