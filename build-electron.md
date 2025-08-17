# Hướng dẫn đóng gói ứng dụng BlueBolt AI thành file cài đặt Windows

Dưới đây là các bước để đóng gói ứng dụng thành file cài đặt trên máy tính của bạn:

## Bước 1: Chuẩn bị môi trường

1. Clone mã nguồn từ Replit về máy của bạn
2. Cài đặt Node.js và npm (phiên bản Node.js >= 16)
3. Cài đặt các dependency:
```bash
npm install
```

## Bước 2: Chỉnh sửa package.json

Thêm các script build cho Electron vào file package.json:

```json
"scripts": {
  "dev": "NODE_ENV=development tsx server/index.ts",
  "build": "vite build && esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist",
  "start": "NODE_ENV=production node dist/index.js",
  "check": "tsc",
  "db:push": "drizzle-kit push",
  "electron:build": "npm run build && electron-builder build",
  "electron:build:win": "npm run build && electron-builder build --win",
  "electron:build:mac": "npm run build && electron-builder build --mac",
  "electron:build:linux": "npm run build && electron-builder build --linux"
}
```

## Bước 3: Build ứng dụng

### Để build cho Windows:
```bash
npm run electron:build:win
```

### Để build cho macOS:
```bash
npm run electron:build:mac
```

### Để build cho Linux:
```bash
npm run electron:build:linux
```

## Bước 4: Tìm file cài đặt

Sau khi build thành công, bạn có thể tìm thấy file cài đặt trong thư mục `release`:

- Windows: `release/BlueBolt AI Setup x.x.x.exe` (installer) và `release/BlueBolt AI x.x.x.exe` (portable)
- macOS: `release/BlueBolt AI-x.x.x.dmg`
- Linux: `release/BlueBolt AI-x.x.x.AppImage`

## Cấu hình đã thiết lập

- Các file icon đã được tạo trong thư mục `assets/`
- Cấu hình electron-builder đã được thiết lập trong file `electron-builder.json`
- Electron main process được cấu hình trong `main.js`
- Preload script được cấu hình trong `preload.js`

## Lưu ý:

- Ứng dụng đã được cấu hình để chạy hoàn toàn offline khi không có OpenAI API key
- Người dùng có thể nhập OpenAI API key trong phần cài đặt của ứng dụng
- Mỗi lần đóng gói, phiên bản sẽ được tự động tăng lên trong file package.json