let seaweeds = [];
let bubbles = [];
const PALETTE = ['#132a13', '#31572c', '#4f772d', '#90a955', '#ecf39e'];
const COUNT = 50;

function setup() {
  // 採用全螢幕畫布
  let cnv = createCanvas(windowWidth, windowHeight);
  
  // 設定畫布 CSS，使其浮在最上方且不阻礙滑鼠點擊（點擊穿透）
  cnv.style('position', 'fixed');
  cnv.style('top', '0');
  cnv.style('left', '0');
  cnv.style('pointer-events', 'none');
  cnv.style('z-index', '10');

  // 產生充滿視窗的 iframe 並置於底層
  let iframe = createElement('iframe');
  iframe.attribute('src', 'https://www.et.tku.edu.tw');
  iframe.style('position', 'fixed');
  iframe.style('top', '0');
  iframe.style('left', '0');
  iframe.style('width', '100%');
  iframe.style('height', '100%');
  iframe.style('border', 'none');
  iframe.style('z-index', '1');

  initializeSeaweeds();
  noStroke();
}

function initializeSeaweeds() {
  seaweeds = [];
  for (let i = 0; i < COUNT; i++) {
    let col = color(random(PALETTE));
    col.setAlpha(random(130, 210)); // 隨機透明度讓重疊更有層次感

    seaweeds.push({
      xPct: i / (COUNT - 1),                 // 均衡分佈的比例位置 (0~1)
      displayColor: col,                     // 預先儲存處理好的顏色物件
      h: random(height * 0.3, height * 0.66), // 高度屬性 (不超過 2/3)
      weight: random(30, 60),                // 粗細屬性 (30-60)
      freq: random(0.01, 0.03),              // 搖晃頻率屬性
      noiseOffset: random(1000)              // 初始方向偏移量
    });
  }
}

function draw() {
  // 清除畫布並設定透明背景 (202, 240, 248 為 #caf0f8, 51 約為 0.2 的透明度)
  clear();
  background(202, 240, 248, 51);
  
  // --- 繪製水草 ---
  push();
  noFill();
  blendMode(BLEND); 
  strokeJoin(ROUND);

  for (let sw of seaweeds) {
    stroke(sw.displayColor); // 直接使用預先計算的透明顏色
    strokeWeight(sw.weight); 

    beginShape();
    let lastX, lastY;
    let baseX = sw.xPct * width; 
    
    for (let y = height; y >= height - sw.h; y -= 15) {
      // 利用屬性中的 freq (頻率) 控制動畫速度
      let nx = noise(y * 0.01, frameCount * sw.freq + sw.noiseOffset);
      
      let swayAmplitude = map(y, height, height - sw.h, 0, 150);
      let xOffset = map(nx, 0, 1, -swayAmplitude, swayAmplitude);
      let px = baseX + xOffset;

      // curveVertex 處理：起始點
      if (y === height) curveVertex(px, y);
      curveVertex(px, y);
      
      lastX = px;
      lastY = y;
    }
    // curveVertex 處理：結束控制點
    curveVertex(lastX, lastY);
    endShape();
  }
  pop();

  // --- 處理氣泡 ---
  if (frameCount % 10 === 0) { // 每隔一段時間產生新氣泡
    bubbles.push(new Bubble());
  }

  for (let i = bubbles.length - 1; i >= 0; i--) {
    bubbles[i].update();
    bubbles[i].display();
    if (bubbles[i].isDead) {
      bubbles.splice(i, 1);
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  initializeSeaweeds(); // 重新計算高度比例與分佈
}

class Bubble {
  constructor() {
    this.x = random(width);
    this.y = height + 20;
    this.size = random(10, 25);
    this.speed = random(1, 3);
    this.maxRise = random(height * 0.2, height * 0.7); // 上升到此高度會破掉
    this.isPopped = false;
    this.popTimer = 0;
    this.isDead = false;
    this.noiseOffset = random(1000);
  }

  update() {
    if (!this.isPopped) {
      this.y -= this.speed;
      // 加入一點左右晃動感
      this.x += map(noise(this.noiseOffset, frameCount * 0.01), 0, 1, -1, 1);

      // 檢查是否到達破裂高度
      if (this.y < this.maxRise) {
        this.isPopped = true;
      }
    } else {
      this.popTimer += 5;
      if (this.popTimer > 50) {
        this.isDead = true;
      }
    }
  }

  display() {
    if (!this.isPopped) {
      push();
      // 氣泡主體：白色，透明度 0.5 (約 127)
      fill(255, 255, 255, 127);
      noStroke();
      ellipse(this.x, this.y, this.size);

      // 氣泡上的光澤圓圈：白色，透明度 0.7 (約 178)
      fill(255, 255, 255, 178);
      let highlightSize = this.size * 0.3;
      ellipse(this.x - this.size * 0.2, this.y - this.size * 0.2, highlightSize);
      pop();
    } else {
      // 破掉的效果：擴散的圓環
      push();
      noFill();
      stroke(255, 255, 255, map(this.popTimer, 0, 50, 200, 0));
      strokeWeight(2);
      ellipse(this.x, this.y, this.size + this.popTimer);
      
      // 破掉時產生一點細碎的小點
      for(let i=0; i<4; i++) {
        let angle = TWO_PI / 4 * i;
        let px = this.x + cos(angle) * (this.size/2 + this.popTimer*0.5);
        let py = this.y + sin(angle) * (this.size/2 + this.popTimer*0.5);
        strokeWeight(1);
        point(px, py);
      }
      pop();
    }
  }
}
