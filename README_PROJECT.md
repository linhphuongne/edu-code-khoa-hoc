# EduCode – Website giới thiệu khóa học lập trình

## Các trang chính
- `html/index.html`: Trang chủ.
- `html/courses.html`: Danh sách 8 khóa học, tìm kiếm và bộ lọc.
- `html/course_detail.html?id=<course_id>`: Mục tiêu, thông tin và chương trình học của khóa được chọn.
- `html/lesson_detail.html?course=<course_id>&lesson=<lesson_id>`: Nội dung từng bài học.
- `html/practice.html`: Thư viện bài tập.
- `html/coding.html?id=<exercise_id>`: Giao diện đọc đề và editor minh họa; chưa có compiler/chấm tự động.

## Học liệu
Dữ liệu chương trình học tập trung tại `js/course_data.js`. Có 8 khóa học, mỗi khóa gồm 3 chương và 9 bài học (72 bài học tổng cộng). Mỗi bài có phần giới thiệu/lý thuyết, ví dụ mã nguồn hoặc giả mã, nhiệm vụ vận dụng, nội dung ghi nhớ và thẻ kiến thức. Sơ đồ minh họa theo từng lĩnh vực nằm trong `assets/images/lesson_*.svg`.

## Chạy dự án
Mở `html/index.html` bằng trình duyệt hoặc dùng Live Server trong VS Code. Không cần cài backend hay cơ sở dữ liệu.

## Giới hạn chức năng
- Tìm kiếm/lọc khóa học và bài tập chạy phía trình duyệt.
- Trang học liệu là nội dung mẫu tĩnh; chưa lưu tiến độ học hoặc tài khoản.
- Khu vực coding là giao diện minh họa, không thực thi/chấm code trên máy chủ.
- Số liệu giới thiệu trên trang chủ (nếu có) là nội dung minh họa, không phải thống kê người dùng thực.


## Tài khoản, giỏ hàng và mua khóa học (mô phỏng)
- `js/auth_cart.js`: đăng ký, đăng nhập, đăng xuất, menu tài khoản, giỏ hàng và xác nhận mua khóa học.
- `js/course_data.js`: dữ liệu 8 khóa học; trường `price` là giá minh họa có thể chỉnh sửa.
- `css/common.css`: giao diện dùng chung cho modal tài khoản, menu tài khoản, giỏ hàng và thông báo.
- Tài khoản được lưu trong `localStorage` theo trình duyệt; giỏ hàng, đơn hàng và khóa học đã mua được tách theo tên đăng nhập.
- Người dùng có thể xem khóa học khi chưa đăng nhập. Khi thêm khóa học vào giỏ, hệ thống yêu cầu đăng nhập/đăng ký. Một khóa học chỉ xuất hiện một lần trong giỏ.
- Xác nhận mua hàng chỉ là mô phỏng: không có cổng thanh toán, không phát sinh giao dịch thật.
- Dữ liệu `localStorage` chỉ dùng cho bản trình diễn trên cùng trình duyệt. Không dùng cho tài khoản thật vì dữ liệu phía trình duyệt có thể bị xem/sửa; muốn triển khai thực tế cần backend, lưu mật khẩu an toàn và kiểm tra giao dịch phía máy chủ.

## Cách chạy bản có tài khoản và giỏ hàng
1. Mở thư mục `EduCode` bằng VS Code.
2. Chạy `html/index.html` bằng Live Server (khuyến nghị) để các trang cùng dùng chung origin và dữ liệu `localStorage`.
3. Đăng ký tài khoản thử, đăng nhập, mở trang Khóa học và thêm khóa học vào giỏ.
4. Xác nhận mua mô phỏng; kiểm tra menu tài khoản > Khóa học của tôi hoặc Lịch sử mua hàng.

**Lưu ý:** Giá của 8 khóa học hiện là dữ liệu minh họa để thử nghiệm luồng mua bán, nhóm có thể thay đổi trong `js/course_data.js`.
