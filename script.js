// ========== 国际化 ==========
const i18n = {
  zh: {
    statusTitle: '服务器状态',
    status: '离线',
    statusMsg: '等待复活!',
    ipTitle: '服务器地址',
    descTitle: '玩法特色',
    desc: '原版生存体验，轻度生电（红石机械），插件服 Paper 核心，稳定流畅。',
    footer: '🍋 柠檬镇欢迎你！',
    copy: '复制',
    copySuccess: '已复制'
  },
  en: {
    statusTitle: 'Server Status',
    status: 'Offline',
    statusMsg: 'Waiting for revival!',
    ipTitle: 'Server Address',
    descTitle: 'Features',
    desc: 'Vanilla survival with light technical machinery, running on Paper for stability.',
    footer: '🍋 Welcome to Lemon Town!',
    copy: 'Copy',
    copySuccess: 'Copied'
  }
};

let currentLang = localStorage.getItem('lang') || 'zh';
function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('lang', lang);
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (i18n[lang][key]) el.textContent = i18n[lang][key];
  });
  document.querySelectorAll('[data-i18n-tooltip]').forEach(el => {
    const key = el.getAttribute('data-i18n-tooltip');
    if (i18n[lang][key]) el.textContent = i18n[lang][key];
  });
  document.getElementById('langZh').classList.toggle('active', lang === 'zh');
  document.getElementById('langEn').classList.toggle('active', lang === 'en');
}

// ========== 像素柠檬 Logo ==========
function generateLogo() {
  const logoDiv = document.getElementById('logo');
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const lemonPixels = [
    [0,0,2,2,2,2,0,0,0,0,0,0,0,0,0,0],
    [0,2,2,1,1,2,2,0,0,0,0,0,0,0,0,0],
    [0,2,1,1,1,1,2,0,0,0,0,0,0,0,0,0],
    [2,2,1,1,1,1,2,2,0,0,0,0,0,0,0,0],
    [2,1,1,3,3,1,1,2,0,0,0,0,0,0,0,0],
    [2,2,1,1,1,1,2,2,0,0,0,0,0,0,0,0],
    [0,2,1,1,1,1,2,0,0,0,0,0,0,0,0,0],
    [0,2,2,1,1,2,2,0,0,0,0,0,0,0,0,0],
    [0,0,2,2,2,2,0,0,0,0,0,0,0,0,0,0]
  ]; // 只用了上部，剩余透明

  const colors = {
    0: 'rgba(0,0,0,0)',
    1: '#ffd700', // 黄色柠檬肉
    2: '#32cd32', // 绿皮
    3: '#ff8c00'  // 橙色高光/籽
  };

  for (let y = 0; y < lemonPixels.length; y++) {
    for (let x = 0; x < lemonPixels[y].length; x++) {
      const colorIdx = lemonPixels[y][x];
      if (colorIdx === 0) continue;
      ctx.fillStyle = colors[colorIdx];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  const img = new Image();
  img.src = canvas.toDataURL();
  img.style.width = '128px';
  img.style.height = '128px';
  img.style.imageRendering = 'pixelated';
  logoDiv.innerHTML = '';
  logoDiv.appendChild(img);
}

// ========== 复制 IP ==========
function setupCopyButtons() {
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const ip = btn.getAttribute('data-ip');
      navigator.clipboard.writeText(ip).then(() => {
        const original = btn.textContent;
        btn.textContent = i18n[currentLang].copySuccess;
        btn.style.background = '#4a4';
        setTimeout(() => {
          btn.textContent = original;
          btn.style.background = '';
        }, 1200);
      }).catch(() => alert('Copy failed'));
    });
  });
}

// ========== 滚动浮现动画 (IntersectionObserver) ==========
function setupScrollReveal() {
  const reveals = document.querySelectorAll('.scroll-reveal');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.2 });
  reveals.forEach(el => observer.observe(el));
}

// ========== Canvas 背景：天空、草地、雨、Steve ==========
const bgCanvas = document.getElementById('bgCanvas');
const bgCtx = bgCanvas.getContext('2d');
const explosionCanvas = document.getElementById('explosionCanvas');
const expCtx = explosionCanvas.getContext('2d');

let width, height, groundY, steveYBase;
const raindrops = [];
const MAX_DROPS = 80;

// Steve 对象
const steve = {
  x: 150,
  dir: 1,
  speed: 1.2,
  frame: 0,
  jumping: false,
  jumpVel: 0,
  yOffset: 0,
  scale: 3
};

function resizeCanvases() {
  width = window.innerWidth;
  height = window.innerHeight;
  bgCanvas.width = width;
  bgCanvas.height = height;
  explosionCanvas.width = width;
  explosionCanvas.height = height;
  groundY = height * 0.78;
  steveYBase = groundY - 60; // Steve 脚底位置
  // 确保 Steve 在不越界
  if (steve.x < 0) steve.x = 0;
  if (steve.x > width - 32) steve.x = width - 32;
}

function drawSky() {
  // 简单的像素风格渐变：用色带
  const bands = [
    { y: 0, h: height * 0.2, c: '#0a0a1a' },
    { y: height * 0.2, h: height * 0.15, c: '#141430' },
    { y: height * 0.35, h: height * 0.15, c: '#1e2350' },
    { y: height * 0.5, h: height * 0.15, c: '#2a3b6e' },
    { y: height * 0.65, h: height * 0.13, c: '#4a5e9e' },
  ];
  bands.forEach(b => {
    bgCtx.fillStyle = b.c;
    bgCtx.fillRect(0, b.y, width, b.h);
  });
  // 星星（小白色方块）
  bgCtx.fillStyle = '#fff';
  for (let i = 0; i < 40; i++) {
    let x = (i * 73 + 17) % width;
    let y = (i * 37 + 5) % (height * 0.5);
    bgCtx.fillRect(x, y, 2, 2);
  }
}

function drawGround() {
  // 草地层
  const grassHeight = height * 0.22;
  bgCtx.fillStyle = '#5b8731';
  bgCtx.fillRect(0, groundY, width, grassHeight);
  // 深像素纹理
  bgCtx.fillStyle = '#3a5c1a';
  for (let x = 0; x < width; x += 12) {
    for (let y = groundY + 4; y < height; y += 12) {
      if (Math.random() > 0.7) bgCtx.fillRect(x, y, 4, 4);
    }
  }
  // 草方块顶部轮廓线
  bgCtx.fillStyle = '#8b5a2b';
  bgCtx.fillRect(0, groundY - 4, width, 4);
}

function drawClouds() {
  // 两个简单的像素云
  bgCtx.fillStyle = '#ffffffcc';
  const cloud1 = { x: (steve.frame * 0.5) % (width + 200) - 200, y: 80, w: 60, h: 20 };
  drawPixelCloud(cloud1.x, cloud1.y, cloud1.w, cloud1.h);
  const cloud2 = { x: ((steve.frame * 0.3 + 500) % (width + 300)) - 300, y: 150, w: 80, h: 24 };
  drawPixelCloud(cloud2.x, cloud2.y, cloud2.w, cloud2.h);
}

function drawPixelCloud(x, y, w, h) {
  bgCtx.fillRect(x, y, w, h/2);
  bgCtx.fillRect(x+10, y-6, 20, h/2+6);
  bgCtx.fillRect(x+w-30, y-8, 20, h/2+8);
}

function drawRain() {
  // 增加雨滴
  if (raindrops.length < MAX_DROPS) {
    raindrops.push({
      x: Math.random() * width,
      y: Math.random() * -50,
      speed: 3 + Math.random() * 5
    });
  }
  // 绘制雨滴（绿色小方块）
  bgCtx.fillStyle = '#5cdb5c';
  for (let i = raindrops.length - 1; i >= 0; i--) {
    const r = raindrops[i];
    r.y += r.speed;
    bgCtx.fillRect(r.x, r.y, 3, 3);
    if (r.y > groundY || r.x < 0 || r.x > width) {
      raindrops.splice(i, 1);
    }
  }
}

function drawSteve() {
  const s = steve;
  const scale = s.scale;
  const x = s.x;
  const y = steveYBase + s.yOffset;
  bgCtx.save();
  bgCtx.imageSmoothingEnabled = false;

  // 翻转方向
  if (s.dir === -1) {
    bgCtx.translate(x + 16 * scale, y);
    bgCtx.scale(-1, 1);
    bgCtx.translate(0, 0); // 调整位置，使脚底对齐
  } else {
    bgCtx.translate(x, y);
  }

  const c = {
    headBrown: '#9c6b3b',
    face: '#f1c27d',
    eyes: '#fff',
    pupil: '#000',
    body: '#3f51b5',
    pants: '#1e3a8a',
    shoes: '#555'
  };

  // 头（头发部分）
  bgCtx.fillStyle = c.headBrown;
  bgCtx.fillRect(4*scale, 0, 8*scale, 8*scale);
  // 脸
  bgCtx.fillStyle = c.face;
  bgCtx.fillRect(4*scale, 4*scale, 8*scale, 4*scale);
  // 眼睛
  bgCtx.fillStyle = c.eyes;
  bgCtx.fillRect(5*scale, 5*scale, 2*scale, 2*scale);
  bgCtx.fillRect(9*scale, 5*scale, 2*scale, 2*scale);
  bgCtx.fillStyle = c.pupil;
  bgCtx.fillRect(6*scale, 6*scale, 1*scale, 1*scale);
  bgCtx.fillRect(10*scale, 6*scale, 1*scale, 1*scale);

  // 身体
  bgCtx.fillStyle = c.body;
  bgCtx.fillRect(4*scale, 8*scale, 8*scale, 12*scale);
  // 裤衩线
  bgCtx.fillStyle = c.pants;
  bgCtx.fillRect(4*scale, 16*scale, 8*scale, 4*scale);
  // 腿
  bgCtx.fillRect(4*scale, 20*scale, 3*scale, 12*scale);
  bgCtx.fillRect(9*scale, 20*scale, 3*scale, 12*scale);
  // 鞋子
  bgCtx.fillStyle = c.shoes;
  bgCtx.fillRect(4*scale, 30*scale, 3*scale, 4*scale);
  bgCtx.fillRect(9*scale, 30*scale, 3*scale, 4*scale);
  // 手臂
  bgCtx.fillStyle = c.body;
  bgCtx.fillRect(2*scale, 8*scale, 2*scale, 12*scale);
  bgCtx.fillRect(12*scale, 8*scale, 2*scale, 12*scale);

  bgCtx.restore();
}

function updateSteve() {
  const s = steve;
  s.frame++;
  // 移动
  s.x += s.dir * s.speed;
  if (s.x > width - 32) s.dir = -1;
  if (s.x < 0) s.dir = 1;

  // 走路上下浮动
  s.yOffset = Math.sin(s.frame * 0.12) * 2;

  // 随机跳跃
  if (!s.jumping && Math.random() < 0.005) {
    s.jumping = true;
    s.jumpVel = -4;
  }
  if (s.jumping) {
    s.yOffset += s.jumpVel;
    s.jumpVel += 0.3;
    if (s.yOffset >= 0) {
      s.yOffset = 0;
      s.jumping = false;
    }
  }
}

function drawBackground() {
  bgCtx.clearRect(0, 0, width, height);
  drawSky();
  drawGround();
  drawClouds();
  drawRain();
  updateSteve();
  drawSteve();
  requestAnimationFrame(drawBackground);
}

// ========== 爆炸粒子系统 ==========
const explosions = [];
class ExplosionParticle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 5;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.life = 1;
    this.decay = 0.02 + Math.random() * 0.03;
    this.size = 4 + Math.random() * 6;
    this.colors = ['#5cdb5c', '#ffd700', '#ffaa00', '#ffffff'];
    this.color = this.colors[Math.floor(Math.random() * this.colors.length)];
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.1;
    this.life -= this.decay;
  }
  draw(ctx) {
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.size, this.size);
  }
}

function spawnExplosion(x, y) {
  const particles = [];
  const count = 20 + Math.floor(Math.random() * 15);
  for (let i = 0; i < count; i++) {
    particles.push(new ExplosionParticle(x, y));
  }
  explosions.push(particles);
}

function drawExplosions() {
  expCtx.clearRect(0, 0, width, height);
  for (let i = explosions.length - 1; i >= 0; i--) {
    const batch = explosions[i];
    let alive = false;
    for (const p of batch) {
      p.update();
      if (p.life > 0) {
        p.draw(expCtx);
        alive = true;
      }
    }
    if (!alive) explosions.splice(i, 1);
  }
  requestAnimationFrame(drawExplosions);
}

// 绑定点击事件
document.addEventListener('click', (e) => {
  spawnExplosion(e.clientX, e.clientY);
});

// ========== 启动一切 ==========
window.addEventListener('load', () => {
  generateLogo();
  setLang(currentLang);
  setupCopyButtons();
  setupScrollReveal();

  resizeCanvases();
  window.addEventListener('resize', resizeCanvases);
  drawBackground();
  drawExplosions();

  // 语言切换
  document.getElementById('langZh').addEventListener('click', () => setLang('zh'));
  document.getElementById('langEn').addEventListener('click', () => setLang('en'));
});