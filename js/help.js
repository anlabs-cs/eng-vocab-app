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
  const dialog = document.createElement('dialog');
  dialog.id = 'appSettings';
  dialog.className = 'modal help-modal';
  dialog.setAttribute('aria-labelledby', 'settingsTitle');
  dialog.innerHTML = `
    <div class="help-modal-header">
      <h2 id="settingsTitle">Trợ giúp</h2>
      <button class="modal-close" type="button" aria-label="Đóng" autofocus><img src="img/icon/x.png" class="theme-icon" alt=""></button>
    </div>
    <div class="help-modal-body">
      <section>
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
  button.title = 'Trợ giúp';
  button.setAttribute('aria-label', 'Trợ giúp');
  button.setAttribute('aria-haspopup', 'dialog');
  button.textContent = '?';
  button.onclick = openSettings;
  document.body.appendChild(button);
})();
