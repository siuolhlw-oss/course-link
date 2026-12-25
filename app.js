'use strict';
const form = document.getElementById('form');
const code = document.getElementById('code');
const error = document.getElementById('error');
const result = document.getElementById('result');
const url = document.getElementById('url');
const openLink = document.getElementById('open');
const status = document.getElementById('status');

const qr = document.getElementById('qr');
const qrImage = document.getElementById('qr-image');
const download = document.getElementById('download');
const logo = document.querySelector('.brand img');
let revision = 0;

async function showQR(href, value, request) {
  qr.hidden = true;
  try {
    const matrix = qrcode(0, 'H');
    matrix.addData(href);
    matrix.make();
    const count = matrix.getModuleCount();
    const unit = 20;
    const canvas = document.createElement('canvas');
    // Reserve a four-module quiet zone on every side.
    canvas.width = canvas.height = (count + 8) * unit;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#142d61';
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        if (matrix.isDark(y, x)) ctx.fillRect((x + 4) * unit, (y + 4) * unit, unit, unit);
      }
    }
    await logo.decode();
    if (request !== revision) return;
    const start = (canvas.width - 9 * unit) / 2;
    ctx.fillStyle = '#fff';
    ctx.fillRect(start, start, 9 * unit, 9 * unit);
    ctx.drawImage(logo, start + unit, start + unit, 7 * unit, 7 * unit);
    qrImage.alt = '研習代碼 ' + value + ' 的 QR Code';
    qrImage.src = download.href = canvas.toDataURL('image/png');
    download.download = '研習-' + value + '.png';
    qr.hidden = false;
  } catch {
    if (request === revision) status.textContent = 'QR Code 產生失敗，請先複製上方網址。';
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  revision++;
  const value = code.value.trim();
  if (!/^[0-9]{7}$/.test(value)) {
    error.textContent = '請輸入 7 位數字，例如 5758673。';
    error.hidden = false;
    code.setAttribute('aria-invalid', 'true');
    result.hidden = true;
    code.focus();
    return;
  }
  code.value = value;
  error.hidden = true;
  code.removeAttribute('aria-invalid');
  const href = 'https://www5.inservice.edu.tw/NAPP/CourseView.aspx?cid=' + value;
  url.textContent = href;
  url.href = href;
  openLink.href = href;
  status.textContent = '';
  result.hidden = false;
  code.blur();
  const request = revision;
  showQR(href, value, request).then(() => {
    if (request === revision) result.scrollIntoView({ block: 'start' });
  });
});

code.addEventListener('input', () => {
  revision++;
  qr.hidden = true;
  result.hidden = true;
  error.hidden = true;
  code.removeAttribute('aria-invalid');
  status.textContent = '';
});

document.getElementById('copy').addEventListener('click', async () => {
  const text = url.textContent;
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = '已複製網址，可以貼上分享。';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(url);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = '請長按選取的網址，或按 Ctrl+C（Mac：⌘C）複製。';
  }
});
