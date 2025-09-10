<template>
  <div class="background-music">
    <!-- 音乐控制按钮 -->
    <div class="music-controls" :class="{ 'expanded': showControls }">
      <button 
        @click="toggleMusic" 
        class="music-toggle-btn"
        :class="{ 'playing': isPlaying, 'loading': isLoading }"
        :title="isLoading ? '正在加载...' : (isPlaying ? '暂停音乐' : '播放音乐')"
        :disabled="isLoading"
      >
        <span v-if="isLoading">⏳</span>
        <span v-else>{{ isPlaying ? '🎵' : '🔇' }}</span>
      </button>
      
      <!-- 扩展控制面板 -->
      <div v-if="showControls" class="control-panel">
        <div class="volume-control">
          <span class="volume-icon">🔊</span>
          <input 
            type="range" 
            min="0" 
            max="100" 
            v-model="volume" 
            @input="updateVolume"
            class="volume-slider"
          />
          <span class="volume-value">{{ volume }}%</span>
        </div>
        
        <div class="music-info">
          <span class="music-title">{{ currentMusic.title }}</span>
        </div>
      </div>
      
      <!-- 展开/收起按钮 -->
      <button 
        @click="toggleControls" 
        class="expand-btn"
        :title="showControls ? '收起控制' : '展开控制'"
      >
        {{ showControls ? '▼' : '▲' }}
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'BackgroundMusic',
  data() {
    return {
      audio: null,
      isPlaying: false,
      volume: 30, // 默认音量30%
      showControls: false,
      isLoading: false, // 音频生成器加载状态
      currentMusicIndex: 0,
      musicList: [
        {
          title: '快乐的韩语学习',
          src: '/assets/music/happy-korean-learning.mp3',
          fallback: true // 标记为使用备用音频生成器
        },
        {
          title: '儿童乐园',
          src: '/assets/music/children-playground.mp3',
          fallback: true
        },
        {
          title: '学习时光',
          src: '/assets/music/study-time.mp3',
          fallback: true
        }
      ],
      musicGenerator: null
    };
  },
  computed: {
    currentMusic() {
      return this.musicList[this.currentMusicIndex];
    }
  },
  async mounted() {
    await this.initAudio();
    this.loadMusicSettings();
  },
  beforeUnmount() {
    this.cleanup();
  },
  methods: {
    async initAudio() {
      // 尝试加载音频生成器
      try {
        console.log('🎵 开始加载音频生成器...');
        this.isLoading = true;
        
        const script = document.createElement('script');
        script.src = '/assets/music/simple-music.js';
        script.onload = async () => {
          try {
            this.musicGenerator = new window.SimpleMusicGenerator();
            const success = await this.musicGenerator.init();
            
            if (success) {
              console.log('✅ 音频生成器初始化成功');
              // 如果之前是播放状态，自动开始播放
              if (this.isPlaying) {
                this.playMusic();
              }
            } else {
              console.warn('⚠️ 音频生成器初始化失败，将使用传统音频');
              this.musicGenerator = null;
            }
          } catch (error) {
            console.warn('❌ 音频生成器初始化出错:', error);
            this.musicGenerator = null;
          } finally {
            this.isLoading = false;
          }
        };
        script.onerror = () => {
          console.warn('❌ 无法加载音频生成器脚本');
          this.musicGenerator = null;
          this.isLoading = false;
        };
        document.head.appendChild(script);
      } catch (error) {
        console.warn('❌ 无法加载音频生成器:', error);
        this.musicGenerator = null;
        this.isLoading = false;
      }

      // 初始化传统音频播放器
      this.audio = new Audio();
      this.audio.loop = true;
      this.audio.volume = this.volume / 100;
      
      // 音频事件监听
      this.audio.addEventListener('loadstart', this.onLoadStart);
      this.audio.addEventListener('canplay', this.onCanPlay);
      this.audio.addEventListener('play', this.onPlay);
      this.audio.addEventListener('pause', this.onPause);
      this.audio.addEventListener('ended', this.onEnded);
      this.audio.addEventListener('error', this.onError);
      
      // 加载第一首音乐
      this.loadCurrentMusic();
    },
    
    loadCurrentMusic() {
      if (this.audio && this.currentMusic.src) {
        this.audio.src = this.currentMusic.src;
        this.audio.load();
      }
    },
    
    toggleMusic() {
      if (!this.audio) return;
      
      if (this.isPlaying) {
        this.pauseMusic();
      } else {
        this.playMusic();
      }
    },
    
    playMusic() {
      // 优先尝试使用音频生成器（无缝循环）
      if (this.musicGenerator && this.musicGenerator.audioContext) {
        try {
          this.musicGenerator.play();
          this.musicGenerator.setVolume(this.volume / 100);
          this.isPlaying = true;
          this.saveMusicSettings();
          console.log('使用音频生成器播放无缝循环音乐');
          return;
        } catch (error) {
          console.warn('音频生成器播放失败:', error);
        }
      }

      // 回退到传统音频播放
      if (!this.audio) return;
      
      this.audio.play().then(() => {
        this.isPlaying = true;
        this.saveMusicSettings();
        console.log('使用传统音频播放器');
      }).catch(error => {
        console.warn('无法播放背景音乐:', error);
        // 如果无法播放，尝试使用备用音乐
        this.tryFallbackMusic();
      });
    },
    
    pauseMusic() {
      // 停止音频生成器
      if (this.musicGenerator) {
        this.musicGenerator.stop();
      }
      
      // 停止传统音频播放
      if (this.audio) {
        this.audio.pause();
      }
      
      this.isPlaying = false;
      this.saveMusicSettings();
    },
    
    updateVolume() {
      // 更新音频生成器音量（不会中断播放）
      if (this.musicGenerator && this.musicGenerator.isPlaying) {
        this.musicGenerator.setVolume(this.volume / 100);
        console.log('更新音频生成器音量:', this.volume + '%');
      }
      
      // 更新传统音频音量
      if (this.audio) {
        this.audio.volume = this.volume / 100;
      }
      
      this.saveMusicSettings();
    },
    
    toggleControls() {
      this.showControls = !this.showControls;
    },
    
    tryFallbackMusic() {
      // 尝试使用在线音乐作为备用
      const fallbackMusic = [
        'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        'https://www.soundjay.com/misc/sounds/bell-ringing-01.wav'
      ];
      
      if (this.currentMusicIndex < fallbackMusic.length) {
        this.audio.src = fallbackMusic[this.currentMusicIndex];
        this.audio.load();
        this.playMusic();
      }
    },
    
    loadMusicSettings() {
      // 从本地存储加载音乐设置
      const savedSettings = localStorage.getItem('backgroundMusicSettings');
      if (savedSettings) {
        try {
          const settings = JSON.parse(savedSettings);
          this.volume = settings.volume || 30;
          this.isPlaying = settings.isPlaying || false;
          
          // 如果之前是播放状态，自动开始播放
          if (this.isPlaying) {
            this.$nextTick(() => {
              this.playMusic();
            });
          }
        } catch (error) {
          console.warn('加载音乐设置失败:', error);
        }
      }
    },
    
    saveMusicSettings() {
      // 保存音乐设置到本地存储
      const settings = {
        volume: this.volume,
        isPlaying: this.isPlaying,
        timestamp: Date.now()
      };
      
      try {
        localStorage.setItem('backgroundMusicSettings', JSON.stringify(settings));
      } catch (error) {
        console.warn('保存音乐设置失败:', error);
      }
    },
    
    onLoadStart() {
      console.log('开始加载音乐...');
    },
    
    onCanPlay() {
      console.log('音乐可以播放');
    },
    
    onPlay() {
      this.isPlaying = true;
    },
    
    onPause() {
      this.isPlaying = false;
    },
    
    onEnded() {
      this.isPlaying = false;
    },
    
    onError(error) {
      console.warn('音乐播放错误:', error);
      this.isPlaying = false;
    },
    
    cleanup() {
      // 清理音频生成器
      if (this.musicGenerator) {
        this.musicGenerator.stop();
        this.musicGenerator = null;
      }
      
      // 清理传统音频
      if (this.audio) {
        this.audio.pause();
        this.audio.removeEventListener('loadstart', this.onLoadStart);
        this.audio.removeEventListener('canplay', this.onCanPlay);
        this.audio.removeEventListener('play', this.onPlay);
        this.audio.removeEventListener('pause', this.onPause);
        this.audio.removeEventListener('ended', this.onEnded);
        this.audio.removeEventListener('error', this.onError);
        this.audio = null;
      }
    }
  }
};
</script>

<style scoped>
.background-music {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
}

.music-controls {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 25px;
  padding: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  border: 2px solid rgba(255, 182, 193, 0.3);
}

.music-controls.expanded {
  flex-direction: column;
  align-items: stretch;
  min-width: 200px;
}

.music-toggle-btn {
  width: 50px;
  height: 50px;
  border: none;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
  font-size: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 10px rgba(255, 154, 158, 0.3);
}

.music-toggle-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 15px rgba(255, 154, 158, 0.4);
}

.music-toggle-btn.playing {
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

.control-panel {
  margin-top: 10px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 15px;
  border: 1px solid rgba(255, 182, 193, 0.2);
}

.volume-control {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.volume-icon {
  font-size: 16px;
  color: #ff69b4;
}

.volume-slider {
  flex: 1;
  height: 6px;
  border-radius: 3px;
  background: #ddd;
  outline: none;
  -webkit-appearance: none;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ff69b4;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(255, 105, 180, 0.3);
}

.volume-slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ff69b4;
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 6px rgba(255, 105, 180, 0.3);
}

.volume-value {
  font-size: 12px;
  color: #666;
  min-width: 35px;
  text-align: right;
}

.music-info {
  text-align: center;
  padding: 5px;
  background: rgba(255, 182, 193, 0.1);
  border-radius: 8px;
}

.music-title {
  font-size: 12px;
  color: #ff69b4;
  font-weight: bold;
}

.expand-btn {
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 182, 193, 0.3);
  color: #ff69b4;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 8px;
}

.expand-btn:hover {
  background: rgba(255, 182, 193, 0.5);
  transform: scale(1.1);
}

.music-controls.expanded .expand-btn {
  margin-left: 0;
  margin-top: 8px;
  align-self: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .background-music {
    top: 10px;
    right: 10px;
  }
  
  .music-controls {
    padding: 6px;
  }
  
  .music-toggle-btn {
    width: 45px;
    height: 45px;
    font-size: 20px;
  }
  
  .control-panel {
    min-width: 180px;
  }
}

/* 深色模式支持 */
@media (prefers-color-scheme: dark) {
  .music-controls {
    background: rgba(30, 30, 30, 0.95);
    border-color: rgba(255, 182, 193, 0.2);
  }
  
  .control-panel {
    background: rgba(40, 40, 40, 0.8);
    border-color: rgba(255, 182, 193, 0.1);
  }
  
  .volume-value {
    color: #ccc;
  }
}
</style>
