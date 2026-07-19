/**
 * 1940 - 永恒战场
 * 主入口文件
 */

import { Game } from './core/Game.js';
import { audioSystem } from './systems/Audio.js';

// ===== 全局变量 =====
let game = null;
let currentScreen = 'main-menu';

// ===== DOM元素 =====
const screens = {
  mainMenu: document.getElementById('main-menu'),
  garage: document.getElementById('garage-screen'),
  settings: document.getElementById('settings-screen'),
  about: document.getElementById('about-screen'),
  game: document.getElementById('game-screen'),
  loading: document.getElementById('loading-screen')
};

const buttons = {
  start: document.getElementById('btn-start'),
  garage: document.getElementById('btn-garage'),
  settings: document.getElementById('btn-settings'),
  about: document.getElementById('btn-about'),
  backGarage: document.getElementById('btn-back-garage'),
  backSettings: document.getElementById('btn-back-settings'),
  backAbout: document.getElementById('btn-back-about'),
  pause: document.getElementById('btn-pause'),
  resume: document.getElementById('btn-resume'),
  quit: document.getElementById('btn-quit'),
  respawn: document.getElementById('btn-respawn')
};

const hudElements = {
  healthFill: document.getElementById('health-fill'),
  healthText: document.getElementById('health-text'),
  ammoRemaining: document.getElementById('ammo-remaining'),
  reloadFill: document.getElementById('reload-fill'),
  penetrationValue: document.getElementById('penetration-value'),
  scoreAllies: document.getElementById('score-allies'),
  scoreAxis: document.getElementById('score-axis'),
  gameTime: document.getElementById('game-time'),
  fpsDisplay: document.getElementById('fps-display'),
  hitMarker: document.getElementById('hit-marker')
};

// ===== 初始化 =====
document.addEventListener('DOMContentLoaded', () => {
  console.log('1940 - 永恒战场');
  console.log('Initializing...');
  
  // 初始化音效系统
  audioSystem.init();
  
  // 绑定事件
  bindEvents();
  
  // 显示主菜单
  showScreen('main-menu');
  
  console.log('Ready!');
});

// ===== 事件绑定 =====
function bindEvents() {
  // 主菜单按钮
  buttons.start?.addEventListener('click', () => {
    audioSystem.play('click');
    startGame();
  });
  
  buttons.garage?.addEventListener('click', () => {
    audioSystem.play('click');
    showScreen('garage-screen');
  });
  
  buttons.settings?.addEventListener('click', () => {
    audioSystem.play('click');
    showScreen('settings-screen');
  });
  
  buttons.about?.addEventListener('click', () => {
    audioSystem.play('click');
    showScreen('about-screen');
  });
  
  // 返回按钮
  buttons.backGarage?.addEventListener('click', () => {
    audioSystem.play('click');
    showScreen('main-menu');
  });
  
  buttons.backSettings?.addEventListener('click', () => {
    audioSystem.play('click');
    showScreen('main-menu');
  });
  
  buttons.backAbout?.addEventListener('click', () => {
    audioSystem.play('click');
    showScreen('main-menu');
  });
  
  // 游戏内按钮
  buttons.pause?.addEventListener('click', () => {
    audioSystem.play('click');
    pauseGame();
  });
  
  buttons.resume?.addEventListener('click', () => {
    audioSystem.play('click');
    resumeGame();
  });
  
  buttons.quit?.addEventListener('click', () => {
    audioSystem.play('click');
    quitGame();
  });
  
  buttons.respawn?.addEventListener('click', () => {
    audioSystem.play('click');
    respawnPlayer();
  });
  
  // 设置界面
  bindSettingsEvents();
  
  // 键盘事件
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (currentScreen === 'game-screen') {
        if (game?.state === 'playing') {
          pauseGame();
        } else if (game?.state === 'paused') {
          resumeGame();
        }
      }
    }
  });
}

// ===== 设置界面事件 =====
function bindSettingsEvents() {
  // 音量滑块
  const volumeMaster = document.getElementById('volume-master');
  const volumeSfx = document.getElementById('volume-sfx');
  const volumeMusic = document.getElementById('volume-music');
  
  volumeMaster?.addEventListener('input', (e) => {
    const value = e.target.value / 100;
    audioSystem.setMasterVolume(value);
    document.getElementById('volume-master-value').textContent = `${e.target.value}%`;
    localStorage.setItem('volume-master', e.target.value);
  });
  
  volumeSfx?.addEventListener('input', (e) => {
    const value = e.target.value / 100;
    audioSystem.setSfxVolume(value);
    document.getElementById('volume-sfx-value').textContent = `${e.target.value}%`;
    localStorage.setItem('volume-sfx', e.target.value);
  });
  
  volumeMusic?.addEventListener('input', (e) => {
    const value = e.target.value / 100;
    audioSystem.setMusicVolume(value);
    document.getElementById('volume-music-value').textContent = `${e.target.value}%`;
    localStorage.setItem('volume-music', e.target.value);
  });
  
  // FPS显示
  const showFps = document.getElementById('show-fps');
  showFps?.addEventListener('change', (e) => {
    localStorage.setItem('show-fps', e.target.checked);
    if (hudElements.fpsDisplay) {
      hudElements.fpsDisplay.style.display = e.target.checked ? 'block' : 'none';
    }
  });
  
  // 加载保存的设置
  loadSettings();
}

// ===== 加载设置 =====
function loadSettings() {
  const savedMaster = localStorage.getItem('volume-master');
  const savedSfx = localStorage.getItem('volume-sfx');
  const savedMusic = localStorage.getItem('volume-music');
  const savedFps = localStorage.getItem('show-fps');
  
  if (savedMaster) {
    document.getElementById('volume-master').value = savedMaster;
    audioSystem.setMasterVolume(savedMaster / 100);
    document.getElementById('volume-master-value').textContent = `${savedMaster}%`;
  }
  
  if (savedSfx) {
    document.getElementById('volume-sfx').value = savedSfx;
    audioSystem.setSfxVolume(savedSfx / 100);
    document.getElementById('volume-sfx-value').textContent = `${savedSfx}%`;
  }
  
  if (savedMusic) {
    document.getElementById('volume-music').value = savedMusic;
    audioSystem.setMusicVolume(savedMusic / 100);
    document.getElementById('volume-music-value').textContent = `${savedMusic}%`;
  }
  
  if (savedFps !== null) {
    document.getElementById('show-fps').checked = savedFps === 'true';
    if (hudElements.fpsDisplay) {
      hudElements.fpsDisplay.style.display = savedFps === 'true' ? 'block' : 'none';
    }
  }
}

// ===== 屏幕切换 =====
function showScreen(screenId) {
  // 隐藏所有屏幕
  Object.values(screens).forEach(screen => {
    if (screen) {
      screen.classList.remove('active');
    }
  });
  
  // 显示目标屏幕
  const targetScreen = document.getElementById(screenId);
  if (targetScreen) {
    targetScreen.classList.add('active');
    currentScreen = screenId;
  }
}

// ===== 游戏控制 =====
async function startGame() {
  // 显示加载界面
  showScreen('loading-screen');
  
  // 模拟加载
  const loadingProgress = document.getElementById('loading-progress');
  const loadingPercent = document.getElementById('loading-percent');
  
  for (let i = 0; i <= 100; i += 10) {
    if (loadingProgress) loadingProgress.style.width = `${i}%`;
    if (loadingPercent) loadingPercent.textContent = `${i}%`;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  // 创建游戏实例
  if (!game) {
    game = new Game();
    await game.init();
    
    // 监听游戏事件
    bindGameEvents();
  }
  
  // 显示游戏界面
  showScreen('game-screen');
  
  // 开始游戏
  game.startGame();
  
  // 解锁音效
  await audioSystem.unlock();
  
  // 播放背景音乐
  // audioSystem.playMusic('assets/audio/music/battle_theme.mp3');
}

function pauseGame() {
  if (game && game.state === 'playing') {
    game.pause();
    document.getElementById('pause-menu')?.classList.remove('hidden');
  }
}

function resumeGame() {
  if (game && game.state === 'paused') {
    game.resume();
    document.getElementById('pause-menu')?.classList.add('hidden');
  }
}

function quitGame() {
  if (game) {
    game.quit();
  }
  document.getElementById('pause-menu')?.classList.add('hidden');
  document.getElementById('death-screen')?.classList.add('hidden');
  showScreen('main-menu');
}

function respawnPlayer() {
  if (game) {
    // 重生玩家
    game.player.health = game.player.maxHealth;
    game.player.x = 150;
    game.player.y = game.mapHeight / 2;
    game.player.ammo = game.player.maxAmmo;
    game.player.reloading = false;
    
    // 重置模块
    for (const module of Object.values(game.player.modules)) {
      module.health = module.maxHealth;
      module.destroyed = false;
    }
    
    game.state = 'playing';
    game.gameLoop.resume();
  }
  document.getElementById('death-screen')?.classList.add('hidden');
}

// ===== 游戏事件绑定 =====
function bindGameEvents() {
  if (!game) return;
  
  // FPS更新
  game.eventBus.on('fps:update', (fps) => {
    if (hudElements.fpsDisplay) {
      hudElements.fpsDisplay.textContent = `FPS: ${fps}`;
    }
  });
  
  // 游戏更新
  game.eventBus.on('game:update', ({ gameTime }) => {
    updateHUD(gameTime);
  });
  
  // 坦克开火
  game.eventBus.on('tank:fire', ({ tank }) => {
    audioSystem.play3D('fire', tank, game.player);
  });
  
  // 坦克命中
  game.eventBus.on('tank:hit', ({ tank, damage, penetration }) => {
    if (penetration) {
      audioSystem.play('hit');
      showHitMarker();
    }
  });
  
  // 跳弹
  game.eventBus.on('tank:ricochet', ({ tank }) => {
    audioSystem.play('ricochet');
  });
  
  // 坦克被击毁
  game.eventBus.on('tank:destroyed', ({ tank, killer }) => {
    audioSystem.play('explosion');
    
    if (tank.isPlayer) {
      // 玩家死亡
      showDeathScreen(killer);
    }
  });
  
  // 玩家死亡
  game.eventBus.on('game:playerDeath', ({ killer }) => {
    showDeathScreen(killer);
  });
  
  // 装填完成
  game.eventBus.on('tank:reload:complete', (tank) => {
    if (tank.isPlayer) {
      audioSystem.play('reload');
    }
  });
}

// ===== HUD更新 =====
function updateHUD(gameTime) {
  if (!game || !game.player) return;
  
  const player = game.player;
  
  // 生命值
  const healthPercent = (player.health / player.maxHealth) * 100;
  if (hudElements.healthFill) {
    hudElements.healthFill.style.width = `${healthPercent}%`;
    hudElements.healthFill.className = 'health-fill';
    if (healthPercent < 25) {
      hudElements.healthFill.classList.add('low');
    } else if (healthPercent < 50) {
      hudElements.healthFill.classList.add('medium');
    }
  }
  if (hudElements.healthText) {
    hudElements.healthText.textContent = `${Math.max(0, Math.floor(player.health))}/${player.maxHealth}`;
  }
  
  // 弹药
  if (hudElements.ammoRemaining) {
    hudElements.ammoRemaining.textContent = player.ammo;
  }
  
  // 装填进度
  if (hudElements.reloadFill) {
    if (player.reloading) {
      const reloadProgress = 1 - (player.reloadTimer / player.gun.reloadTime);
      hudElements.reloadFill.style.width = `${reloadProgress * 100}%`;
    } else {
      hudElements.reloadFill.style.width = '100%';
    }
  }
  
  // 穿深
  if (hudElements.penetrationValue) {
    hudElements.penetrationValue.textContent = player.gun.penetration;
  }
  
  // 分数
  if (hudElements.scoreAllies) {
    hudElements.scoreAllies.textContent = game.scores.allies;
  }
  if (hudElements.scoreAxis) {
    hudElements.scoreAxis.textContent = game.scores.axis;
  }
  
  // 时间
  if (hudElements.gameTime) {
    const remaining = Math.max(0, game.matchDuration - gameTime);
    const minutes = Math.floor(remaining / 60);
    const seconds = Math.floor(remaining % 60);
    hudElements.gameTime.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  
  // 模块状态
  updateModuleStatus(player);
}

// ===== 模块状态更新 =====
function updateModuleStatus(player) {
  for (const [name, module] of Object.entries(player.modules)) {
    const element = document.getElementById(`module-${name}`);
    if (!element) continue;
    
    const fill = element.querySelector('.module-fill');
    if (fill) {
      const healthPercent = (module.health / module.maxHealth) * 100;
      fill.style.width = `${healthPercent}%`;
    }
    
    element.classList.remove('damaged', 'destroyed');
    if (module.destroyed) {
      element.classList.add('destroyed');
    } else if (module.health < module.maxHealth * 0.5) {
      element.classList.add('damaged');
    }
  }
}

// ===== 命中提示 =====
function showHitMarker() {
  if (hudElements.hitMarker) {
    hudElements.hitMarker.classList.remove('hidden');
    hudElements.hitMarker.classList.add('visible');
    
    setTimeout(() => {
      hudElements.hitMarker.classList.remove('visible');
      hudElements.hitMarker.classList.add('hidden');
    }, 200);
  }
}

// ===== 死亡界面 =====
function showDeathScreen(killer) {
  const deathScreen = document.getElementById('death-screen');
  const killerName = document.getElementById('killer-name');
  const respawnTimer = document.getElementById('respawn-timer');
  
  if (killerName) {
    killerName.textContent = killer?.name || '未知';
  }
  
  deathScreen?.classList.remove('hidden');
  
  // 倒计时
  let timeLeft = 5;
  if (respawnTimer) {
    respawnTimer.textContent = timeLeft;
  }
  
  const timerInterval = setInterval(() => {
    timeLeft--;
    if (respawnTimer) {
      respawnTimer.textContent = timeLeft;
    }
    
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      respawnPlayer();
    }
  }, 1000);
}

// ===== 导出到全局（用于调试） =====
window.game1940 = {
  game,
  audioSystem,
  startGame,
  pauseGame,
  resumeGame,
  quitGame
};
