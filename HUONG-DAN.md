# Đưa TOEIC Hero lên điện thoại / iPad

Điện thoại không mở được file trên máy tính, nên cần đưa thư mục này lên một địa chỉ web (miễn phí).

## Cách dễ nhất: Netlify Drop
1. Vào https://app.netlify.com/drop (đăng nhập bằng email hoặc Google).
2. Kéo cả thư mục `toeic-hero` vào khung.
3. Netlify cho bạn một đường link https. Mở link đó trên điện thoại / iPad.

## Cách khác: GitHub Pages hoặc Cloudflare Pages
Tạo repo, đưa toàn bộ file lên, bật Pages cho nhánh chính.

## Thêm vào màn hình chính (như một app)
- iPhone / iPad (Safari): nút Chia sẻ -> "Thêm vào Màn hình chính".
- Android (Chrome): menu ba chấm -> "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính".

## Lưu ý
- Dữ liệu (XP, chuỗi ngày, từ đã thêm) lưu riêng trên từng thiết bị. Muốn chuyển sang máy khác:
  tab Từ vựng -> "Sao lưu / chuyển dữ liệu" -> Xuất, rồi dán vào máy kia và bấm Nhập.
- Khi sửa code và đưa lên lại, nếu điện thoại chưa thấy bản mới thì đóng hẳn app rồi mở lại.
- Nếu đổi tên file trong thư mục, nhớ cập nhật danh sách FILES trong `sw.js`.
