/**
 * Game - 游戏主类
 * 管理游戏状态、系统和实体
 */
import { GameLoop } from './GameLoop.js';
import { Canvas } from './Canvas.js';
import { Camera } from './Camera.js';
import { Input } from './Input.js';
import { EventBus } from './EventBus.js';
import { BulletPool, EffectPool } from './ObjectPool.js';

export class Game {
  constructor() {
    // 核心系统
    this.canvas = new Canvas('game-canvas');
    this.camera = new Camera();
    this.input = new Input();
    this.eventBus = new EventBus();
    
    // 对象池
    this.bulletPool = new BulletPool();
    this.effectPool = new EffectPool();
    
    // 游戏状态
    this.state = 'menu'; // menu, playing, paused, gameover
    this.gameTime = 0;
    this.matchDuration = 600; // 10分钟
    
    // 游戏实体
    this.entities = [];
    this.player = null;
    this.enemies = [];
    
    // 分数
    this.scores = {
      allies: 0,
      axis: 0
    };
    
    // 地图
    this.map = null;
    this.mapWidth = 2000;
    this.mapHeight = 2000;
    
    // 游戏循环
    this.gameLoop = new GameLoop(
      this.update.bind(this),
      this.render.bind(this)
    );
    
    // FPS显示
    this.showFps = true;
    this.fpsUpdateTimer = 0;
    
    // 初始化UI引用
    this.ui = null;
  }
  
  /**
   * 初始化游戏
   */
  async init() {
    console.log('Initializing 1940...');
    
    // 初始化输入系统
    this.input.init();
    
    // 初始化摄像机
    this.camera.init();
    
    // 生成地图
    this.generateMap();
    
    // 加载资源
    await this.loadAssets();
    
    console.log('Game initialized successfully');
  }
  
  /**
   * 加载游戏资源
   */
  async loadAssets() {
    // 这里可以加载纹理、音效等
    // 目前使用程序化生成的图形
    console.log('Assets loaded');
  }
  
  /**
   * 生成地图
   */
  generateMap() {
    // 简单的地图生成
    this.map = {
      width: this.mapWidth,
      height: this.mapHeight,
      tiles: [],
      buildings: []
    };
    
    // 生成地形瓦片
    const tileSize = 64;
    const cols = Math.ceil(this.mapWidth / tileSize);
    const rows = Math.ceil(this.mapHeight / tileSize);
    
    for (let y = 0; y < rows; y++) {
      this.map.tiles[y] = [];
      for (let x = 0; x < cols; x++) {
        // 简单的地形生成
        const noise = Math.random();
        let type = 'grass';
        
        if (noise < 0.1) type = 'water';
        else if (noise < 0.2) type = 'mud';
        else if (noise < 0.3) type = 'dirt';
        else if (noise < 0.35) type = 'rock';
        
        this.map.tiles[y][x] = {
          type,
          x: x * tileSize,
          y: y * tileSize,
          size: tileSize
        };
      }
    }
    
    // 添加建筑物
    this.addBuildings();
  }
  
  /**
   * 添加建筑物
   */
  addBuildings() {
    // 基地
    this.map.buildings.push({
      type: 'base',
      x: 100,
      y: this.mapHeight / 2,
      team: 'allies',
      health: 1000,
      maxHealth: 1000
    });
    
    this.map.buildings.push({
      type: 'base',
      x: this.mapWidth - 100,
      y: this.mapHeight / 2,
      team: 'axis',
      health: 1000,
      maxHealth: 1000
    });
    
    // 补给站
    this.map.buildings.push({
      type: 'supply',
      x: this.mapWidth / 2,
      y: this.mapHeight / 3,
      health: 500,
      maxHealth: 500
    });
    
    // 维修站
    this.map.buildings.push({
      type: 'repair',
      x: this.mapWidth / 2,
      y: (this.mapHeight * 2) / 3,
      health: 400,
      maxHealth: 400
    });
  }
  
  /**
   * 开始新游戏
   * @param {Object} tankConfig - 坦克配置
   */
  startGame(tankConfig = {}) {
    this.state = 'playing';
    this.gameTime = 0;
    this.entities = [];
    this.enemies = [];
    
    this.scores = { allies: 0, axis: 0 };
    
    // 创建玩家坦克
    this.player = this.createTank({
      x: 150,
      y: this.mapHeight / 2,
      team: 'allies',
      isPlayer: true,
      ...tankConfig
    });
    
    this.entities.push(this.player);
    
    // 创建敌人
    this.spawnEnemies(5);
    
    // 摄像机跟随玩家
    this.camera.jumpTo(this.player);
    
    // 启动游戏循环
    this.gameLoop.start();
    
    // 更新UI
    this.eventBus.emit('game:start');
  }
  
  /**
   * 创建坦克
   * @param {Object} config - 坦克配置
   * @returns {Object}
   */
  createTank(config) {
    const defaultConfig = {
      x: 0,
      y: 0,
      rotation: 0,
      turretRotation: 0,
      speed: 0,
      maxSpeed: 150,
      turnSpeed: 2,
      turretTurnSpeed: 3,
      health: 500,
      maxHealth: 500,
      armor: {
        front: 50,
        side: 30,
        rear: 20
      },
      gun: {
        penetration: 100,
        damage: 150,
        reloadTime: 3,
        accuracy: 0.95
      },
      team: 'allies',
      isPlayer: false,
      color: '#556B2F',
      name: 'Tank'
    };
    
    const tank = { ...defaultConfig, ...config };
    
    // 模块状态
    tank.modules = {
      engine: { health: 100, maxHealth: 100, destroyed: false },
      tracks: { health: 80, maxHealth: 80, destroyed: false },
      turret: { health: 120, maxHealth: 120, destroyed: false },
      gun: { health: 100, maxHealth: 100, destroyed: false },
      ammoRack: { health: 60, maxHealth: 60, destroyed: false }
    };
    
    // 弹药
    tank.ammo = 30;
    tank.maxAmmo = 30;
    tank.reloading = false;
    tank.reloadTimer = 0;
    
    // AI状态（敌人用）
    tank.aiState = 'patrol';
    tank.aiTarget = null;
    tank.aiTimer = 0;
    
    return tank;
  }
  
  /**
   * 生成敌人
   * @param {number} count - 敌人数量
   */
  spawnEnemies(count) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const distance = 300;
      
      const enemy = this.createTank({
        x: this.mapWidth / 2 + Math.cos(angle) * distance,
        y: this.mapHeight / 2 + Math.sin(angle) * distance,
        team: 'axis',
        color: '#808080',
        name: `Enemy ${i + 1}`
      });
      
      this.entities.push(enemy);
      this.enemies.push(enemy);
    }
  }
  
  /**
   * 更新游戏状态
   * @param {number} deltaTime - 帧间隔时间
   */
  update(deltaTime) {
    if (this.state !== 'playing') return;
    
    // 更新游戏时间
    this.gameTime += deltaTime;
    
    // 检查游戏结束
    if (this.gameTime >= this.matchDuration) {
      this.endGame();
      return;
    }
    
    // 更新玩家
    this.updatePlayer(deltaTime);
    
    // 更新敌人AI
    this.updateEnemies(deltaTime);
    
    // 更新炮弹
    this.updateBullets(deltaTime);
    
    // 更新特效
    this.updateEffects(deltaTime);
    
    // 更新摄像机
    this.camera.follow(this.player);
    this.camera.update(deltaTime);
    
    // 更新输入状态
    this.input.update();
    
    // 发送更新事件
    this.eventBus.emit('game:update', { deltaTime, gameTime: this.gameTime });
  }
  
  /**
   * 更新玩家控制
   * @param {number} deltaTime 
   */
  updatePlayer(deltaTime) {
    if (!this.player || this.player.health <= 0) return;
    
    // 获取移动输入
    const movement = this.input.getMovement();
    
    // 计算目标速度
    let targetSpeed = 0;
    if (movement.y < -0.1) {
      targetSpeed = this.player.maxSpeed;
    } else if (movement.y > 0.1) {
      targetSpeed = -this.player.maxSpeed * 0.5;
    }
    
    // 平滑加速/减速
    const acceleration = 5;
    this.player.speed += (targetSpeed - this.player.speed) * acceleration * deltaTime;
    
    // 计算转向
    let turnInput = movement.x;
    if (turnInput !== 0) {
      this.player.rotation += turnInput * this.player.turnSpeed * deltaTime;
    }
    
    // 应用移动
    if (Math.abs(this.player.speed) > 0.1) {
      this.player.x += Math.cos(this.player.rotation) * this.player.speed * deltaTime;
      this.player.y += Math.sin(this.player.rotation) * this.player.speed * deltaTime;
    }
    
    // 限制在地图范围内
    this.player.x = Math.max(20, Math.min(this.mapWidth - 20, this.player.x));
    this.player.y = Math.max(20, Math.min(this.mapHeight - 20, this.player.y));
    
    // 炮塔跟随鼠标
    const mouseWorld = this.camera.screenToWorld(
      this.input.mousePos.x,
      this.input.mousePos.y
    );
    const dx = mouseWorld.x - this.player.x;
    const dy = mouseWorld.y - this.player.y;
    const targetAngle = Math.atan2(dy, dx);
    
    // 平滑旋转炮塔
    let angleDiff = targetAngle - this.player.turretRotation;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    
    this.player.turretRotation += Math.sign(angleDiff) * 
      Math.min(Math.abs(angleDiff), this.player.turretTurnSpeed * deltaTime);
    
    // 射击
    if (this.input.isMouseDown('left') && !this.player.reloading && this.player.ammo > 0) {
      this.fire(this.player);
    }
    
    // 装填
    if (this.input.isKeyJustPressed('r')) {
      this.startReload(this.player);
    }
    
    // 更新装填计时器
    if (this.player.reloading) {
      this.player.reloadTimer -= deltaTime;
      if (this.player.reloadTimer <= 0) {
        this.player.reloading = false;
        this.player.ammo = this.player.maxAmmo;
        this.eventBus.emit('tank:reload:complete', this.player);
      }
    }
  }
  
  /**
   * 更新敌人AI
   * @param {number} deltaTime 
   */
  updateEnemies(deltaTime) {
    for (const enemy of this.enemies) {
      if (enemy.health <= 0) continue;
      
      // 简单的AI逻辑
      enemy.aiTimer += deltaTime;
      
      // 检测玩家
      const distToPlayer = this.getDistance(enemy, this.player);
      const canSeePlayer = distToPlayer < 500 && this.player.health > 0;
      
      switch (enemy.aiState) {
        case 'patrol':
          // 巡逻时随机移动
          if (enemy.aiTimer > 3) {
            enemy.rotation += (Math.random() - 0.5) * 0.5;
            enemy.aiTimer = 0;
          }
          
          // 发现玩家
          if (canSeePlayer) {
            enemy.aiState = 'chase';
            enemy.aiTarget = this.player;
          }
          break;
          
        case 'chase':
          // 追击玩家
          if (canSeePlayer) {
            const angleToPlayer = Math.atan2(
              this.player.y - enemy.y,
              this.player.x - enemy.x
            );
            
            // 转向玩家
            let angleDiff = angleToPlayer - enemy.rotation;
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
            enemy.rotation += Math.sign(angleDiff) * enemy.turnSpeed * deltaTime;
            
            // 移动
            enemy.speed = enemy.maxSpeed * 0.8;
            enemy.x += Math.cos(enemy.rotation) * enemy.speed * deltaTime;
            enemy.y += Math.sin(enemy.rotation) * enemy.speed * deltaTime;
            
            // 炮塔对准玩家
            enemy.turretRotation = angleToPlayer;
            
            // 进入射程后攻击
            if (distToPlayer < 400 && !enemy.reloading && enemy.ammo > 0) {
              this.fire(enemy);
            }
          } else {
            enemy.aiState = 'patrol';
            enemy.aiTimer = 0;
          }
          
          // 血量过低撤退
          if (enemy.health < enemy.maxHealth * 0.3) {
            enemy.aiState = 'retreat';
          }
          break;
          
        case 'retreat':
          // 撤退
          const angleAway = Math.atan2(
            this.player.y - enemy.y,
            this.player.x - enemy.x
          ) + Math.PI;
          
          let angleDiffRetreat = angleAway - enemy.rotation;
          while (angleDiffRetreat > Math.PI) angleDiffRetreat -= Math.PI * 2;
          while (angleDiffRetreat < -Math.PI) angleDiffRetreat += Math.PI * 2;
          enemy.rotation += Math.sign(angleDiffRetreat) * enemy.turnSpeed * deltaTime;
          
          enemy.speed = enemy.maxSpeed;
          enemy.x += Math.cos(enemy.rotation) * enemy.speed * deltaTime;
          enemy.y += Math.sin(enemy.rotation) * enemy.speed * deltaTime;
          
          // 一段时间后恢复巡逻
          if (enemy.aiTimer > 5) {
            enemy.aiState = 'patrol';
            enemy.aiTimer = 0;
          }
          break;
      }
      
      // 限制在地图范围内
      enemy.x = Math.max(20, Math.min(this.mapWidth - 20, enemy.x));
      enemy.y = Math.max(20, Math.min(this.mapHeight - 20, enemy.y));
      
      // 更新装填
      if (enemy.reloading) {
        enemy.reloadTimer -= deltaTime;
        if (enemy.reloadTimer <= 0) {
          enemy.reloading = false;
          enemy.ammo = enemy.maxAmmo;
        }
      }
    }
  }
  
  /**
   * 开火
   * @param {Object} tank - 坦克
   */
  fire(tank) {
    if (tank.reloading || tank.ammo <= 0) return;
    
    // 消耗弹药
    tank.ammo--;
    tank.reloading = true;
    tank.reloadTimer = tank.gun.reloadTime;
    
    // 创建炮弹
    const bulletX = tank.x + Math.cos(tank.turretRotation) * 30;
    const bulletY = tank.y + Math.sin(tank.turretRotation) * 30;
    
    const bullet = this.bulletPool.get(
      bulletX,
      bulletY,
      Math.cos(tank.turretRotation) * 500,
      Math.sin(tank.turretRotation) * 500,
      tank.gun.damage,
      tank.gun.penetration
    );
    
    bullet.owner = tank;
    
    // 发送事件
    this.eventBus.emit('tank:fire', { tank, bullet });
    
    // 摄像机抖动
    if (tank.isPlayer) {
      this.camera.shake(5, 0.1);
    }
  }
  
  /**
   * 开始装填
   * @param {Object} tank - 坦克
   */
  startReload(tank) {
    if (tank.reloading || tank.ammo >= tank.maxAmmo) return;
    
    tank.reloading = true;
    tank.reloadTimer = tank.gun.reloadTime;
    
    this.eventBus.emit('tank:reload:start', tank);
  }
  
  /**
   * 更新炮弹
   * @param {number} deltaTime 
   */
  updateBullets(deltaTime) {
    this.bulletPool.forEach(bullet => {
      if (!bullet.active) return;
      
      // 更新位置
      bullet.x += bullet.vx * deltaTime;
      bullet.y += bullet.vy * deltaTime;
      
      // 减少生命周期
      bullet.lifetime -= deltaTime;
      
      // 检查碰撞
      this.checkBulletCollision(bullet);
      
      // 超时或出界销毁
      if (bullet.lifetime <= 0 || 
          bullet.x < 0 || bullet.x > this.mapWidth ||
          bullet.y < 0 || bullet.y > this.mapHeight) {
        this.bulletPool.release(bullet);
      }
    });
  }
  
  /**
   * 检查炮弹碰撞
   * @param {Object} bullet - 炮弹
   */
  checkBulletCollision(bullet) {
    for (const entity of this.entities) {
      if (entity === bullet.owner) continue;
      if (entity.health <= 0) continue;
      
      const dist = this.getDistance(bullet, entity);
      if (dist < 20) {
        // 命中！
        this.hitTank(entity, bullet);
        this.bulletPool.release(bullet);
        return;
      }
    }
  }
  
  /**
   * 坦克被命中
   * @param {Object} tank - 被命中的坦克
   * @param {Object} bullet - 炮弹
   */
  hitTank(tank, bullet) {
    // 计算命中角度
    const hitAngle = Math.atan2(bullet.y - tank.y, bullet.x - tank.x);
    const relativeAngle = Math.abs(hitAngle - tank.rotation) % (Math.PI * 2);
    
    // 确定命中部位
    let armor = tank.armor.front;
    if (relativeAngle > Math.PI * 0.75 || relativeAngle < Math.PI * 0.25) {
      armor = tank.armor.rear;
    } else if (relativeAngle > Math.PI * 0.25 && relativeAngle < Math.PI * 0.75) {
      armor = tank.armor.side;
    }
    
    // 穿透判定
    const penetration = bullet.penetration >= armor;
    
    if (penetration) {
      // 穿透成功
      const damage = bullet.damage;
      tank.health -= damage;
      
      // 随机损坏模块
      this.damageRandomModule(tank, damage);
      
      // 创建命中特效
      this.createEffect(bullet.x, bullet.y, 'penetration');
      
      // 发送事件
      this.eventBus.emit('tank:hit', { tank, damage, penetration: true });
      
      // 检查是否击毁
      if (tank.health <= 0) {
        this.tankDestroyed(tank, bullet.owner);
      }
    } else {
      // 跳弹
      this.createEffect(bullet.x, bullet.y, 'ricochet');
      this.eventBus.emit('tank:ricochet', { tank, bullet });
    }
  }
  
  /**
   * 损坏随机模块
   * @param {Object} tank - 坦克
   * @param {number} damage - 伤害
   */
  damageRandomModule(tank, damage) {
    const moduleNames = Object.keys(tank.modules);
    const moduleName = moduleNames[Math.floor(Math.random() * moduleNames.length)];
    const module = tank.modules[moduleName];
    
    if (!module.destroyed) {
      module.health -= damage * 0.3;
      
      if (module.health <= 0) {
        module.health = 0;
        module.destroyed = true;
        
        this.eventBus.emit('module:destroyed', { tank, module: moduleName });
      }
    }
  }
  
  /**
   * 坦克被击毁
   * @param {Object} tank - 被击毁的坦克
   * @param {Object} killer - 击杀者
   */
  tankDestroyed(tank, killer) {
    // 创建爆炸特效
    this.createEffect(tank.x, tank.y, 'explosion');
    
    // 更新分数
    if (killer) {
      if (killer.team === 'allies') {
        this.scores.allies++;
      } else {
        this.scores.axis++;
      }
    }
    
    // 发送事件
    this.eventBus.emit('tank:destroyed', { tank, killer });
    
    // 玩家死亡
    if (tank.isPlayer) {
      this.state = 'gameover';
      this.eventBus.emit('game:playerDeath', { killer });
    } else {
      // 敌人重生
      setTimeout(() => {
        this.respawnEnemy(tank);
      }, 5000);
    }
  }
  
  /**
   * 重生敌人
   * @param {Object} tank - 坦克
   */
  respawnEnemy(tank) {
    // 随机位置重生
    tank.x = Math.random() * (this.mapWidth - 200) + 100;
    tank.y = Math.random() * (this.mapHeight - 200) + 100;
    tank.health = tank.maxHealth;
    tank.ammo = tank.maxAmmo;
    tank.reloading = false;
    
    // 重置模块
    for (const module of Object.values(tank.modules)) {
      module.health = module.maxHealth;
      module.destroyed = false;
    }
  }
  
  /**
   * 创建特效
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {string} type - 特效类型
   */
  createEffect(x, y, type) {
    const effect = this.effectPool.get(x, y, type, 8, 0.05);
    this.eventBus.emit('effect:create', effect);
  }
  
  /**
   * 更新特效
   * @param {number} deltaTime 
   */
  updateEffects(deltaTime) {
    this.effectPool.forEach(effect => {
      if (!effect.active) return;
      
      effect.currentFrameTime += deltaTime;
      
      if (effect.currentFrameTime >= effect.frameTime) {
        effect.currentFrameTime = 0;
        effect.frame++;
        
        if (effect.frame >= effect.maxFrame) {
          effect.active = false;
          this.effectPool.release(effect);
        }
      }
    });
  }
  
  /**
   * 结束游戏
   */
  endGame() {
    this.state = 'gameover';
    this.gameLoop.stop();
    
    this.eventBus.emit('game:end', {
      winner: this.scores.allies > this.scores.axis ? 'allies' : 'axis',
      scores: this.scores
    });
  }
  
  /**
   * 渲染游戏
   * @param {number} deltaTime - 帧间隔时间
   */
  render(deltaTime) {
    // 清空画布
    this.canvas.clear('#1a1a1a');
    
    if (this.state === 'playing' || this.state === 'gameover') {
      // 应用摄像机变换
      this.canvas.applyTransform(this.camera);
      
      // 渲染地图
      this.renderMap();
      
      // 渲染建筑物
      this.renderBuildings();
      
      // 渲染实体
      this.renderEntities();
      
      // 渲染炮弹
      this.renderBullets();
      
      // 渲染特效
      this.renderEffects();
      
      // 恢复变换
      this.canvas.restoreTransform(this.camera);
      
      // 渲染小地图
      this.renderMinimap();
      
      // 更新FPS显示
      this.fpsUpdateTimer += deltaTime;
      if (this.fpsUpdateTimer >= 0.5) {
        this.fpsUpdateTimer = 0;
        this.eventBus.emit('fps:update', this.gameLoop.getFPS());
      }
    }
  }
  
  /**
   * 渲染地图
   */
  renderMap() {
    if (!this.map) return;
    
    const bounds = this.camera.getViewBounds();
    const tileSize = 64;
    
    // 只渲染可见区域
    const startCol = Math.max(0, Math.floor(bounds.left / tileSize));
    const endCol = Math.min(this.map.tiles[0]?.length || 0, Math.ceil(bounds.right / tileSize));
    const startRow = Math.max(0, Math.floor(bounds.top / tileSize));
    const endRow = Math.min(this.map.tiles.length, Math.ceil(bounds.bottom / tileSize));
    
    // 地形颜色
    const terrainColors = {
      grass: '#4a7a3a',
      dirt: '#8a7a5a',
      mud: '#5a4a3a',
      water: '#3a5a8a',
      rock: '#6a6a6a'
    };
    
    for (let row = startRow; row < endRow; row++) {
      for (let col = startCol; col < endCol; col++) {
        const tile = this.map.tiles[row]?.[col];
        if (!tile) continue;
        
        const color = terrainColors[tile.type] || '#4a7a3a';
        this.canvas.drawRect(tile.x, tile.y, tile.size, tile.size, color);
        
        // 网格线
        this.canvas.drawRect(tile.x, tile.y, tile.size, tile.size, '#3a5a2a', true);
      }
    }
  }
  
  /**
   * 渲染建筑物
   */
  renderBuildings() {
    if (!this.map) return;
    
    for (const building of this.map.buildings) {
      const color = building.team === 'allies' ? '#4a90d9' : 
                    building.team === 'axis' ? '#d94a4a' : '#888';
      
      // 建筑主体
      this.canvas.drawRect(
        building.x - 25,
        building.y - 25,
        50,
        50,
        color
      );
      
      // 血量条
      const healthPercent = building.health / building.maxHealth;
      this.canvas.drawProgressBar(
        building.x - 25,
        building.y - 35,
        50,
        5,
        healthPercent,
        '#333',
        healthPercent > 0.5 ? '#4CAF50' : '#F44336'
      );
      
      // 建筑类型标识
      const icon = building.type === 'base' ? '🏠' :
                   building.type === 'supply' ? '📦' : '🔧';
      this.canvas.drawText(icon, building.x, building.y, {
        align: 'center',
        baseline: 'middle',
        font: '20px Arial'
      });
    }
  }
  
  /**
   * 渲染实体
   */
  renderEntities() {
    for (const entity of this.entities) {
      if (entity.health <= 0) continue;
      
      // 渲染坦克
      this.canvas.drawTank(
        entity.x,
        entity.y,
        entity.rotation,
        entity.turretRotation,
        entity.color
      );
      
      // 渲染血量条
      const healthPercent = entity.health / entity.maxHealth;
      this.canvas.drawProgressBar(
        entity.x - 20,
        entity.y - 25,
        40,
        4,
        healthPercent,
        '#333',
        healthPercent > 0.5 ? '#4CAF50' : '#F44336'
      );
      
      // 玩家标记
      if (entity.isPlayer) {
        this.canvas.drawCircle(entity.x, entity.y - 35, 3, '#FFD700');
      }
    }
  }
  
  /**
   * 渲染炮弹
   */
  renderBullets() {
    this.bulletPool.forEach(bullet => {
      if (!bullet.active) return;
      
      // 炮弹
      this.canvas.drawCircle(bullet.x, bullet.y, 3, '#FFD700');
      
      // 尾迹
      this.canvas.drawCircle(bullet.x - bullet.vx * 0.02, bullet.y - bullet.vy * 0.02, 2, '#FFA500');
    });
  }
  
  /**
   * 渲染特效
   */
  renderEffects() {
    this.effectPool.forEach(effect => {
      if (!effect.active) return;
      
      const progress = effect.frame / effect.maxFrame;
      
      switch (effect.type) {
        case 'explosion':
          // 爆炸效果
          const radius = 30 * progress;
          const alpha = 1 - progress;
          this.canvas.ctx.globalAlpha = alpha;
          this.canvas.drawCircle(effect.x, effect.y, radius, '#FF6B35');
          this.canvas.drawCircle(effect.x, effect.y, radius * 0.6, '#FFD700');
          this.canvas.ctx.globalAlpha = 1;
          break;
          
        case 'penetration':
          // 穿透火花
          for (let i = 0; i < 5; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 10 * progress;
            this.canvas.drawCircle(
              effect.x + Math.cos(angle) * dist,
              effect.y + Math.sin(angle) * dist,
              2 * (1 - progress),
              '#FFD700'
            );
          }
          break;
          
        case 'ricochet':
          // 跳弹火花
          for (let i = 0; i < 3; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 15 * progress;
            this.canvas.drawCircle(
              effect.x + Math.cos(angle) * dist,
              effect.y + Math.sin(angle) * dist,
              1.5 * (1 - progress),
              '#AAAAAA'
            );
          }
          break;
      }
    });
  }
  
  /**
   * 渲染小地图
   */
  renderMinimap() {
    const minimapCanvas = document.getElementById('minimap-canvas');
    if (!minimapCanvas) return;
    
    const ctx = minimapCanvas.getContext('2d');
    const width = minimapCanvas.width;
    const height = minimapCanvas.height;
    
    // 清空
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, width, height);
    
    // 绘制地图（简化版）
    const scaleX = width / this.mapWidth;
    const scaleY = height / this.mapHeight;
    
    // 建筑物
    for (const building of this.map.buildings) {
      ctx.fillStyle = building.team === 'allies' ? '#4a90d9' : 
                      building.team === 'axis' ? '#d94a4a' : '#888';
      ctx.fillRect(
        building.x * scaleX - 2,
        building.y * scaleY - 2,
        4,
        4
      );
    }
    
    // 实体
    for (const entity of this.entities) {
      if (entity.health <= 0) continue;
      
      ctx.fillStyle = entity.team === 'allies' ? '#4a90d9' : '#d94a4a';
      ctx.beginPath();
      ctx.arc(entity.x * scaleX, entity.y * scaleY, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // 视口范围
    const viewBounds = this.camera.getViewBounds();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      viewBounds.left * scaleX,
      viewBounds.top * scaleY,
      (viewBounds.right - viewBounds.left) * scaleX,
      (viewBounds.bottom - viewBounds.top) * scaleY
    );
  }
  
  /**
   * 获取两点间距离
   */
  getDistance(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
  
  /**
   * 暂停游戏
   */
  pause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.gameLoop.pause();
      this.eventBus.emit('game:pause');
    }
  }
  
  /**
   * 恢复游戏
   */
  resume() {
    if (this.state === 'paused') {
      this.state = 'playing';
      this.gameLoop.resume();
      this.eventBus.emit('game:resume');
    }
  }
  
  /**
   * 退出游戏
   */
  quit() {
    this.state = 'menu';
    this.gameLoop.stop();
    this.entities = [];
    this.enemies = [];
    this.player = null;
    this.eventBus.emit('game:quit');
  }
  
  /**
   * 销毁游戏
   */
  destroy() {
    this.gameLoop.stop();
    this.input.destroy();
    this.eventBus.clear();
    this.canvas.clearTextureCache();
  }
}
