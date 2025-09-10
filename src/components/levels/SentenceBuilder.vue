<template>
  <div class="sentence-builder-container">
    <div class="game-header">
      <h2 class="title">{{ getStageTitle() }}</h2>
      <div class="progress">已完成: {{ completedCount }}/{{ totalSentences }}</div>
    </div>

    <div v-if="!gameCompleted" class="game-content">
      <!-- 中文提示 -->
      <div class="chinese-hint">
        <h3>请将下面的韩语单词按正确顺序排列：</h3>
        <p class="hint-text">{{ currentSentence.chinese }}</p>
      </div>

      <!-- 单词选择区域 -->
      <div class="word-selection">
        <div class="available-words">
          <h4>可选单词：</h4>
          <div class="word-buttons">
            <button
              v-for="(word, index) in availableWords"
              :key="`available-${index}`"
              @click="selectWord(word, index)"
              class="word-btn available"
              :disabled="word.used"
            >
              {{ word.text }}
            </button>
          </div>
        </div>
      </div>

      <!-- 句子构建区域 -->
      <div class="sentence-area">
        <h4>构建句子：</h4>
        <div class="sentence-slots">
          <div
            v-for="(slot, index) in sentenceSlots"
            :key="`slot-${index}`"
            @click="removeWord(index)"
            class="sentence-slot"
            :class="{ 'filled': slot.word }"
          >
            <span v-if="slot.word">{{ slot.word.text }}</span>
            <span v-else class="slot-number">{{ index + 1 }}</span>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <button @click="checkAnswer" class="check-btn" :disabled="!isSentenceComplete">
          检查答案
        </button>
        <button @click="resetCurrent" class="reset-btn">
          重新开始
        </button>
      </div>

      <!-- 结果反馈 -->
      <div v-if="showResult" class="result-feedback" :class="resultClass">
        <div class="result-content">
          <div class="result-icon">{{ resultIcon }}</div>
          <div class="result-text">{{ resultText }}</div>
          <div v-if="isCorrect" class="correct-sentence">
            正确答案：{{ currentSentence.korean }}
          </div>
          <button @click="nextSentence" class="next-btn">
            {{ hasNextSentence ? '下一题' : '完成游戏' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 游戏完成界面 -->
    <div v-if="gameCompleted" class="completion-screen">
      <div class="celebration">
        <div class="celebration-icon">🎉</div>
        <h2>恭喜完成！</h2>
        <p>你成功完成了所有句子构建练习！</p>
        <div class="stats">
          <div class="stat-item">
            <span class="stat-label">总题数：</span>
            <span class="stat-value">{{ totalSentences }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">正确率：</span>
            <span class="stat-value">{{ Math.round((correctCount / totalSentences) * 100) }}%</span>
          </div>
        </div>
        <div class="completion-actions">
          <router-link
            v-if="hasNextStage()"
            :to="getNextStageRoute()"
            class="next-stage-btn"
          >
            下一关 ➡️
          </router-link>
          <router-link
            :to="getBackToMapRoute()"
            class="back-to-map-btn"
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
  name: 'SentenceBuilder',
  data() {
    return {
      levelId: 1,
      stageId: 1,
      currentSentenceIndex: 0,
      availableWords: [],
      sentenceSlots: [],
      showResult: false,
      isCorrect: false,
      gameCompleted: false,
      correctCount: 0,
      completedCount: 0,
      totalSentences: 5
    };
  },
  computed: {
    currentSentence() {
      return this.getSentenceData(this.levelId, this.stageId)[this.currentSentenceIndex] || {};
    },
    isSentenceComplete() {
      return this.sentenceSlots.every(slot => slot.word);
    },
    resultClass() {
      return this.isCorrect ? 'correct' : 'incorrect';
    },
    resultIcon() {
      return this.isCorrect ? '✅' : '❌';
    },
    resultText() {
      return this.isCorrect ? '正确！' : '再试试看！';
    },
    hasNextSentence() {
      return this.currentSentenceIndex < this.totalSentences - 1;
    }
  },
  created() {
    this.levelId = this.$route.params.levelId;
    this.stageId = this.$route.params.stageId;
    this.loadGame();
  },
  watch: {
    '$route.params'(newParams) {
      this.levelId = newParams.levelId;
      this.stageId = newParams.stageId;
      this.loadGame();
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

    loadGame() {
      this.currentSentenceIndex = 0;
      this.correctCount = 0;
      this.completedCount = 0;
      this.gameCompleted = false;
      this.loadCurrentSentence();
    },

    loadCurrentSentence() {
      const sentence = this.currentSentence;
      if (!sentence.korean) return;

      // 将韩语句子分解为单词
      const koreanWords = sentence.korean.split(' ');
      const shuffledWords = [...koreanWords].sort(() => Math.random() - 0.5);
      
      // 创建可用单词列表
      this.availableWords = shuffledWords.map((word, index) => ({
        text: word,
        originalIndex: koreanWords.indexOf(word),
        used: false
      }));

      // 创建句子槽位
      this.sentenceSlots = koreanWords.map(() => ({ word: null }));
      
      this.showResult = false;
    },

    selectWord(word, index) {
      if (word.used) return;

      // 找到第一个空的槽位
      const emptySlotIndex = this.sentenceSlots.findIndex(slot => !slot.word);
      if (emptySlotIndex === -1) return;

      // 将单词放入槽位
      this.sentenceSlots[emptySlotIndex].word = word;
      this.availableWords[index].used = true;
    },

    removeWord(slotIndex) {
      const slot = this.sentenceSlots[slotIndex];
      if (!slot.word) return;

      // 将单词放回可用列表
      const wordIndex = this.availableWords.findIndex(w => w.text === slot.word.text);
      if (wordIndex !== -1) {
        this.availableWords[wordIndex].used = false;
      }

      // 清空槽位
      slot.word = null;
    },

    checkAnswer() {
      if (!this.isSentenceComplete) return;

      // 检查答案是否正确
      const userAnswer = this.sentenceSlots.map(slot => slot.word.text).join(' ');
      const correctAnswer = this.currentSentence.korean;
      
      this.isCorrect = userAnswer === correctAnswer;
      this.showResult = true;

      if (this.isCorrect) {
        this.correctCount++;
        this.playSuccessSound();
      } else {
        this.playErrorSound();
      }

      this.completedCount++;
    },

    nextSentence() {
      if (this.hasNextSentence) {
        this.currentSentenceIndex++;
        this.loadCurrentSentence();
      } else {
        this.gameCompleted = true;
      }
    },

    resetCurrent() {
      this.loadCurrentSentence();
    },

    getSentenceData(levelId, stageId) {
      // 高级关卡的句子构建数据
      const sentenceData = {
        // 高级第1大关 - 日常生活对话
        '13-1': [
          { chinese: "你好，我是小明。", korean: "안녕하세요 저는 샤오밍입니다" },
          { chinese: "我今年十岁了。", korean: "저는 올해 열 살입니다" },
          { chinese: "今天天气很好。", korean: "오늘 날씨가 좋습니다" },
          { chinese: "我想吃苹果。", korean: "저는 사과를 먹고 싶습니다" },
          { chinese: "谢谢你的帮助。", korean: "도움을 주셔서 감사합니다" }
        ],
        '13-2': [
          { chinese: "我的家在首尔。", korean: "저의 집은 서울에 있습니다" },
          { chinese: "我有一只小狗。", korean: "저는 강아지 한 마리가 있습니다" },
          { chinese: "我喜欢读书。", korean: "저는 책 읽기를 좋아합니다" },
          { chinese: "明天是星期一。", korean: "내일은 월요일입니다" },
          { chinese: "请给我一杯水。", korean: "물 한 잔 주세요" }
        ],
        '13-3': [
          { chinese: "我每天七点起床。", korean: "저는 매일 일곱 시에 일어납니다" },
          { chinese: "学校在公园旁边。", korean: "학교는 공원 옆에 있습니다" },
          { chinese: "这个苹果很甜。", korean: "이 사과는 매우 달습니다" },
          { chinese: "我坐地铁去学校。", korean: "저는 지하철을 타고 학교에 갑니다" },
          { chinese: "对不起，我迟到了。", korean: "죄송합니다 늦었습니다" }
        ],
        '13-4': [
          { chinese: "妈妈在厨房做饭。", korean: "엄마는 부엌에서 요리를 하고 있습니다" },
          { chinese: "爸爸在公司工作。", korean: "아빠는 회사에서 일하고 있습니다" },
          { chinese: "弟弟在房间里玩。", korean: "동생은 방에서 놀고 있습니다" },
          { chinese: "我们一家人很幸福。", korean: "우리 가족은 매우 행복합니다" },
          { chinese: "周末我们去公园。", korean: "주말에 우리는 공원에 갑니다" }
        ],
        '13-5': [
          { chinese: "我想买这件衣服。", korean: "저는 이 옷을 사고 싶습니다" },
          { chinese: "这个多少钱？", korean: "이것은 얼마입니까" },
          { chinese: "太贵了，便宜一点吧。", korean: "너무 비쌉니다 조금 싸게 해주세요" },
          { chinese: "我要这个红色的。", korean: "저는 이 빨간색 것을 원합니다" },
          { chinese: "请帮我包起来。", korean: "포장해 주세요" }
        ],
        '13-6': [
          { chinese: "请问洗手间在哪里？", korean: "실례합니다 화장실이 어디에 있습니까" },
          { chinese: "一直往前走就到了。", korean: "계속 앞으로 가시면 됩니다" },
          { chinese: "谢谢你的指路。", korean: "길을 알려주셔서 감사합니다" },
          { chinese: "不客气，再见！", korean: "천만에요 안녕히 가세요" },
          { chinese: "祝你今天愉快！", korean: "오늘 하루 좋은 하루 되세요" }
        ]
      };

      const key = `${levelId}-${stageId}`;
      return sentenceData[key] || sentenceData['13-1'];
    },

    hasNextStage() {
      // 检查是否有下一关的逻辑
      return true; // 简化实现
    },

    getNextStageRoute() {
      const nextStage = parseInt(this.stageId) + 1;
      if (nextStage > 6) {
        const nextLevel = parseInt(this.levelId) + 1;
        return `/word/level${nextLevel}/stage1`;
      }
      return `/word/level${this.levelId}/stage${nextStage}`;
    },

    getBackToMapRoute() {
      return `/word/level${this.levelId}`;
    },

    playSuccessSound() {
      // 播放成功音效
      const audio = new Audio('/assets/sounds/success.mp3');
      audio.play().catch(() => {});
    },

    playErrorSound() {
      // 播放错误音效
      const audio = new Audio('/assets/sounds/error.mp3');
      audio.play().catch(() => {});
    }
  }
};
</script>

<style scoped>
.sentence-builder-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  font-family: "Comic Sans MS", "幼圆", sans-serif;
}

.game-header {
  text-align: center;
  margin-bottom: 30px;
}

.title {
  color: white;
  font-size: 2rem;
  margin-bottom: 10px;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

.progress {
  color: #ffeb3b;
  font-size: 1.2rem;
  font-weight: bold;
}

.game-content {
  max-width: 800px;
  margin: 0 auto;
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.chinese-hint {
  text-align: center;
  margin-bottom: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 15px;
  border-left: 5px solid #007bff;
}

.hint-text {
  font-size: 1.5rem;
  color: #333;
  font-weight: bold;
  margin: 10px 0;
}

.word-selection {
  margin-bottom: 30px;
}

.available-words h4 {
  color: #495057;
  margin-bottom: 15px;
}

.word-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.word-btn {
  padding: 12px 20px;
  border: 2px solid #007bff;
  background: white;
  color: #007bff;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
  font-weight: bold;
}

.word-btn:hover:not(:disabled) {
  background: #007bff;
  color: white;
  transform: translateY(-2px);
}

.word-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.sentence-area {
  margin-bottom: 30px;
}

.sentence-area h4 {
  color: #495057;
  margin-bottom: 15px;
}

.sentence-slots {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  min-height: 60px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 15px;
  border: 2px dashed #dee2e6;
}

.sentence-slot {
  min-width: 80px;
  height: 50px;
  border: 2px solid #dee2e6;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
}

.sentence-slot.filled {
  background: #e3f2fd;
  border-color: #2196f3;
  color: #1976d2;
  font-weight: bold;
}

.sentence-slot:hover {
  border-color: #007bff;
  transform: translateY(-2px);
}

.slot-number {
  color: #6c757d;
  font-size: 0.9rem;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 30px;
}

.check-btn, .reset-btn {
  padding: 15px 30px;
  border: none;
  border-radius: 25px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.check-btn {
  background: #28a745;
  color: white;
}

.check-btn:hover:not(:disabled) {
  background: #218838;
  transform: translateY(-2px);
}

.check-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.reset-btn {
  background: #ffc107;
  color: #212529;
}

.reset-btn:hover {
  background: #e0a800;
  transform: translateY(-2px);
}

.result-feedback {
  text-align: center;
  padding: 30px;
  border-radius: 15px;
  margin-bottom: 20px;
}

.result-feedback.correct {
  background: #d4edda;
  border: 2px solid #c3e6cb;
  color: #155724;
}

.result-feedback.incorrect {
  background: #f8d7da;
  border: 2px solid #f5c6cb;
  color: #721c24;
}

.result-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.result-icon {
  font-size: 3rem;
}

.result-text {
  font-size: 1.5rem;
  font-weight: bold;
}

.correct-sentence {
  font-size: 1.2rem;
  color: #495057;
  background: white;
  padding: 15px;
  border-radius: 10px;
  border: 1px solid #dee2e6;
}

.next-btn {
  padding: 12px 25px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 20px;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.next-btn:hover {
  background: #0056b3;
  transform: translateY(-2px);
}

.completion-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
}

.celebration {
  text-align: center;
  background: white;
  padding: 50px;
  border-radius: 25px;
  box-shadow: 0 15px 40px rgba(0,0,0,0.2);
  max-width: 500px;
}

.celebration-icon {
  font-size: 4rem;
  margin-bottom: 20px;
}

.celebration h2 {
  color: #28a745;
  font-size: 2.5rem;
  margin-bottom: 15px;
}

.celebration p {
  color: #6c757d;
  font-size: 1.2rem;
  margin-bottom: 30px;
}

.stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 15px;
}

.stat-item {
  text-align: center;
}

.stat-label {
  display: block;
  color: #6c757d;
  font-size: 0.9rem;
  margin-bottom: 5px;
}

.stat-value {
  display: block;
  color: #007bff;
  font-size: 1.5rem;
  font-weight: bold;
}

.completion-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.next-stage-btn, .back-to-map-btn {
  padding: 15px 25px;
  border-radius: 25px;
  text-decoration: none;
  font-weight: bold;
  transition: all 0.3s ease;
}

.next-stage-btn {
  background: #28a745;
  color: white;
}

.next-stage-btn:hover {
  background: #218838;
  transform: translateY(-2px);
}

.back-to-map-btn {
  background: #6c757d;
  color: white;
}

.back-to-map-btn:hover {
  background: #5a6268;
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .sentence-builder-container {
    padding: 10px;
  }
  
  .game-content {
    padding: 20px;
  }
  
  .word-buttons {
    justify-content: center;
  }
  
  .sentence-slots {
    justify-content: center;
  }
  
  .action-buttons {
    flex-direction: column;
    align-items: center;
  }
  
  .completion-actions {
    flex-direction: column;
    align-items: center;
  }
}
</style>
