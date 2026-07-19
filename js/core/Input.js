/**
 * Input - 输入管理系统
 * 处理键盘、鼠标、触屏输入
 */
export class Input {
  constructor() {
    // 键盘状态
    this.keys = {};
    this.keysJustPressed = {};
    this.keysJustReleased = {};
    
    // 鼠标状态
    this.mousePos = { x: 0, y: 0 };
    this.mouseWorldPos = { x: 0, y: 0 };
    this.mouseButtons = {};
    this.mouseJustClicked = {};
    
    // 触屏状态
    this.touchActive = false;
    this.touchStartPos = null;
    this.touchCurrentPos = null;
    
    // 移动摇杆（移动端）
    this.moveJoystick = { active: false, x: 0, y: 0 };
    this.aimJoystick = { active: false, x: 0, y: 0 };
    
    // 绑定事件处理器
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleMouseUp = this.handleMouseUp.bind(this);
    this.handleTouchStart = this.handleTouchStart.bind(this);
    this.handleTouchMove = this.handleTouchMove.bind(this);
    this.handleTouchEnd = this.handleTouchEnd.bind(this);
    this.handleContextMenu = this.handleContextMenu.bind(this);
  }
  
  /**
   * 初始化输入系统
   */
  init() {
    // 键盘事件
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    
    // 鼠标事件
    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);
    window.addEventListener('contextmenu', this.handleContextMenu);
    
    // 触屏事件
    window.addEventListener('touchstart', this.handleTouchStart);
    window.addEventListener('touchmove', this.handleTouchMove);
    window.addEventListener('touchend', this.handleTouchEnd);
    
    console.log('Input system initialized');
  }
  
  /**
   * 销毁输入系统
   */
  destroy() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('mouseup', this.handleMouseUp);
    window.removeEventListener('contextmenu', this.handleContextMenu);
    window.removeEventListener('touchstart', this.handleTouchStart);
    window.removeEventListener('touchmove', this.handleTouchMove);
    window.removeEventListener('touchend', this.handleTouchEnd);
  }
  
  /**
   * 更新输入状态（每帧调用）
   */
  update() {
    // 清除单帧状态
    this.keysJustPressed = {};
    this.keysJustReleased = {};
    this.mouseJustClicked = {};
  }
  
  // ===== 键盘事件 =====
  
  handleKeyDown(e) {
    const key = e.key.toLowerCase();
    
    if (!this.keys[key]) {
      this.keysJustPressed[key] = true;
    }
    this.keys[key] = true;
    
    // 防止方向键滚动页面
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      e.preventDefault();
    }
  }
  
  handleKeyUp(e) {
    const key = e.key.toLowerCase();
    this.keys[key] = false;
    this.keysJustReleased[key] = true;
  }
  
  /**
   * 检查按键是否按下
   * @param {string} key - 按键名称
   * @returns {boolean}
   */
  isKeyDown(key) {
    return this.keys[key.toLowerCase()] === true;
  }
  
  /**
   * 检查按键是否刚按下
   * @param {string} key - 按键名称
   * @returns {boolean}
   */
  isKeyJustPressed(key) {
    return this.keysJustPressed[key.toLowerCase()] === true;
  }
  
  // ===== 鼠标事件 =====
  
  handleMouseMove(e) {
    this.mousePos.x = e.clientX;
    this.mousePos.y = e.clientY;
  }
  
  handleMouseDown(e) {
    if (e.button === 0) this.mouseButtons.left = true;
    if (e.button === 1) this.mouseButtons.middle = true;
    if (e.button === 2) this.mouseButtons.right = true;
    
    this.mouseJustClicked[e.button] = true;
  }
  
  handleMouseUp(e) {
    if (e.button === 0) this.mouseButtons.left = false;
    if (e.button === 1) this.mouseButtons.middle = false;
    if (e.button === 2) this.mouseButtons.right = false;
  }
  
  handleContextMenu(e) {
    e.preventDefault();
  }
  
  /**
   * 检查鼠标按钮是否按下
   * @param {string} button - 按钮名称 (left, middle, right)
   * @returns {boolean}
   */
  isMouseDown(button = 'left') {
    return this.mouseButtons[button] === true;
  }
  
  /**
   * 检查鼠标按钮是否刚点击
   * @param {number} button - 按钮编号 (0, 1, 2)
   * @returns {boolean}
   */
  isMouseJustClicked(button = 0) {
    return this.mouseJustClicked[button] === true;
  }
  
  // ===== 触屏事件 =====
  
  handleTouchStart(e) {
    e.preventDefault();
    
    const touch = e.touches[0];
    this.touchActive = true;
    this.touchStartPos = { x: touch.clientX, y: touch.clientY };
    this.touchCurrentPos = { ...this.touchStartPos };
    
    // 判断是左半屏还是右半屏
    const screenHalf = window.innerWidth / 2;
    
    if (touch.clientX < screenHalf) {
      // 左半屏：移动摇杆
      this.moveJoystick.active = true;
      this.moveJoystick.centerX = touch.clientX;
      this.moveJoystick.centerY = touch.clientY;
    } else {
      // 右半屏：瞄准
      this.aimJoystick.active = true;
      this.aimJoystick.centerX = touch.clientX;
      this.aimJoystick.centerY = touch.clientY;
    }
  }
  
  handleTouchMove(e) {
    e.preventDefault();
    
    if (!this.touchActive) return;
    
    const touch = e.touches[0];
    this.touchCurrentPos = { x: touch.clientX, y: touch.clientY };
    
    // 更新移动摇杆
    if (this.moveJoystick.active) {
      const dx = touch.clientX - this.moveJoystick.centerX;
      const dy = touch.clientY - this.moveJoystick.centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const maxDistance = 50;
      
      if (distance > 0) {
        this.moveJoystick.x = Math.min(dx / maxDistance, 1);
        this.moveJoystick.y = Math.min(dy / maxDistance, 1);
      }
    }
    
    // 更新瞄准摇杆
    if (this.aimJoystick.active) {
      const dx = touch.clientX - this.aimJoystick.centerX;
      const dy = touch.clientY - this.aimJoystick.centerY;
      
      this.aimJoystick.x = dx;
      this.aimJoystick.y = dy;
      
      // 更新鼠标位置（用于瞄准）
      this.mousePos.x = touch.clientX;
      this.mousePos.y = touch.clientY;
    }
  }
  
  handleTouchEnd(e) {
    e.preventDefault();
    
    if (e.touches.length === 0) {
      this.touchActive = false;
      this.touchStartPos = null;
      this.touchCurrentPos = null;
      this.moveJoystick.active = false;
      this.moveJoystick.x = 0;
      this.moveJoystick.y = 0;
      this.aimJoystick.active = false;
    }
  }
  
  /**
   * 获取移动方向
   * @returns {{ x: number, y: number }}
   */
  getMovement() {
    let x = 0;
    let y = 0;
    
    // 键盘输入
    if (this.isKeyDown('w') || this.isKeyDown('arrowup')) y -= 1;
    if (this.isKeyDown('s') || this.isKeyDown('arrowdown')) y += 1;
    if (this.isKeyDown('a') || this.isKeyDown('arrowleft')) x -= 1;
    if (this.isKeyDown('d') || this.isKeyDown('arrowright')) x += 1;
    
    // 触屏输入
    if (this.moveJoystick.active) {
      x += this.moveJoystick.x;
      y += this.moveJoystick.y;
    }
    
    // 归一化
    const length = Math.sqrt(x * x + y * y);
    if (length > 1) {
      x /= length;
      y /= length;
    }
    
    return { x, y };
  }
  
  /**
   * 获取瞄准方向
   * @returns {{ x: number, y: number }}
   */
  getAimDirection(playerX, playerY) {
    // 计算从玩家到鼠标的方向
    const dx = this.mousePos.x - window.innerWidth / 2;
    const dy = this.mousePos.y - window.innerHeight / 2;
    const length = Math.sqrt(dx * dx + dy * dy);
    
    if (length === 0) return { x: 1, y: 0 };
    
    return {
      x: dx / length,
      y: dy / length
    };
  }
  
  /**
   * 检查是否是移动设备
   * @returns {boolean}
   */
  isMobile() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }
}
