# Hướng dẫn Export Database - BlueBolt AI Software

## Các file export đã tạo:

### 1. `database_export.sql` (Export đầy đủ)
- Chứa toàn bộ cấu trúc database và dữ liệu
- Bao gồm tất cả các bảng, indexes, constraints, sequences
- File này có thể dùng để khôi phục lại toàn bộ database

### 2. `database_data_only.sql` (Chỉ dữ liệu)
- Chỉ chứa dữ liệu (INSERT statements)
- Không bao gồm cấu trúc bảng
- Dùng để import dữ liệu vào database đã có cấu trúc

## Cách sử dụng:

### Để khôi phục database đầy đủ:
```bash
psql $DATABASE_URL < database_export.sql
```

### Để chỉ import dữ liệu:
```bash
psql $DATABASE_URL < database_data_only.sql
```

## Cấu trúc Database hiện tại:

1. **agents** - Thông tin các AI agents
2. **chat_messages** - Tin nhắn trong chat
3. **chat_sessions** - Phiên chat
4. **knowledge_sources** - Nguồn kiến thức
5. **users** - Thông tin người dùng
6. **voice_settings** - Cài đặt giọng nói
7. **email_drafts** - Bản thảo email
8. **email_schedules** - Lịch gửi email

## Ngày export: 
$(date)

## Lưu ý:
- Luôn backup database trước khi import
- File export chứa dữ liệu development, không phải production
- Kiểm tra connection string trước khi import