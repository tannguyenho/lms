# Demo 2 phương án LMS (prototype bấm thử)

Prototype tĩnh, không có backend, dữ liệu mẫu tiếng Việt. Trạng thái bấm thử (ghi chú, nộp bài, câu trả lời) lưu trong trình duyệt.

- `apps/pa1-hocvien`: Phương án 1, app học viên
- `apps/pa1-clevel`: Phương án 1, app dashboard C-level
- `apps/pa2`: Phương án 2, một app cho học viên và giảng viên (chuyển vai ở góc trên)
- `shared/`: màn hình và dữ liệu dùng chung

Build: `node demos/build.mjs [tên-app]` ghép `shared/` vào `dist/<tên-app>/`. Mỗi app là một project Vercel với build command `node demos/build.mjs <tên-app>` và output `demos/dist/<tên-app>`.
