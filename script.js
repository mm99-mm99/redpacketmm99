const PRIZES = [
  { amount: '4.888', rate: 5 },
  { amount: '6.888', rate: 5 },
  { amount: '8.888', rate: 25 },
  { amount: '9.888', rate: 25 },
  { amount: '10.888', rate: 10 },
  { amount: '12.888', rate: 10 },
  { amount: '13.888', rate: 8 },
  { amount: '14.888', rate: 6 },
  { amount: '15.888', rate: 3 },
  { amount: '18.888', rate: 3 }
];
const MAX_DAILY = 2;
const LS_KEY = 'mm99_redpacket_tree_records_v4';
const DEVICE_KEY = 'mm99_redpacket_tree_device_v4';
const USED_PACKET_KEY = 'mm99_redpacket_tree_used_packets_v4';

const $ = id => document.getElementById(id);
const canopy = $('canopy');
const tree = $('goldTree');
const redPackets = $('redPackets');
const shakeBtn = $('shakeBtn');
const remainCount = $('remainCount');
const historyList = $('historyList');
const resultLayer = $('resultLayer');
const fallArea = $('fallArea');
const openCard = $('openCard');
const prizeText = $('prizeText');
const resultTime = $('resultTime');
const hintText = $('hintText');

let deviceId = localStorage.getItem(DEVICE_KEY);
if (!deviceId) {
  deviceId = 'MM99-' + Math.random().toString(36).slice(2, 6).toUpperCase() + Date.now().toString().slice(-4);
  localStorage.setItem(DEVICE_KEY, deviceId);
}
$('deviceId').textContent = deviceId;

function vnNow() {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utc + 7 * 60 * 60000);
}
function pad(n) { return String(n).padStart(2, '0'); }
function dateKey(d = vnNow()) { return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
function fullTime(d = vnNow()) { return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; }
function getRecords() { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); }
function saveRecords(records) { localStorage.setItem(LS_KEY, JSON.stringify(records)); }
function todayRecords() { return getRecords()[dateKey()] || []; }
function getRemain() { return Math.max(0, MAX_DAILY - todayRecords().length); }
function getUsedPackets() { return JSON.parse(localStorage.getItem(USED_PACKET_KEY) || '{}'); }
function saveUsedPackets(obj) { localStorage.setItem(USED_PACKET_KEY, JSON.stringify(obj)); }
function todayUsedPackets() { return getUsedPackets()[dateKey()] || []; }

function updateClock() {
  const d = vnNow();
  $('nowTime').textContent = fullTime(d);
  const tick = Math.floor(d.getTime() / 10000).toString(36).toUpperCase();
  $('verifyCode').textContent = `${tick}-${deviceId.slice(-4)}`;
}
setInterval(updateClock, 1000); updateClock();

function pickPrize() {
  let r = Math.random() * 100;
  let acc = 0;
  for (const p of PRIZES) { acc += p.rate; if (r < acc) return p.amount; }
  return PRIZES[0].amount;
}

function renderLeaves() {
  canopy.innerHTML = '';
  const leaves = [];
  const count = window.innerWidth < 500 ? 185 : 260;
  let guard = 0;
  while (leaves.length < count && guard < 5000) {
    guard++;
    const x = 5 + Math.random() * 90;
    const y = 2 + Math.random() * 90;
    const nx = (x - 50) / 48;
    const ny = (y - 50) / 43;
    if (nx * nx + ny * ny > 1) continue;
    if (y > 72 && Math.abs(x - 50) > 30) continue;
    leaves.push({x,y});
  }
  leaves.forEach((p, i) => {
    const leaf = document.createElement('i');
    leaf.className = 'leaf';
    leaf.style.left = p.x + '%';
    leaf.style.top = p.y + '%';
    leaf.style.setProperty('--r', (Math.random() * 160 - 80) + 'deg');
    leaf.style.setProperty('--d', (2.2 + Math.random() * 2.5) + 's');
    leaf.style.zIndex = String(1 + Math.floor(p.y));
    canopy.appendChild(leaf);
  });
}

const packetPositions = [
  [18,32,-12],[28,22,9],[38,14,-6],[50,12,10],[62,15,-9],[74,23,8],[84,34,-7],
  [21,48,8],[34,37,-10],[46,30,5],[58,31,-7],[70,38,13],[80,52,-8],
  [27,62,-11],[40,51,7],[52,46,-6],[64,53,10],[73,66,-8],
  [35,70,9],[50,65,-9],[61,72,7]
];
function renderPackets() {
  const used = todayUsedPackets();
  redPackets.innerHTML = '';
  packetPositions.forEach((p, index) => {
    const el = document.createElement('button');
    el.className = 'packet' + (used.includes(index) ? ' used' : '');
    el.type = 'button';
    el.dataset.index = index;
    el.style.left = p[0] + '%';
    el.style.top = p[1] + '%';
    el.style.setProperty('--rot', p[2] + 'deg');
    el.style.setProperty('--spd', (2 + Math.random() * 1.4).toFixed(2) + 's');
    el.setAttribute('aria-label', 'Bao lì xì may mắn');
    el.addEventListener('click', () => startDraw(index));
    redPackets.appendChild(el);
  });
}

function renderStatus() {
  const remain = getRemain();
  remainCount.textContent = remain;
  shakeBtn.disabled = remain <= 0;
  if (remain <= 0) {
    shakeBtn.textContent = 'ĐÃ HẾT LƯỢT HÔM NAY';
    hintText.textContent = 'Ngày mai hệ thống sẽ tự động mở lại 2 lượt mới.';
  } else {
    shakeBtn.textContent = 'LẮC CÂY';
    hintText.textContent = `Bạn còn ${remain} lượt nhận lộc hôm nay.`;
  }
  renderHistory();
  renderPackets();
}
function renderHistory() {
  const rows = todayRecords();
  if (!rows.length) { historyList.textContent = 'Chưa có lịch sử hôm nay.'; return; }
  historyList.innerHTML = rows.slice().reverse().map(r => `
    <div class="history-item">
      <span>${r.time}<br><small>${r.code}</small></span>
      <strong>${r.amount}</strong>
    </div>`).join('');
}

let drawing = false;
function randomAvailablePacket() {
  const used = todayUsedPackets();
  const available = packetPositions.map((_, i) => i).filter(i => !used.includes(i));
  return available[Math.floor(Math.random() * available.length)] ?? 0;
}
function startDraw(packetIndex = randomAvailablePacket()) {
  if (drawing || getRemain() <= 0) return;
  drawing = true;
  shakeBtn.disabled = true;
  const packetEl = redPackets.querySelector(`[data-index="${packetIndex}"]`) || redPackets.querySelector('.packet:not(.used)');
  tree.classList.add('shaking');
  setTimeout(() => dropPacket(packetEl, packetIndex), 1450);
}
function dropPacket(packetEl, packetIndex) {
  const amount = pickPrize();
  const time = fullTime();
  const code = $('verifyCode').textContent;
  if (packetEl) packetEl.classList.add('used');

  const rect = packetEl ? packetEl.getBoundingClientRect() : tree.getBoundingClientRect();
  const clone = document.createElement('div');
  clone.className = 'falling-packet';
  clone.style.left = rect.left + rect.width/2 - 25 + 'px';
  clone.style.top = rect.top + rect.height/2 - 34 + 'px';
  const dx = (window.innerWidth/2 - (rect.left + rect.width/2)) + 'px';
  const dy = (window.innerHeight * .62 - (rect.top + rect.height/2)) + 'px';
  clone.style.setProperty('--dx', dx);
  clone.style.setProperty('--dy', dy);
  fallArea.appendChild(clone);
  resultLayer.classList.add('active');

  setTimeout(() => {
    tree.classList.remove('shaking');
    prizeText.textContent = amount;
    resultTime.textContent = time;
    resultLayer.classList.add('show-card');
    saveDraw(amount, time, code, packetIndex);
  }, 1050);
}
function saveDraw(amount, time, code, packetIndex) {
  const records = getRecords();
  const key = dateKey();
  records[key] = records[key] || [];
  records[key].push({ amount, time, code });
  saveRecords(records);

  const used = getUsedPackets();
  used[key] = used[key] || [];
  used[key].push(packetIndex);
  saveUsedPackets(used);
}
$('closeResult').addEventListener('click', () => {
  resultLayer.classList.remove('active','show-card');
  fallArea.innerHTML = '';
  drawing = false;
  renderStatus();
});
shakeBtn.addEventListener('click', () => startDraw());

function initCoinBg(){
  const box = $('coinBg');
  for(let i=0;i<26;i++){
    const c=document.createElement('i');
    c.style.left=Math.random()*100+'%';
    c.style.animationDuration=(7+Math.random()*8)+'s';
    c.style.animationDelay=(-Math.random()*10)+'s';
    box.appendChild(c);
  }
}

let lastShake = 0;
window.addEventListener('devicemotion', e => {
  const a = e.accelerationIncludingGravity;
  if (!a) return;
  const power = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0);
  const now = Date.now();
  if (power > 35 && now - lastShake > 2500) {
    lastShake = now;
    startDraw();
  }
});

renderLeaves();
renderPackets();
renderStatus();
initCoinBg();
window.addEventListener('resize', () => { renderLeaves(); renderPackets(); });
