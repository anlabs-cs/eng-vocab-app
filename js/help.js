/* Shared settings dialog on both pages and during study sessions. */
const HELP_EMAIL = 'doan23092008@gmail.com'; // <- contact address (change here)

const HELP_SHORTCUTS = [
  ['Mọi nơi', [
    ['D', 'Bật/tắt Dark Mode'],
    ['Esc', 'Đóng menu/hộp thoại, hoặc quay lại màn hình trước'],
  ]],
  ['Trang chủ', [
    ['/', 'Tìm bộ từ'],
    ['N', 'Tạo bộ từ mới'],
  ]],
  ['Trang bộ từ', [
    ['Space', 'Lật thẻ xem trước'],
    ['← / →', 'Thẻ trước / thẻ sau'],
    ['S', 'Đọc to từ đang xem'],
    ['F / L / T', 'Mở Flashcards / Learn / Test'],
    ['R', 'Ôn các từ đến hạn'],
    ['E', 'Sửa bộ từ'],
  ]],
  ['Sửa bộ từ', [
    ['Enter', 'Ô Term → ô Definition; ở ô Definition: dùng nghĩa gợi ý'],
    ['Ctrl + Enter', 'Thêm thẻ mới'],
    ['Ctrl + S', 'Lưu bộ từ'],
  ]],
  ['Flashcards', [
    ['Space / ↑ / ↓', 'Lật thẻ'],
    ['→ hoặc 2', 'Đã thuộc'],
    ['← hoặc 1', 'Chưa thuộc'],
    ['Z / Backspace', 'Hoàn tác thẻ vừa đánh dấu'],
    ['S', 'Đọc to mặt thẻ đang hiện'],
    ['O', 'Mở tuỳ chọn'],
  ]],
  ['Learn', [
    ['1–9', 'Chọn đáp án (trắc nghiệm)'],
    ['Ctrl + ?', 'Không biết'],
    ['Enter / Space', 'Câu tiếp theo (sau khi trả lời)'],
    ['Enter', 'Tự luận: kiểm tra, hiện đáp án đúng'],
    ['1 / 2', 'Tự luận: tự chọn sai / đúng'],
  ]],
  ['Test & Kết quả', [
    ['Enter', 'Tạo bài test (màn hình tạo bài)'],
    ['Ctrl + Enter', 'Nộp bài'],
    ['R', 'Học lại các từ sai (màn hình kết quả)'],
  ]],
];

const HELP_GUIDE = [
  ['Tạo bộ từ', 'Ở Trang chủ bấm <b>Create a set</b> (hoặc phím <kbd>N</kbd>), rồi nhập từ và nghĩa. Có thể dán danh sách hoặc tải file <code>.txt</code> / <code>.csv</code> / <code>.tsv</code> trong mục <b>Data</b>; nghĩa còn trống sẽ được gợi ý tự động.'],
  ['Học từ', 'Mở một bộ từ rồi chọn <b>Flashcards</b> (lật thẻ), <b>Learn</b> (trắc nghiệm / tự luận) hoặc <b>Test</b> (làm bài kiểm tra).'],
  ['Ôn tập đúng hạn', 'Mỗi từ có lịch ôn riêng (1 → 2 → 4 → 8 → 16 → 32 ngày; trả lời sai thì quay lại từ đầu). Bấm <b>Review</b> để ôn các từ đến hạn hôm nay.'],
  ['Học lại từ sai', 'Sau Flashcards / Learn / Test có nút học lại riêng các từ chưa thuộc hoặc làm sai.'],
  ['Sổ từ hay sai (Mistakes)', 'Mọi từ trả lời sai ở Flashcards, Learn hoặc Test đều tự động được ghi lại, sắp xếp theo số lần sai nhiều nhất. Bạn có thể ôn tập tổng hợp ở mục <b>Mistakes</b> tại Trang chủ hoặc lọc/luyện riêng ngay trong từng bộ từ. Trả lời đúng liên tiếp 2 lần thì từ sẽ tự chuyển sang mục <b>Fixed</b> (vẫn có thể xoá thủ công bất kỳ lúc nào).'],
  ['Đồng bộ & Offline', 'Đăng nhập Google để lưu bộ từ vào Google Drive và dùng trên nhiều máy, hoặc chọn dùng không cần đăng nhập. Có thể cài ứng dụng (PWA) để học khi không có mạng.'],
];

function openSettings(){
  if(document.getElementById('appSettings')) return;
  const guide = HELP_GUIDE.map(([t, d]) =>
    `<li><strong>${t}.</strong> ${d}</li>`).join('');
  const keys = HELP_SHORTCUTS.map(([group, rows]) => `
    <tr class="help-group"><th colspan="2">${group}</th></tr>
    ${rows.map(([k, d]) => `<tr><td class="help-keys"><kbd>${k.split(' + ').join('</kbd> + <kbd>')}</kbd></td><td>${d}</td></tr>`).join('')}
  `).join('');
  const reminder = loadWebReminder();
  const notifState = ('Notification' in window) ? Notification.permission : 'unsupported';
  const statusText = !reminder.enabled
    ? 'Reminds you on the web when the app is open.'
    : notifState === 'granted'
      ? `Web notification is on for ${reminder.time} daily (when the app is open).`
      : notifState === 'denied'
        ? 'Browser notifications are blocked — showing an in-app banner instead.'
        : 'In-app banner reminder is on when the app is open.';
  const dialog = document.createElement('dialog');
  dialog.id = 'appSettings';
  dialog.className = 'modal help-modal';
  dialog.setAttribute('aria-labelledby', 'settingsTitle');
  dialog.innerHTML = `
    <div class="help-modal-header">
      <h2 id="settingsTitle">Settings</h2>
      <button class="modal-close" type="button" aria-label="Close settings" autofocus><img src="img/icon/x.png" class="theme-icon" alt=""></button>
    </div>
    <div class="help-modal-body">
      <section class="review-reminder">
        <h3>Daily study reminder</h3>
        <div class="reminder-controls">
          <label>Remind me at <input class="select-input" id="reminderTimeInput" type="time" value="${escapeAttr(reminder.time)}" onchange="updateReminderTime(this.value)"></label>
          <button class="switch ${reminder.enabled ? 'on' : ''}" id="reminderToggleBtn" type="button" role="switch" aria-checked="${reminder.enabled ? 'true' : 'false'}" aria-label="Toggle daily reminder" onclick="toggleWebReminder()"><span class="knob"></span></button>
        </div>
        <div class="reminder-footer">
          <p id="reminderStatus">${statusText}</p>
          <button class="btn-ghost reminder-test-btn" type="button" onclick="sendWebReminder(true)">Test</button>
        </div>
      </section>
      <section>
        <h3>Help</h3>
        <h4 class="modal-subtitle" style="margin-top:2px;">Hướng dẫn sử dụng</h4>
        <ul class="help-guide">${guide}</ul>

        <h4 class="modal-subtitle">Phím tắt</h4>
        <p class="modal-hint">Phím tắt không hoạt động khi đang gõ trong ô nhập (trừ các tổ hợp có <kbd>Ctrl</kbd>). Nhấn <kbd>Esc</kbd> để thoát khỏi ô nhập. Trên macOS dùng <kbd>⌘</kbd> thay cho <kbd>Ctrl</kbd>.</p>
        <table class="help-table"><tbody>${keys}</tbody></table>

        <h4 class="modal-subtitle">Liên hệ</h4>
        <p class="modal-hint">Có góp ý hoặc gặp lỗi? Hãy gửi email về:</p>
        <p class="help-contact">${HELP_EMAIL}</p>
      </section>
    </div>`;
  dialog.querySelector('.modal-close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if(event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if(event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => dialog.remove(), {once:true});
  document.body.appendChild(dialog);
  dialog.showModal();
}

(function mountSettingsButton(){
  const button = document.createElement('button');
  button.className = 'settings-fab';
  button.type = 'button';
  button.title = 'Settings';
  button.setAttribute('aria-label', 'Settings');
  button.setAttribute('aria-haspopup', 'dialog');
  button.innerHTML = '<img src="img/icon/settings.png" class="theme-icon" alt="">';
  button.onclick = openSettings;
  document.body.appendChild(button);
})();

const REMINDER_KEY = 'vocabapp_reminder_v1';

function loadWebReminder(){
  try{
    const raw = JSON.parse(localStorage.getItem(REMINDER_KEY) || '{}');
    const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.time || '') ? raw.time : '20:00';
    return { enabled: !!raw.enabled, time, lastNotifiedDate: raw.lastNotifiedDate || null };
  }catch(e){
    return { enabled: false, time: '20:00', lastNotifiedDate: null };
  }
}

function saveWebReminder(r){
  try{ localStorage.setItem(REMINDER_KEY, JSON.stringify(r)); }catch(e){}
}

function refreshReminderUi(){
  const r = loadWebReminder();
  const btn = document.getElementById('reminderToggleBtn');
  const status = document.getElementById('reminderStatus');
  if(btn){
    btn.classList.toggle('on', r.enabled);
    btn.setAttribute('aria-checked', r.enabled ? 'true' : 'false');
  }
  if(status){
    const notifState = ('Notification' in window) ? Notification.permission : 'unsupported';
    status.textContent = !r.enabled
      ? 'Reminds you on the web when the app is open.'
      : notifState === 'granted'
        ? `Web notification is on for ${r.time} daily (when the app is open).`
        : notifState === 'denied'
          ? 'Browser notifications are blocked — showing an in-app banner instead.'
          : 'In-app banner reminder is on when the app is open.';
  }
}

async function toggleWebReminder(){
  const r = loadWebReminder();
  r.enabled = !r.enabled;
  if(r.enabled && 'Notification' in window && Notification.permission === 'default'){
    try{ await Notification.requestPermission(); }catch(e){}
  }
  saveWebReminder(r);
  refreshReminderUi();
  if(r.enabled) checkWebReminder();
}

function updateReminderTime(val){
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(val || '')) return;
  const r = loadWebReminder();
  r.time = val;
  // Allow firing again today if the user moved the time forward.
  const now = new Date();
  const cur = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  if(val > cur && r.lastNotifiedDate === todayStr()) r.lastNotifiedDate = null;
  saveWebReminder(r);
  refreshReminderUi();
}

function showReminderToast(message){
  const existing = document.getElementById('reminderToast');
  if(existing) existing.remove();
  const toast = document.createElement('div');
  toast.id = 'reminderToast';
  toast.className = 'reminder-toast';
  toast.setAttribute('role', 'status');
  toast.innerHTML = `<span>${escapeHtml(message)}</span><button class="icon-btn small" type="button" aria-label="Dismiss reminder" onclick="this.parentElement.remove()"><img src="img/icon/x.png" class="theme-icon" alt=""></button>`;
  document.body.appendChild(toast);
  setTimeout(() => { if(toast.isConnected) toast.remove(); }, 10000);
}

function sendWebReminder(isTest){
  const message = isTest ? 'Reminder test: Time to review your vocabulary!' : 'Time to review your vocabulary!';
  showReminderToast(message);
  if('Notification' in window && Notification.permission === 'granted'){
    try{
      const n = new Notification('EngVocabs', { body: message, icon: './img/icon/icon-512.png' });
      n.onclick = () => { window.focus(); n.close(); };
    }catch(e){}
  }
}

function checkWebReminder(){
  const r = loadWebReminder();
  if(!r.enabled) return;
  const today = typeof todayStr === 'function' ? todayStr() : '';
  if(r.lastNotifiedDate === today) return;
  const now = new Date();
  const cur = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  if(cur >= r.time){
    r.lastNotifiedDate = today;
    saveWebReminder(r);
    sendWebReminder(false);
  }
}

setInterval(checkWebReminder, 30000);
setTimeout(checkWebReminder, 1500);
