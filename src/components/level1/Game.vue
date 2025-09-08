import './css/GameStage2.css'
import stageData from './js/GameStage2.js'
<template>
  <div class="game-container">
    <h2 class="title">제 {{ stageId }} 단계 - 단어 맞추기</h2>

    <img class="image" :src="imageUrl" alt="quiz" />

    <div class="word-options">
      <button
        v-for="word in words"
        :key="word"
        @click="checkAnswer(word)"
        class="word-btn"
      >
        {{ word }}
      </button>
    </div>

    <div v-if="result" class="result">
  {{ result }}

     <button v-if="showSpeaker" @click="speak(correctWord)" class="speaker-btn">
      🔊
    </button>
    <router-link
            v-if="showNextButton"
            :to="`/word/level1/stages/${Number(stageId) + 1}`"
            class="next-arrow"
            >
                ➡️
        </router-link>
    </div>
  </div>
</template>



<script>
export default {
  name: "WordGame",
  data() {
    return {
      stageId: 1,         // 当前关卡编号
      result: "",
      words: [],
      correctWord: "",
      imageUrl: "",
      showSpeaker: false, // 控制喇叭图标显示与否
      showNextButton: false //新增控制肩头显示
    };
  },
  created() {
    // 动态获取关卡编号
    this.stageId = this.$route.params.stageId;
    this.loadStage(this.stageId);
  },
    watch: {
    '$route.params.stageId'(newVal) {
      this.stageId = newVal;
      this.loadStage(newVal);
      this.result = "";
      this.showSpeaker = false;
      this.showNextButton = false;
    }
  },
  methods: {
    loadStage(stageId) {
  // 强制转换为字符串也可以
  if (String(stageId) === "1") {
    this.words = ["가방", "우산", "운동화", "강아지", "사과"];
    this.correctWord = "강아지";
    this.imageUrl = "/assets/images/dog.jpg";
  }
    else if(String(stageId) === "2")
  {
    this.words = ["가방", "우산", "운동화", "강아지", "사과"];
    this.correctWord = "우산";
    this.imageUrl = "/assets/images/yusan.jpg";
  }
    else if(String(stageId) === "3")
  {
    this.words = ["가방", "우산", "운동화", "강아지", "사과"];
    this.correctWord = "사과";
    this.imageUrl = "/assets/images/apple.jpg";
  }
   
   else {
    this.words = ["단어1", "단어2", "단어3", "단어4", "단어5"];
    this.correctWord = "단어3";
    this.imageUrl = "/assets/images/dog.jpg";
  }
},


    checkAnswer(word) {
      if (word === this.correctWord) {
        this.result = "빙고! 🎉";
        this.showSpeaker = true; //显示喇叭图标
        this.showNextButton = true; //显示箭头
        this.playCorrectSound(); //显示播放音效
       // this.speak(word);
      } else {
        this.result = "다시 선택해 보세요~ 😅";
        this.showSpeaker = false; //隐藏喇叭图标
      }
    },
    speak(text) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "ko-KR";
      window.speechSynthesis.speak(utter);
    },

    playCorrectSound()
    {
        const audio = new Audio('/sounds/correct.mp3');
        audio.play();
    }
  }
};
</script>




<style scoped>
.game-container {
  text-align: center;
  padding: 30px;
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

.word-btn:hover {
  background-color: #4682b4;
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




.next-arrow {
  position: fixed;
  right: 30px;
  bottom: 30px;
  font-size: 32px;
  cursor: pointer;
  transition: transform 0.3s;
}

.next-arrow:hover {
  transform: scale(1.2);
}
</style>