# Xưởng video: dán kịch bản, ra video

Phần mềm chạy trên trình duyệt, biến **một kịch bản chữ** thành **video hoàn chỉnh**: có hình, nhân vật diễn, giọng đọc tiếng Việt, phụ đề, nhạc nền và ảnh bìa. Dùng được trên điện thoại và máy tính.

![Bốn ảnh bìa do phần mềm tự làm từ kịch bản chữ](docs/anh/phim_anime.jpg)

**Đi nhanh tới:** [Làm được gì](#làm-được-gì) · [Chạy trên Windows](#chạy-trên-máy-tính-windows) · [Cách dùng](#cách-dùng) · [Đưa lên mạng](#đưa-lên-mạng-không-bắt-buộc) · [Đổi thương hiệu](#đổi-thương-hiệu) · [Sửa và thêm](#sửa-và-thêm-nhân-vật-cảnh-cử-chỉ) · [Lỗi hay gặp](#lỗi-hay-gặp)

## Làm được gì

| Mục trên trang | Loại video | Máy dựng |
|---|---|---|
| **Anime** | Phim vẽ kiểu anime: một người kể, nhiều vai nói chuyện, truyện cổ tích. Cảnh và nhân vật vẽ hoàn toàn bằng code | `anime/` |
| **Kịch tính** | Phim ngắn nhiều tập kiểu tổng tài, trọng sinh | `tong_tai/` |
| **Kể chuyện** | Phim người que, phim nền tranh | `ke_chuyen/` |
| **Vẽ tay** | Bàn tay vẽ từng nét lên bảng, hợp video kiến thức | `engine/` |
| **Phim hay** | Phim hoạt hình 2D nền tranh | kho riêng, tải về `.phim_hay/` |
| Chưa có trang, chạy bằng lệnh | Phim khối 3D: người khối, phố 3D, chữ to hai từ một; viết tay hoặc tự dựng từ kịch bản chữ tiếng Việt, tiếng Anh | `khoi/` |

![Trang Anime trên máy tính: ba bước nằm cạnh nhau](docs/anh/trang_web.jpg)

## Phần mềm chạy như thế nào

```mermaid
flowchart LR
  A[Bạn dán kịch bản<br>trên trang web] --> B[Cloudflare Worker<br>giữ mật khẩu, nhận lệnh]
  B --> C[GitHub Actions<br>máy dựng]
  C --> D[Giọng CapCut đọc lời]
  D --> E[Trình duyệt ẩn<br>vẽ từng khung hình]
  E --> F[ffmpeg ghép<br>hình và tiếng]
  F --> G[GitHub Releases<br>cất video]
  G --> A
```

Có hai cách chạy: ngay trên máy tính Windows (xem [mục này](#chạy-trên-máy-tính-windows)), hoặc trên mạng như hình trên. Trên mạng không cần thuê máy chủ, ba dịch vụ chia nhau việc:

- **Cloudflare Workers** chạy trang web. Trang không tự dựng phim, chỉ nhận kịch bản rồi gọi máy dựng.
- **GitHub Actions** là máy dựng: mỗi lần bấm "Dựng phim", GitHub mở một máy tạm, làm xong thì tắt.
- **GitHub Releases** là nơi cất video. Trang web lấy video từ đó cho bạn xem và tải.

## Chạy trên máy tính Windows

Cả năm trang chạy ngay trên máy, không cần GitHub, Cloudflare hay mật khẩu. Máy có card đồ họa dựng phim 1 phút trong khoảng 1 đến 2 phút.

**Cần có:** Windows 10/11, [Node.js 24](https://nodejs.org), [Python 3.11](https://www.python.org) và Google Chrome. Thêm [Git](https://git-scm.com) nếu dùng trang Phim hay. `ffmpeg` được cài kèm. Phải có mạng để lấy giọng đọc CapCut.

1. Bấm đúp **`start.bat`**. Lần đầu máy tự cài thư viện và tải kho hình Phim hay, mất vài phút.
2. Trình duyệt mở `http://127.0.0.1:4320/anime`. Dán kịch bản rồi bấm dựng.
3. Phim nằm trong `.du_lieu/phim/`. Nhật ký từng lần dựng nằm trong `.du_lieu/viec/`.

Đóng cửa sổ đen là tắt. Các phim dựng lần lượt, mỗi lúc một phim. Danh sách trên trang chỉ hiện phim trong hai ngày gần nhất, phim cũ hơn vẫn còn trong thư mục.

Muốn đổi cổng, dùng nút "Claude viết kịch bản" hoặc lấy lời từ link video: chép `.env.example` thành `.env` rồi điền vào. Phần "máy tự vẽ" món đồ lạ ở trang Anime cần Workers AI của Cloudflare nên không chạy trên máy.

### Giọng đọc

Giọng lấy từ CapCut, không cần khóa. Chỉ dùng 11 giọng trong `engine/giong_capcut.json`; ai đọc giọng nào do `engine/quy_tac_giong.py` quyết định, chung cho mọi kiểu phim:

| | Phim tiếng Việt | Phim tiếng Anh |
|---|---|---|
| **Giọng kể, cố định** | Minh Quân | Giọng nam năng động II (Jamal) |
| **Nhân vật nam** | Anh Dũng, Minh Quân | Dorian, Jake, Giọng nam năng động II |
| **Nhân vật nữ** | Ngọc Hân, Thu Hương, Thanh Mai | Chloe, Emma, Grace |

- Tiếng của phim xét theo lời đọc, nên giọng Việt không bao giờ đọc phim tiếng Anh và ngược lại.
- Một nhân vật giữ một giọng cả phim. Các nhân vật được chia giọng khác nhau; hết giọng cùng giới mới dùng lại.
- Người kể là nam thì nói chuyện trong phim cũng bằng giọng kể. Người kể là nữ thì lời kể vẫn là giọng cố định, lời thoại dùng giọng nữ.

Trong kịch bản, chọn giọng cho nhân vật bằng chữ `giọng`:

```text
VAI: Nam = du học sinh nam, giọng Minh Quân; Bà = bà cụ, giọng Thu Hương
```

Tên giọng ngoài danh sách, kể cả trong kịch bản cũ, được đổi sang giọng gần nhất. Tệp `job.json` có thể thu hẹp giọng nhân vật bằng `character_voice_pool` hoặc `voice_pool`; `narrator_voice` và `giong_ke` không đổi được giọng kể. Đây là đường gọi không chính thức của CapCut nên có thể ngừng chạy khi họ thay đổi; khi đó sửa ở `engine/capcut_tts.py`. Câu đã đọc được cất trong `.du_lieu/giong/`, dựng lại không phải đọc lại.

### Chạy từng máy dựng và chạy kiểm tra

```bash
.venv/Scripts/python anime/lam_phim.py anime/mau/chiec_o.txt ra_thu   # Anime
.venv/Scripts/python tong_tai/lam_phim.py job.json ra_thu             # Kịch tính
.venv/Scripts/python ke_chuyen/dung_phim.py job.json ra_thu           # Kể chuyện
.venv/Scripts/python engine/lam_video.py job.json ra_thu              # Vẽ tay
.venv/Scripts/python khoi/lam_phim.py di_lui ra_thu                    # Phim khối 3D
.venv/Scripts/python -m pytest tests                                  # kiểm tra
```

`job.json` có dạng `{"id": "thu", "script": "nội dung kịch bản"}`. Đặt `FAKE_TTS=1` để dùng tiếng bíp thay giọng đọc. Đặt `BO_VE=d3d11` hoặc `BO_VE=phan_mem` nếu card đồ họa không vẽ được bằng Vulkan.

## Cách dùng

1. **Lấy câu lệnh.** Chọn loại phim, bấm chép câu lệnh, dán vào ChatGPT, Gemini hoặc Claude. AI viết ra kịch bản đúng dạng phần mềm đọc được.
2. **Dán kịch bản.** Phần mềm báo ngay chỗ nào nó chưa vẽ được.
3. **Xem thử rồi dựng.** Phim ngắn thường mất khoảng 3 đến 8 phút. Tắt trang máy vẫn chạy tiếp.

Kịch bản trông như thế này:

```text
TÊN: Bát mì của mẹ
VAI: Nam = du học sinh nam; Mẹ = mẹ quê

CẢNH: phòng trọ, đêm + trong nhà ở quê | Nam, Mẹ
[Nam: gọi điện, cười]
Mẹ (ấm áp): Con ăn cơm chưa?
Nam (cười): Con ăn rồi. Có cả canh cá mẹ ạ.
KỂ: Mẹ im một lúc.

KẾT: Đi xa mấy năm, | mẹ vẫn hỏi một câu.
```

Trang **Anime** còn nhận cả truyện viết thường, không cần định dạng: máy tự chọn cảnh và cử chỉ.

Kịch bản mẫu nằm ở `anime/mau/`, `tong_tai/phim/`, `ke_chuyen/MAU_*.txt` và `KICH_BAN_MAU.txt`. Cách viết kỹ hơn cho trang Vẽ tay và Kể chuyện: [docs/CHI_TIET_KICH_BAN.md](docs/CHI_TIET_KICH_BAN.md).

## Đưa lên mạng (không bắt buộc)

> [!NOTE]
> Cách này chưa chạy thử lại sau khi đổi sang giọng CapCut. Bản đã chạy thử là [bản trên máy tính](#chạy-trên-máy-tính-windows).

Trang web chạy trên Cloudflare Workers, phim dựng trên GitHub Actions và cất ở GitHub Releases. Kho công khai được dùng máy dựng miễn phí, nhưng khi đó ai cũng xem được mã, kịch bản và phim.

1. Trong `web/wrangler.toml`, đặt `REPO = "tài-khoản/tên-kho"`. Dòng `name` là tên địa chỉ trang.
2. Trong kho: **Settings** → **Secrets and variables** → **Actions**, thêm:

| Tên | Giá trị | Bắt buộc |
|---|---|---|
| `GH_PAT` | Khóa GitHub fine-grained, chỉ kho này, quyền **Actions** và **Contents** ở mức **Read and write** | Có |
| `CF_API_TOKEN` | Khóa Cloudflare theo mẫu **Edit Cloudflare Workers** | Có |
| `CF_ACCOUNT_ID` | Account ID trong Cloudflare, mục **Workers & Pages** | Có |
| `APP_PASSWORD` | Mật khẩu vào trang web, nên dài và khó đoán | Có |
| `CLAUDE_KEY` | Khóa Claude API, cho nút "Claude viết kịch bản". Tính tiền theo lượt | Không |
| `SUPADATA_KEY` | Khóa [Supadata](https://supadata.ai), để lấy lời từ link video | Không |

3. Tab **Actions** → **Dang trang web** → **Run workflow**. Xong thì mở bước **Dang web** để lấy địa chỉ.

Không viết khóa vào bất kỳ tệp nào trong kho.

## Đổi thương hiệu

Tên, tên kênh, hotline và hashtag nằm ở một chỗ: `web/src/thuong_hieu.js`. Sửa xong thì mở lại `start.bat`.

- **Logo trong phim Vẽ tay:** `engine/assets/logo.png` (nền trong suốt)
- **Biểu tượng trang web:** `engine/assets/app_icon_180.png` và `app_icon_512.png`

## Các thư mục

```text
web/                  trang web
  src/worker.js         máy chủ nhỏ: mật khẩu, gọi máy dựng, trả video
  src/*.html            mỗi loại phim một trang; chung.html là menu dùng chung
.github/workflows/    lệnh cho máy dựng của GitHub, mỗi loại phim một tệp
anime/                phim anime
  vai.js                nhân vật          kho.js, canh_*.js     các cảnh
  cam_tay.js            đồ cầm tay, kính  ve_them.js            đọc bản vẽ VẼ ĐỒ, VẼ CẢNH
  khuon.js              nội thất dựng sẵn canh_khuon.js         cảnh ghép từ vài dòng chữ
  cam_tay2.js           thêm đồ, khuôn đồ lạ
  ghep_vai.js           ghép người từ lời tả, mũ, nghề
  dien_vien.js          cử chỉ, nét mặt   may.js                đọc kịch bản, chọn góc máy
  nguoi3d.js            vẽ người          lam_phim.py           lồng tiếng, xuất video
tong_tai/             phim kịch tính
ke_chuyen/            phim người que; dung_phim.py có phần giọng đọc dùng chung
engine/               video vẽ tay, kho hình, nhạc, từ điển phát âm (phat_am.json)
  capcut_tts.py         giọng đọc CapCut  giong_capcut.json     danh sách giọng
khoi/                 phim khối 3D
  nguoi.js              nhân vật: dáng khối, mắt có mống và mí, quần áo có đường chỉ, tóc từng lọn, mũ
  doc_kb.js             đọc kịch bản chữ (TÊN/TITLE, KỂ/SAY…)
  kich_ban.js           kịch bản chữ thành cảnh: nhân vật, cử chỉ, máy quay
  noi.js                nơi chốn, đồ vật, bảng số trên đầu, mưa tuyết
  nhan_vat.js           nhân vật chính cố định (Tôm / Tom): tóc, mặt, tai nghe, giọng; kịch bản chỉ đổi quần áo
  hieu_ung.js           gạch chữ, nước, lửa, khói, pha lê, đốm sáng (viết trong kịch bản: CÓ: …)
  the_gioi.js           con vật, nhà, cổng, đồ vật, ánh sáng
  may.js                máy quay, chữ     phim/                 mỗi phim một tệp
  lam_phim.py           lồng tiếng, xuất video; --xem để xem thử từng cảnh
  three/                thư viện three.js 0.180 (giấy phép MIT)
may_nha/              chạy cả trang trên máy tính Windows (start.bat)
tests/                kiểm tra tự động
```

## Sửa và thêm nhân vật, cảnh, cử chỉ

Mọi thứ trong phim anime là chữ và số trong code, không phải tệp ảnh.

**Thêm nhân vật:** thêm một dòng cạnh các dòng `V(...)` có sẵn trong `anime/vai.js`:

```js
V('tai_xe', 'Tài xế', ['tài xế', 'bác tài'], {
  toc: 5, ao: m('#4c9a6a'), aoK: 'so_mi', quan: m('#8a7a5a'), giong: 'Anh Dũng'
});
```

Lần lượt là mã, tên hiện ra, các cách gọi trong kịch bản, rồi kiểu tóc, màu áo, kiểu áo, màu quần và giọng đọc.

**Thêm cử chỉ:** thêm một dòng vào `CUCHI` trong `anime/dien_vien.js`, ghi vị trí hai bàn tay và độ nghiêng của thân, đầu.

**Phim khối 3D từ kịch bản chữ:** ghi `{"script": "…"}` vào `job.json` rồi chạy `python khoi/lam_phim.py job.json <thư mục ra>`, hoặc gửi lên GitHub bằng `khoi.yml`. Mẫu kịch bản: `tests/test_kich_ban_khoi.py`. Vai viết `Tôi = Tôm, đồng phục đội … màu vàng` thì ra đúng nhân vật Tôm. Xem mặt Tôm: `python khoi/lam_phim.py --xem nhan_vat <thư mục ra>`.

**Phim khối 3D viết tay:** chép `khoi/phim/di_lui.js` thành tên khác rồi sửa. Mỗi câu trong `doan` có lời đọc (`loi`) và các cảnh (`canh`: vị trí máy quay, tiếng động, nhân vật). Từ bọc trong `*dấu sao*` hiện màu đỏ. Xem thử không cần giọng: `python khoi/lam_phim.py --xem <tên> <thư mục ra>`.

**Vẽ thử:** điện thoại và máy Mac tự vẽ ngay trên trang. Máy tính Windows, Linux thì máy chủ vẽ giúp (`.github/workflows/xem-thu.yml`), vì bộ vẽ 3D làm đơ máy yếu.

**Không cần thêm bằng tay:** đồ vật hay bối cảnh kịch bản nhắc tới mà kho chưa có, trang Anime nhờ Workers AI (phần miễn phí của Cloudflare) chọn món và màu từ khuôn dựng sẵn rồi nối vào cuối kịch bản. Cách viết khối: xem `docs/CHI_TIET_KICH_BAN.md`.

**Cảnh mưa:** ghi chữ "mưa" vào dòng `CẢNH:`, ví dụ `CẢNH: khu phố, đêm mưa | An`.

**Thêm cảnh:** chép một cảnh gần giống trong `anime/canh_duhoc.js` rồi sửa đồ đạc và màu. Nhớ thêm tên gọi của cảnh vào `NOI_` trong `anime/may.js`.

**Sửa từ đọc sai:** thêm từ và cách đọc vào `engine/phat_am.json`, hoặc dùng mục "Từ điển đọc" ở trang Vẽ tay.

## Lỗi hay gặp

| Hiện tượng | Cách xử lý |
|---|---|
| "GitHub không nhận lệnh dựng (401)" hoặc "(403)" | Chìa khóa `GH_PAT` hết hạn hoặc thiếu quyền Actions, Contents. Tạo lại, thay vào Secrets, rồi chạy lại **Dang trang web** |
| "GitHub không nhận lệnh dựng (404)" | Dòng `REPO` trong `web/wrangler.toml` chưa đúng, hoặc chìa khóa chưa được chọn kho này |
| Bước đăng web báo lỗi Cloudflare | Kiểm tra `CF_ACCOUNT_ID` và `CF_API_TOKEN` |
| Chờ mãi không thấy dựng | Vào tab **Actions** xem đã bật chưa. Kho riêng tư có thể đã hết số phút miễn phí |
| Lần dựng đầu rất lâu | Bình thường: máy phải tải thư viện, các lần sau nhanh hơn |
| "Không đọc được câu nào bằng giọng CapCut" | Xem lại mạng rồi dựng lại. Vẫn lỗi thì có thể CapCut đã đổi cách gọi |
| "Cổng 4320 đang có phần mềm khác dùng" | Xưởng video đã mở sẵn, hoặc đổi `CONG` trong `.env` |
| Đọc sai một từ | Thêm từ đó vào `engine/phat_am.json` |
| Kịch bản báo "chưa có cảnh" | Dùng cảnh trong danh sách trên trang, hoặc tự thêm cảnh mới |

## Xây trên những công cụ này

Giọng đọc CapCut · [Playwright](https://playwright.dev) · [FFmpeg](https://ffmpeg.org) · [Mesa](https://mesa3d.org) · [Cloudflare Workers](https://workers.cloudflare.com) · [GitHub Actions](https://github.com/features/actions)

## Nguồn mã

Bản này phát triển từ [kenhgt247/video](https://github.com/kenhgt247/video); trang Phim hay tải bộ dựng từ [kenhgt247/Phim-hay](https://github.com/kenhgt247/Phim-hay). Hai kho đó chưa gắn giấy phép mã nguồn mở, tác giả cho dùng thử riêng và yêu cầu hỏi trước khi kinh doanh hoặc phát hành lại.
