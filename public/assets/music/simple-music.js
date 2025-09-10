// 简单的音频生成器 - 使用Web Audio API生成儿童友好的背景音乐
// 这个文件可以在浏览器中运行，生成简单的测试音频

class SimpleMusicGenerator {
  constructor() {
    this.audioContext = null;
    this.isPlaying = false;
    this.audioBuffer = null;
    this.gainNode = null;
    this.currentSource = null;
    this.volume = 0.3; // 默认音量
  }

  // 初始化音频上下文
  async init() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      await this.generateMusic();
      this.initVisibilityListener(); // 初始化页面可见性监听
      return true;
    } catch (error) {
      console.error('音频初始化失败:', error);
      return false;
    }
  }

  // 生成简单的儿童友好音乐（异步优化版本）
  async generateMusic() {
    const duration = 8; // 8秒循环，减少计算量
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);

    console.log('🎵 开始生成音频，循环时长:', duration, '秒');

    // 简化的旋律，确保无缝循环
    const melody = [
      { freq: 261.63, duration: 1.0 }, // C4
      { freq: 329.63, duration: 1.0 }, // E4
      { freq: 392.00, duration: 1.0 }, // G4
      { freq: 523.25, duration: 2.0 }, // C5
      { freq: 392.00, duration: 1.0 }, // G4
      { freq: 329.63, duration: 1.0 }, // E4
      { freq: 261.63, duration: 1.0 }, // C4
    ];

    // 使用分块处理避免阻塞主线程
    const chunkSize = 1024; // 每次处理1024个样本
    let time = 0;
    
    for (const note of melody) {
      const noteSamples = Math.floor(note.duration * sampleRate);
      const endTime = Math.min(time + noteSamples, data.length);
      
      // 预计算常量
      const freq = note.freq;
      const twoPiFreq = 2 * Math.PI * freq;
      const twoPiFreq2 = 2 * Math.PI * freq * 2;
      
      // 分块处理
      for (let start = time; start < endTime; start += chunkSize) {
        const chunkEnd = Math.min(start + chunkSize, endTime);
        
        for (let i = start; i < chunkEnd; i++) {
          const t = i / sampleRate;
          // 简化的包络和和声
          const envelope = 0.15 + 0.05 * Math.sin(2 * Math.PI * t * 0.3);
          const fundamental = Math.sin(twoPiFreq * t);
          const harmonic = 0.2 * Math.sin(twoPiFreq2 * t);
          data[i] = (fundamental + harmonic) * envelope;
        }
        
        // 每处理一个块后让出控制权
        if (start % (chunkSize * 4) === 0) {
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      }
      time = endTime;
    }

    // 简化的淡入淡出处理
    const fadeSamples = Math.floor(0.05 * sampleRate); // 0.05秒淡入淡出
    for (let i = 0; i < fadeSamples; i++) {
      data[i] *= i / fadeSamples;
    }
    for (let i = data.length - fadeSamples; i < data.length; i++) {
      data[i] *= (data.length - i) / fadeSamples;
    }

    this.audioBuffer = buffer;
    console.log('🎵 音频生成完成，循环时长:', duration, '秒');
  }

  // 播放音乐
  play() {
    if (!this.audioContext || !this.audioBuffer || this.isPlaying) return;

    // 创建音量控制节点
    this.gainNode = this.audioContext.createGain();
    this.gainNode.gain.value = this.volume;
    this.gainNode.connect(this.audioContext.destination);

    // 创建音频源
    this.currentSource = this.audioContext.createBufferSource();
    this.currentSource.buffer = this.audioBuffer;
    this.currentSource.loop = true;
    this.currentSource.loopStart = 0;
    this.currentSource.loopEnd = this.audioBuffer.duration;
    this.currentSource.connect(this.gainNode);
    this.currentSource.start();

    this.isPlaying = true;
    console.log('🎵 背景音乐开始播放，循环时长:', this.audioBuffer.duration, '秒');
    
    // 监听音频上下文状态，确保在暂停后能恢复
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume().then(() => {
        console.log('音频上下文已恢复');
      });
    }
  }

  // 停止音乐
  stop() {
    if (this.currentSource) {
      try {
        this.currentSource.stop();
      } catch (e) {
        // 忽略已经停止的音频源错误
      }
      this.currentSource = null;
    }
    if (this.gainNode) {
      this.gainNode.disconnect();
      this.gainNode = null;
    }
    this.isPlaying = false;
    console.log('🔇 背景音乐已停止');
  }

  // 设置音量
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume)); // 限制在0-1之间
    if (this.gainNode) {
      this.gainNode.gain.setValueAtTime(this.volume, this.audioContext.currentTime);
    }
  }

  // 处理页面可见性变化
  handleVisibilityChange() {
    if (document.hidden) {
      // 页面隐藏时暂停音频上下文以节省资源
      if (this.audioContext && this.audioContext.state === 'running') {
        this.audioContext.suspend();
      }
    } else {
      // 页面显示时恢复音频上下文
      if (this.audioContext && this.audioContext.state === 'suspended') {
        this.audioContext.resume().then(() => {
          console.log('页面重新显示，音频上下文已恢复');
        });
      }
    }
  }

  // 初始化页面可见性监听
  initVisibilityListener() {
    document.addEventListener('visibilitychange', () => {
      this.handleVisibilityChange();
    });
  }
}

// 导出给其他模块使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SimpleMusicGenerator;
} else if (typeof window !== 'undefined') {
  window.SimpleMusicGenerator = SimpleMusicGenerator;
}
