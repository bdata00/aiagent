# BlueBolt AI - Trợ lý AI đa chức năng cho doanh nghiệp

![BlueBolt AI Logo](assets/icon.png)

## Giới thiệu

BlueBolt AI là một ứng dụng desktop hoàn chỉnh cung cấp bộ trợ lý AI đa chức năng cho các doanh nghiệp phần mềm. Ứng dụng được thiết kế để hỗ trợ nhiều phòng ban khác nhau như Sales, Marketing, Business Analysis, Testing, UI/UX, HR, Accounting và Administration. Ứng dụng hỗ trợ cả tiếng Việt và tiếng Anh.

## Tính năng chính

- **Không gian làm việc theo phòng ban**: Tổ chức AI agent theo từng phòng ban với giao diện trực quan.
- **AI Agent đa chức năng**: Mỗi phòng ban có các AI agent đặc thù phục vụ nhu cầu riêng.
- **Tùy chỉnh giọng điệu**: Thiết lập giọng điệu, phong cách và mức độ chi tiết cho từng AI agent.
- **Quản lý tri thức**: Tải lên và quản lý tài liệu, văn bản để AI có thể học và tham khảo.
- **Tích hợp OpenAI**: Sử dụng trí tuệ nhân tạo tiên tiến để đưa ra phản hồi chính xác và hữu ích.
- **Hoạt động offline**: Ứng dụng có thể chạy hoàn toàn offline với các phản hồi mẫu khi không có OpenAI API key.
- **Giao diện thân thiện**: Thiết kế theo phong cách Material Design với màu sắc chủ đạo là cam và xanh.

## Cài đặt

### Yêu cầu hệ thống

- Windows 10/11 (64-bit)
- macOS 10.13 trở lên (chỉ với Intel hoặc ARM)
- Linux (Ubuntu, Debian, Fedora)
- RAM: tối thiểu 4GB (khuyến nghị 8GB)
- Dung lượng trống: ít nhất 500MB

### Tải về và cài đặt

1. Tải file cài đặt phù hợp với hệ điều hành từ [trang releases](https://github.com/your-repo/bluebolt-ai/releases)
2. Cài đặt ứng dụng:
   - Windows: Chạy file `.exe` và làm theo hướng dẫn
   - macOS: Mở file `.dmg` và kéo ứng dụng vào thư mục Applications
   - Linux: Chạy file `.AppImage` (Nhớ cấp quyền thực thi: `chmod +x BlueBolt.AppImage`)

## Sử dụng

### Đăng nhập

Khi khởi động lần đầu, ứng dụng sẽ tạo một tài khoản local. Người dùng có thể nhập OpenAI API key trong phần cài đặt để kích hoạt tính năng AI đầy đủ.

### Không gian làm việc

1. **Dashboard**: Hiển thị tổng quan về các AI agent và hoạt động gần đây.
2. **Không gian làm việc**: Danh sách các phòng ban với AI agent tương ứng.
3. **Kho tri thức**: Quản lý tài liệu, văn bản để AI có thể học và tham khảo.
4. **Cài đặt**: Thiết lập API key, cấu hình ứng dụng và tùy chỉnh giao diện.

### Các AI Agent theo phòng ban

#### Sales
- Đánh giá khách hàng tiềm năng
- Tự động hóa Email & Theo dõi
- Phân tích bán hàng
- Tạo kịch bản bán hàng
- Dự báo doanh thu
- Phân tích đối thủ cạnh tranh

#### Marketing
- Tạo nội dung Marketing
- Phân tích thị trường & Khách hàng
- Tối ưu hóa quảng cáo
- Lập kế hoạch chiến dịch
- Theo dõi hiệu suất Marketing

#### Business Analysis
- Chuyển đổi cuộc họp thành tài liệu
- Tạo mẫu giao diện
- Phân tích phản hồi khách hàng
- Tạo use case & user story
- Hỗ trợ tạo tài liệu nghiệp vụ

#### Testing
- Tạo test case tự động
- Đề xuất kịch bản kiểm thử
- Phân tích lỗi hệ thống
- Kiểm thử tự động
- Phân tích độ bao phủ kiểm thử

#### UI/UX Design
- Hỗ trợ thiết kế wireframe
- Phân tích hành vi người dùng
- Tạo nội dung UX
- Kiểm tra tính nhất quán UI/UX
- Lập kế hoạch A/B Testing

#### HR
- Sàng lọc CV
- Tạo tài liệu HR
- Phân tích dữ liệu nhân sự
- Đề xuất chương trình đào tạo
- Chatbot hỗ trợ nội bộ HR

#### Accounting
- Tự động hóa xử lý chứng từ
- Phân loại giao dịch
- Tạo báo cáo tài chính
- Phân tích dòng tiền
- Kiểm tra lỗi kế toán

#### Administration
- Quản lý cơ sở vật chất
- Tạo văn bản hành chính
- Nhắc nhở công việc
- Phân tích sử dụng tài nguyên
- Chatbot hỗ trợ nội bộ Admin

## Phát triển

Nếu bạn muốn đóng góp hoặc tùy chỉnh ứng dụng, hãy làm theo các bước sau:

```bash
# Clone repository
git clone https://github.com/your-repo/bluebolt-ai.git
cd bluebolt-ai

# Cài đặt dependencies
npm install

# Chạy ứng dụng trong chế độ development
npm run dev

# Build ứng dụng
npm run build

# Đóng gói ứng dụng cho Windows
bash build-electron.sh
```

## Giấy phép

Ứng dụng này được phân phối dưới giấy phép MIT. Xem file `LICENSE` để biết thêm chi tiết.

## Hỗ trợ

Nếu bạn gặp vấn đề khi sử dụng ứng dụng, vui lòng tạo issue trên GitHub hoặc liên hệ qua email support@bluebolt.ai.