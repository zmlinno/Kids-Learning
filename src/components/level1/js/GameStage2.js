export default {
  name: "GameStage2",
  data() {
    return {
      stageId: 2,
      words: [],
      correctWord: "",
      imageUrl: "",
      result: "",
      showSpeaker: false,
      showNextButton: false,
    };
  },
  created() {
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
      if (String(stageId) === "2") {
        this.words = ["가방", "우산", "운동화", "강아지", "사과"];
        this.correctWord = "우산";
        this.imageUrl = "/assets/images/umbrella.jpg";
      }
    },
    checkAnswer(word) {
      if (word === this.correctWord) {
        this.result = "빙고! 🎉";
        this.showSpeaker = true;
        this.showNextButton = true;
        this.playCorrectSound();
      } else {
        this.result = "다시 선택해 보세요~ 😅";
        this.showSpeaker = false;
        this.showNextButton = false;
      }
    },
    speak(text) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "ko-KR";
      window.speechSynthesis.speak(utter);
    },
    playCorrectSound() {
      const audio = new Audio("/assets/sounds/correct.mp3");
      audio.play();
    }
  }
};