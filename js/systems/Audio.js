/**
 * AudioSystem - 音效系统
 * 使用Web Audio API管理游戏音效和音乐
 */
export class AudioSystem {
  constructor() {
    this.context = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicGain = null;
    
    // 音效缓存
    this.sounds = new Map();
    this.music = null;
    
    // 音量设置
    this.volumes = {
      master: 0.7,
      sfx: 0.8,
      music: 0.5
    };
    
    // 是否已解锁
    this.unlocked = false;
    
    // 初始化状态
    this.initialized = false;
  }
  
  /**
   * 初始化音效系统
   */
  async init() {
    try {
      // 创建音频上下文
      this.context = new (window.AudioContext || window.webkitAudioContext)();
      
      // 创建增益节点
      this.masterGain = this.context.createGain();
      this.sfxGain = this.context.createGain();
      this.musicGain = this.context.createGain();
      
      // 连接节点
      this.sfxGain.connect(this.masterGain);
      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(this.context.destination);
      
      // 设置初始音量
      this.setMasterVolume(this.volumes.master);
      this.setSfxVolume(this.volumes.sfx);
      this.setMusicVolume(this.volumes.music);
      
      this.initialized = true;
      console.log('Audio system initialized');
      
      // 监听用户交互以解锁音频
      this.setupUnlockListener();
      
    } catch (error) {
      console.warn('Failed to initialize audio system:', error);
    }
  }
  
  /**
   * 设置用户交互解锁音频
   */
  setupUnlockListener() {
    const unlock = () => {
      if (this.context && this.context.state === 'suspended') {
        this.context.resume();
      }
      this.unlocked = true;
      
      // 移除监听器
      document.removeEventListener('click', unlock);
      document.removeEventListener('keydown', unlock);
      document.removeEventListener('touchstart', unlock);
    };
    
    document.addEventListener('click', unlock);
    document.addEventListener('keydown', unlock);
    document.addEventListener('touchstart', unlock);
  }
  
  /**
   * 解锁音频（需要在用户交互后调用）
   */
  async unlock() {
    if (this.context && this.context.state === 'suspended') {
      await this.context.resume();
    }
    this.unlocked = true;
  }
  
  // ===== 音量控制 =====
  
  /**
   * 设置主音量
   * @param {number} volume - 音量 (0-1)
   */
  setMasterVolume(volume) {
    this.volumes.master = Math.max(0, Math.min(1, volume));
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.volumes.master, this.context.currentTime);
    }
  }
  
  /**
   * 设置音效音量
   * @param {number} volume - 音量 (0-1)
   */
  setSfxVolume(volume) {
    this.volumes.sfx = Math.max(0, Math.min(1, volume));
    if (this.sfxGain) {
      this.sfxGain.gain.setValueAtTime(this.volumes.sfx, this.context.currentTime);
    }
  }
  
  /**
   * 设置音乐音量
   * @param {number} volume - 音量 (0-1)
   */
  setMusicVolume(volume) {
    this.volumes.music = Math.max(0, Math.min(1, volume));
    if (this.musicGain) {
      this.musicGain.gain.setValueAtTime(this.volumes.music, this.context.currentTime);
    }
  }
  
  /**
   * 获取主音量
   * @returns {number}
   */
  getMasterVolume() {
    return this.volumes.master;
  }
  
  // ===== 音效播放 =====
  
  /**
   * 加载音效
   * @param {string} name - 音效名称
   * @param {string} path - 音效路径
   * @returns {Promise<void>}
   */
  async loadSound(name, path) {
    if (!this.initialized) return;
    
    try {
      const response = await fetch(path);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.context.decodeAudioData(arrayBuffer);
      this.sounds.set(name, audioBuffer);
    } catch (error) {
      console.warn(`Failed to load sound ${name}:`, error);
    }
  }
  
  /**
   * 批量加载音效
   * @param {Array<{name: string, path: string}>} soundList - 音效列表
   * @param {Function} onProgress - 进度回调
   */
  async loadSounds(soundList, onProgress) {
    let loaded = 0;
    
    for (const sound of soundList) {
      await this.loadSound(sound.name, sound.path);
      loaded++;
      if (onProgress) {
        onProgress(loaded / soundList.length);
      }
    }
  }
  
  /**
   * 播放音效
   * @param {string} name - 音效名称
   * @param {Object} options - 播放选项
   * @returns {AudioBufferSourceNode|null}
   */
  play(name, options = {}) {
    if (!this.initialized || !this.unlocked) return null;
    
    const buffer = this.sounds.get(name);
    if (!buffer) {
      // 如果音效未加载，使用内置生成的音效
      return this.playSynth(name, options);
    }
    
    const {
      volume = 1,
      playbackRate = 1,
      loop = false
    } = options;
    
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = playbackRate;
    source.loop = loop;
    
    // 创建音量控制
    const gainNode = this.context.createGain();
    gainNode.gain.value = volume;
    
    source.connect(gainNode);
    gainNode.connect(this.sfxGain);
    
    source.start(0);
    
    return source;
  }
  
  /**
   * 播放合成音效（内置音效）
   * @param {string} name - 音效名称
   * @param {Object} options - 选项
   * @returns {OscillatorNode|null}
   */
  playSynth(name, options = {}) {
    if (!this.initialized || !this.unlocked) return null;
    
    const { volume = 0.3 } = options;
    
    const oscillator = this.context.createOscillator();
    const gainNode = this.context.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.sfxGain);
    
    switch (name) {
      case 'fire':
        // 开火音效
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(150, this.context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(50, this.context.currentTime + 0.1);
        gainNode.gain.setValueAtTime(volume, this.context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.2);
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + 0.2);
        break;
        
      case 'ricochet':
        // 跳弹音效
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(2000, this.context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(500, this.context.currentTime + 0.1);
        gainNode.gain.setValueAtTime(volume * 0.5, this.context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.15);
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + 0.15);
        break;
        
      case 'hit':
        // 命中音效
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(200, this.context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, this.context.currentTime + 0.05);
        gainNode.gain.setValueAtTime(volume * 0.6, this.context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + 0.1);
        break;
        
      case 'explosion':
        // 爆炸音效
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(100, this.context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(20, this.context.currentTime + 0.3);
        gainNode.gain.setValueAtTime(volume, this.context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.4);
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + 0.4);
        break;
        
      case 'reload':
        // 装填音效
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(800, this.context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, this.context.currentTime + 0.1);
        gainNode.gain.setValueAtTime(volume * 0.4, this.context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.15);
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + 0.15);
        break;
        
      case 'click':
        // UI点击音效
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(1000, this.context.currentTime);
        gainNode.gain.setValueAtTime(volume * 0.3, this.context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.05);
        oscillator.start(this.context.currentTime);
        oscillator.stop(this.context.currentTime + 0.05);
        break;
        
      default:
        return null;
    }
    
    return oscillator;
  }
  
  /**
   * 播放3D音效（带空间定位）
   * @param {string} name - 音效名称
   * @param {{ x: number, y: number }} position - 音源位置
   * @param {{ x: number, y: number }} listener - 监听者位置
   * @param {Object} options - 选项
   * @returns {AudioBufferSourceNode|null}
   */
  play3D(name, position, listener, options = {}) {
    if (!this.initialized || !this.unlocked) return null;
    
    const buffer = this.sounds.get(name);
    if (!buffer) return this.play(name, options);
    
    const {
      volume = 1,
      maxDistance = 1000
    } = options;
    
    // 计算距离和音量
    const dx = position.x - listener.x;
    const dy = position.y - listener.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const attenuation = Math.max(0, 1 - distance / maxDistance);
    
    // 创建立体声声像
    const panner = this.context.createStereoPanner();
    const pan = Math.max(-1, Math.min(1, dx / 200));
    panner.pan.value = pan;
    
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    
    const gainNode = this.context.createGain();
    gainNode.gain.value = volume * attenuation;
    
    source.connect(gainNode);
    gainNode.connect(panner);
    panner.connect(this.sfxGain);
    
    source.start(0);
    
    return source;
  }
  
  // ===== 音乐播放 =====
  
  /**
   * 播放背景音乐
   * @param {string} path - 音乐路径
   * @param {Object} options - 选项
   * @returns {Promise<HTMLAudioElement>}
   */
  async playMusic(path, options = {}) {
    const { loop = true, fadeIn = true } = options;
    
    // 停止当前音乐
    this.stopMusic();
    
    // 创建音频元素
    this.music = new Audio(path);
    this.music.loop = loop;
    this.music.volume = fadeIn ? 0 : this.volumes.music;
    
    // 连接到音乐增益节点
    // 注意：Web Audio API和HTML5 Audio的集成比较复杂
    // 这里使用简单的HTML5 Audio方式
    
    try {
      await this.music.play();
      
      if (fadeIn) {
        // 淡入效果
        const fadeInterval = setInterval(() => {
          if (this.music && this.music.volume < this.volumes.music) {
            this.music.volume = Math.min(this.music.volume + 0.05, this.volumes.music);
          } else {
            clearInterval(fadeInterval);
          }
        }, 50);
      }
    } catch (error) {
      console.warn('Failed to play music:', error);
    }
    
    return this.music;
  }
  
  /**
   * 停止背景音乐
   * @param {boolean} fadeOut - 是否淡出
   */
  stopMusic(fadeOut = true) {
    if (!this.music) return;
    
    if (fadeOut) {
      const fadeInterval = setInterval(() => {
        if (this.music && this.music.volume > 0.05) {
          this.music.volume -= 0.05;
        } else {
          if (this.music) {
            this.music.pause();
            this.music = null;
          }
          clearInterval(fadeInterval);
        }
      }, 50);
    } else {
      this.music.pause();
      this.music = null;
    }
  }
  
  /**
   * 暂停音乐
   */
  pauseMusic() {
    if (this.music) {
      this.music.pause();
    }
  }
  
  /**
   * 恢复音乐
   */
  resumeMusic() {
    if (this.music) {
      this.music.play();
    }
  }
  
  // ===== 工具方法 =====
  
  /**
   * 生成随机音效变体
   * @param {string} name - 基础音效名称
   * @param {number} count - 变体数量
   * @returns {string}
   */
  getRandomVariant(name, count = 3) {
    const index = Math.floor(Math.random() * count) + 1;
    return `${name}_${index}`;
  }
  
  /**
   * 销毁音效系统
   */
  destroy() {
    this.stopMusic(false);
    
    if (this.context) {
      this.context.close();
    }
    
    this.sounds.clear();
    this.initialized = false;
  }
}

// 全局音效系统实例
export const audioSystem = new AudioSystem();
