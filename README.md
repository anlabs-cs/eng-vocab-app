<div align="center">

<br />

<a href="https://engvocabs.vercel.app">
  <img src="img/icon/icon-512.png" alt="EngVocabs Logo" width="96" />
</a>

<h1>EngVocabs</h1>

<p><strong>Sổ tay học từ vựng tiếng Anh tối giản ngay trên trình duyệt <br>Flashcards, Learn, Test, đồng bộ Google Drive và học offline không quảng cáo.</strong></p>

<p>
  <a href="https://engvocabs.vercel.app">
    <img src="https://img.shields.io/badge/M%E1%BB%9E%20WEB%20APP-engvocabs.vercel.app-b23a1e?style=for-the-badge&labelColor=1d1913&logo=vercel&logoColor=white" alt="Mở web app engvocabs.vercel.app" />
  </a>
  <a href="#sử-dụng--cài-đặt">
    <img src="https://img.shields.io/badge/C%C3%80I%20%C4%90%E1%BA%B6T-OFFLINE%20PWA-16a34a?style=for-the-badge&labelColor=374151" alt="Cài đặt Offline PWA" />
  </a>
  <a href="#phím-tắt">
    <img src="https://img.shields.io/badge/PH%C3%8DM%20T%E1%BA%AET-XEM%20NHANH-2563eb?style=for-the-badge&labelColor=374151" alt="Xem nhanh phím tắt" />
  </a>
</p>
<!-- 
<p>
  <img src="https://img.shields.io/badge/100%25%20web%20thu%E1%BA%A7n-HTML%20%C2%B7%20CSS%20%C2%B7%20JS-2f6feb?style=flat-square" alt="Web thuần HTML CSS JS" />
  <img src="https://img.shields.io/badge/%C4%91%E1%BB%93ng%20b%E1%BB%99-Google%20Drive-ea580c?style=flat-square" alt="Đồng bộ Google Drive" />
  <img src="https://img.shields.io/badge/ph%C3%A1t%20%C3%A2m-Web%20Speech%20API-7c3aed?style=flat-square" alt="Web Speech API" />
  <img src="https://img.shields.io/badge/chi%20ph%C3%AD-mi%E1%BB%85n%20ph%C3%AD%20%C2%B7%20kh%C3%B4ng%20qu%E1%BA%A3ng%20c%C3%A1o-16a34a?style=flat-square" alt="Miễn phí không quảng cáo" />
</p> -->

<p>
  <a href="#tính-năng">Tính năng</a> ·
  <a href="#demo">Demo</a> ·
  <a href="#sử-dụng--cài-đặt">Cài đặt</a> ·
  <a href="#phím-tắt">Phím tắt</a> ·
  <a href="#tech-stack">Tech Stack</a>
</p>

</div>

---

## Tính năng

- **Ôn theo lịch cá nhân.** Trong **Today → Recommended practice**, app chọn một bộ có từ quá hạn lâu nhất. Nếu cùng hạn, từ sai nhiều được ưu tiên. Mỗi phiên có tối đa 10 từ, dành tối đa 2 chỗ cho từ mới khi còn nhiều từ đến hạn. Trả lời sai đưa từ về lịch ôn hôm nay. Trả lời đúng khi đến hạn sẽ giãn lịch theo các mốc 1, 2, 4, 8, 16, 32 ngày. Số lần sai đã ghi nhận có thể rút ngắn khoảng ôn tới một nửa, tối thiểu 1 ngày. Ôn đúng trước hạn giữ nguyên ngày hẹn.
- **Nhắc học khi đóng app.** Mở **Settings → Daily study reminder**, chọn giờ và tải tệp `.ics`. Nhập tệp vào ứng dụng lịch và bật cảnh báo cho sự kiện. Lịch sẽ nhắc hằng ngày theo giờ đã chọn, kể cả ngày đã ôn xong. Bạn có thể sửa giờ hoặc xóa sự kiện trong lịch. Tính lịch ôn và tạo tệp nhắc đều chạy trên thiết bị, dùng được ngoại tuyến sau khi PWA đã lưu bộ nhớ đệm.
- **3 chế độ học:** **Flashcards**, **Learn** (trắc nghiệm & tự luận tự đối chiếu đúng/sai) và **Test**, kèm ôn lại riêng các từ chưa thuộc.
- **Chuỗi ngày học (Streak):** Huy hiệu ngọn lửa đổi màu theo cột mốc ngày học liên tiếp; chuyển xám nếu chưa học trong ngày và mất chuỗi khi bỏ quá 1 ngày.
- **Sổ từ hay sai (Mistakes):** Tự động ghi lại các từ trả lời sai từ cả 3 chế độ, sắp xếp theo số lần sai nhiều nhất; trả lời đúng liên tiếp 2 lần sẽ tự chuyển sang mục **Fixed** (vẫn cho phép xoá thủ công).
- **Sổ tay từ vựng gọn gàng:** Lưu từ kèm nghĩa, loại từ, phiên âm, câu ví dụ; chế độ **Hide** chỉ ẩn nghĩa để luyện đoán qua ví dụ; lọc nhanh bộ đã lưu (**Saved**) và tìm kiếm tức thì.
- **Nhập nhanh & chia sẻ:** Dán danh sách (`từ - nghĩa`) hoặc nhập file `.txt` / `.csv` / `.tsv` (Excel, Google Sheets, Anki), tự gợi ý nghĩa tiếng Việt khi ô trống.
- **Đồng bộ & Offline:** Đăng nhập Google để đồng bộ qua Google Drive cá nhân (hoặc dùng chế độ khách không cần đăng nhập), cài đặt PWA để học offline, đọc phát âm bằng *Web Speech API* và hỗ trợ Sáng / Tối.

<details>
<summary><strong>Quy luật tính chuỗi ngày học (Streak)</strong></summary>

Chuỗi **không** tự cộng khi chỉ mở app hay thêm/sửa từ. Một ngày được tính khi bạn **hoàn thành xong ít nhất 1 phiên học**:

- **Flashcards:** lật và đánh dấu đến hết thẻ cuối cùng.
- **Learn:** trả lời xong toàn bộ hàng đợi của phiên.
- **Test:** bấm **Submit** nộp bài.

Quy tắc cộng/reset (mỗi ngày chỉ cộng **tối đa +1**):

- Hôm qua có học → `current + 1`.
- Đã hoàn thành ít nhất 1 phiên trong hôm nay → giữ nguyên số chuỗi.
- Bỏ lỡ ít nhất 1 ngày (không học cả hôm qua lẫn hôm nay) → chuỗi hiện tại (`current`) reset về `0` (học lại hôm nay bắt đầu từ `1`).
- **Kỷ lục (`best`):** luôn lưu chuỗi ngày học liên tiếp dài nhất từ trước tới nay (`longest`), chỉ hiển thị cạnh ngọn lửa khi `best > current`. Khi đồng bộ Google Drive, app lấy giá trị `best` lớn nhất giữa các thiết bị.
- **Cột mốc màu ngọn lửa:** `1` (cam) · `30` (đỏ cam) · `100` (hồng) · `200` (tím) · `300` (xanh dương) · `1000` (xanh lá).

</details>

## Demo

| Trang chủ | Flashcards |
| :---: | :---: |
| <img src="img/screenshots/Home.png" alt="Trang chủ" width="400" /> | <img src="img/screenshots/Flashcard.png" alt="Flashcards" width="400" /> |
| **Learn** | **Test** |
| <img src="img/screenshots/Learn.png" alt="Learn" width="400" /> | <img src="img/screenshots/Test.png" alt="Test" width="400" /> |

## Sử dụng & Cài đặt

- **Dùng ngay trên web (khuyên dùng):** Mở **[engvocabs.vercel.app](https://engvocabs.vercel.app)** trên Chrome / Edge / Safari.
- **Cài thành app offline (PWA):** Nhấn biểu tượng **Install / Cài đặt** trên thanh địa chỉ trình duyệt (hoặc *Add to Home Screen* trên iOS).

<details>
<summary><strong>Định dạng nhập nhanh danh sách từ</strong></summary>

Mỗi dòng một từ (hỗ trợ `-`, `:`, `=` hoặc `,`):

```text
accommodation - chỗ ở, nơi ở
look up: tra cứu
```

Hoặc dán từ Excel / Google Sheets / file CSV theo thứ tự cột: `từ | nghĩa | câu ví dụ | loại từ | phiên âm` (chỉ 2 cột đầu là bắt buộc).

</details>

## Phím tắt

Phím tắt không chạy khi đang gõ trong ô nhập (trừ tổ hợp `Ctrl` / `⌘`). Nhấn `Esc` để thoát ô nhập hoặc quay lại.

<details>
<summary><strong>Xem bảng phím tắt đầy đủ (Windows / Linux / macOS)</strong></summary>

| Màn hình | Phím | Tác dụng |
|---|---|---|
| **Mọi nơi** | `D` / `Esc` | Đổi Sáng/Tối · Đóng hộp thoại / quay lại |
| **Trang chủ** | `/` · `N` | Tìm bộ từ · Tạo bộ từ mới |
| **Trang bộ từ** | `Space` · `←`/`→` · `S` | Lật thẻ xem trước · Chuyển thẻ · Đọc to |
| | `F` / `L` / `T` · `E` | Mở Flashcards / Learn / Test · Sửa bộ từ |
| **Sửa bộ từ** | `Enter` | Term → Definition · Dùng nghĩa gợi ý |
| | `Ctrl + Enter` · `Ctrl + S` | Thêm thẻ mới · Lưu bộ từ |
| **Flashcards** | `Space` / `↑` / `↓` | Lật thẻ |
| | `←`/`1` · `→`/`2` · `Z` | Chưa thuộc · Đã thuộc · Hoàn tác |
| | `S` · `O` | Đọc to · Mở tuỳ chọn |
| **Learn** | `1`–`9` · `Ctrl + ?` · `Enter`/`Space` | Chọn đáp án · Không biết · Câu tiếp |
| | `Enter` → `1` / `2` | Tự luận: xem đáp án → chọn sai / đúng |
| **Test & Kết quả** | `Enter` · `Ctrl + Enter` · `R` | Tạo bài · Nộp bài · Học lại từ sai |

> **macOS:** dùng `⌘` thay cho `Ctrl`, `⌫` thay cho `Backspace`, `↩` thay cho `Enter`.

</details>

## Tech Stack

- **Web thuần:** HTML5, CSS3 (CSS Variables, Flexbox, Grid), Vanilla JavaScript, font cục bộ `.woff2` (`Lora`, `Be Vietnam Pro`, `Patrick Hand`).
- **Offline & Lưu trữ:** PWA (`manifest.json`), Service Worker (`sw.js`), `localStorage` & `sessionStorage`.
- **APIs miễn phí:** Google Identity Services (OAuth 2.0), Google Drive API v3 (`appDataFolder`), Web Speech API (`speechSynthesis`).
- **Triển khai:** [Vercel](https://engvocabs.vercel.app).
