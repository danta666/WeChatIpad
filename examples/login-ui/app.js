'use strict';

// All state is tab-local. The mock never accepts real credentials or QR data.
const byId = id => document.getElementById(id);
const devices = Array.from(document.querySelectorAll('input[name="device"]'));
const steps = Array.from(byId('steps').children);
const duration = 60;
let state = 'IDLE';
let attempt = 0;
let deadline = 0;
let tick;

const screens = {
  WAIT_SCAN: ['scan', '等待模拟扫码', '点击下方按钮代替手机扫码。此页面不会生成真实二维码。', '模拟扫码'],
  WAIT_CONFIRM: ['check', '等待模拟确认', '已模拟扫码。确认后，本次演示才会进入登录完成状态。', '模拟确认'],
  READY: ['check', '模拟登录成功', '你已完成本地演示，没有登录真实账号。', '退出模拟登录'],
  EXPIRED: ['clock', '本次模拟已过期', '原有操作已失效。重新开始后，将获得新的 60 秒。', '重新开始'],
  CANCELLED: ['close', '已取消登录', '设备配置已保留，可以重新开始。', '重新开始']
};

function currentDevice() {
  return devices.find(option => option.checked).value;
}

function preview() {
  const model = currentDevice();
  const alias = byId('alias').value.trim();
  byId('deviceTitle').textContent = alias || model + ' 客户端';
  byId('deviceMeta').textContent = (alias ? model : '模拟设备') + ' · ' + byId('region').value;
  const artwork = model === 'Mac' ? 'mac.svg' : 'ipad.svg';
  if (byId('deviceArt').getAttribute('src') !== artwork) {
    byId('deviceArt').setAttribute('src', artwork);
  }
}

function log(description) {
  const records = byId('records');
  const row = document.createElement('li');
  for (const [tag, value] of [
    ['time', new Date().toTimeString().slice(0, 8)],
    ['code', state],
    ['span', description]
  ]) {
    const field = document.createElement(tag);
    field.textContent = value;
    row.append(field);
  }
  records.prepend(row);
  if (records.children.length > 30) records.lastElementChild.remove();
  records.scrollTop = 0;
  byId('count').textContent = records.children.length;
}

function pending() {
  return state === 'WAIT_SCAN' || state === 'WAIT_CONFIRM';
}

function render(next, message) {
  state = next;
  const idle = state === 'IDLE';
  if (!pending()) clearInterval(tick);
  const step = idle ? 0 : state === 'WAIT_SCAN' ? 1 : state === 'WAIT_CONFIRM' ? 2 : -1;
  steps.forEach((item, i) => {
    const done = state === 'READY' || i < step;
    item.classList.toggle('done', done);
    item.firstElementChild.textContent = done ? '✓' : i + 1;
    if (i === step) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  byId('config').hidden = !idle;
  byId('progress').hidden = idle;
  if (!idle) {
    const [icon, title, note, label] = screens[state];
    byId('signalIcon').setAttribute('href', '#' + icon);
    document.querySelector('.signal').classList.toggle('warn', !pending() && state !== 'READY');
    byId('stateTitle').textContent = title;
    byId('note').textContent = note;
    byId('advance').textContent = label;
    byId('timer').hidden = !pending();
    byId('expire').hidden = !pending();
    byId('cancel').hidden = state === 'READY';
    byId('cancel').textContent = pending() ? '取消登录' : '返回配置';
    byId('stateTitle').focus({ preventScroll: true });
  }
  log(message);
}

function checkTime() {
  if (!pending()) return false;
  const seconds = Math.ceil((deadline - performance.now()) / 1000);
  if (seconds <= 0) {
    render('EXPIRED', '等待超时，本次演示结束');
    return false;
  }
  byId('seconds').textContent = seconds;
  return true;
}

function start() {
  clearInterval(tick);
  const run = ++attempt;
  deadline = performance.now() + duration * 1000;
  render('WAIT_SCAN', currentDevice() + ' · 第 ' + run + ' 次模拟，等待扫码');
  checkTime();
  tick = setInterval(() => {
    if (run === attempt) checkTime();
  }, 250);
}

function configure(message) {
  render('IDLE', message);
  byId('start').focus({ preventScroll: true });
}

byId('advance').onclick = () => {
  if (pending() && !checkTime()) return;
  if (state === 'WAIT_SCAN') render('WAIT_CONFIRM', '已模拟扫码，等待确认');
  else if (state === 'WAIT_CONFIRM') render('READY', currentDevice() + ' · 模拟登录成功');
  else if (state === 'READY') configure('已退出模拟登录');
  else if (state === 'CANCELLED' || state === 'EXPIRED') start();
};
byId('start').onclick = start;
byId('cancel').onclick = () => {
  if (!pending()) configure('已返回设备配置');
  else if (checkTime()) render('CANCELLED', '用户取消了本次模拟');
};
byId('expire').onclick = () => {
  if (pending()) render('EXPIRED', '手动模拟过期');
};
devices.forEach(input => {
  input.onchange = () => {
    preview();
    log('切换到 ' + currentDevice());
  };
});
byId('alias').oninput = preview;
byId('region').onchange = preview;
byId('help').onclick = () => byId('guide').showModal();
byId('close').onclick = byId('understood').onclick = () => byId('guide').close();
function reset() {
  devices[0].checked = true;
  byId('region').selectedIndex = 0;
  byId('alias').value = '';
  attempt = 0;
  byId('records').replaceChildren();
  preview();
  render('IDLE', '演示已就绪，请选择登录设备');
}
byId('reset').onclick = reset;
document.addEventListener('visibilitychange', checkTime);
reset();
