#!/bin/bash

# Script đóng gói ứng dụng BlueBolt AI thành file cài đặt Windows
# Cần chạy trên máy cục bộ sau khi clone code từ Replit

echo "=== Bắt đầu quá trình đóng gói ứng dụng BlueBolt AI ==="

# Kiểm tra Node.js
if ! command -v node &> /dev/null
then
    echo "⛔ Node.js chưa được cài đặt. Vui lòng cài đặt Node.js trước."
    exit 1
fi

# Kiểm tra npm
if ! command -v npm &> /dev/null
then
    echo "⛔ npm chưa được cài đặt. Vui lòng cài đặt npm trước."
    exit 1
fi

# Cài đặt dependencies
echo "📦 Đang cài đặt dependencies..."
npm install

# Kiểm tra thư mục assets
if [ ! -d "assets" ]; then
    echo "📁 Đang tạo thư mục assets..."
    mkdir -p assets
fi

# Kiểm tra file icon
if [ ! -f "assets/icon.png" ] && [ -f "generated-icon.png" ]; then
    echo "🖼️ Đang copy icon..."
    cp generated-icon.png assets/icon.png
fi

# Tạo icon.ico nếu chưa có
if [ ! -f "assets/icon.ico" ] && [ -f "assets/icon.png" ]; then
    echo "🖼️ Đang tạo icon.ico cho Windows..."
    # Cần cài đặt ImageMagick trước
    if command -v convert &> /dev/null; then
        convert assets/icon.png -define icon:auto-resize=256,128,64,48,32,16 assets/icon.ico
    else
        echo "⚠️ ImageMagick chưa được cài đặt. Vui lòng cài đặt để tạo icon.ico tự động."
        echo "⚠️ Hoặc tự tạo file assets/icon.ico bằng công cụ khác."
    fi
fi

# Thêm scripts vào package.json nếu chưa có
if ! grep -q "electron:build" package.json; then
    echo "📝 Đang thêm scripts build vào package.json..."
    # Sử dụng tools như jq hoặc sed để chỉnh sửa package.json
    # Đây là một ví dụ đơn giản, có thể cần điều chỉnh tùy thuộc vào cấu trúc file package.json
    sed -i 's/"scripts": {/"scripts": {\n    "electron:build": "npm run build \&\& electron-builder build",\n    "electron:build:win": "npm run build \&\& electron-builder build --win",\n    "electron:build:mac": "npm run build \&\& electron-builder build --mac",\n    "electron:build:linux": "npm run build \&\& electron-builder build --linux",/g' package.json
fi

# Chọn nền tảng để build
echo ""
echo "Chọn nền tảng để build:"
echo "1) Windows"
echo "2) macOS"
echo "3) Linux"
echo "4) Tất cả"
read -p "Lựa chọn của bạn (1-4): " choice

# Thực hiện build
echo "🚀 Đang build ứng dụng..."
case $choice in
    1)
        npm run electron:build:win
        ;;
    2)
        npm run electron:build:mac
        ;;
    3)
        npm run electron:build:linux
        ;;
    4)
        npm run electron:build
        ;;
    *)
        echo "⛔ Lựa chọn không hợp lệ"
        exit 1
        ;;
esac

# Kiểm tra kết quả
if [ -d "release" ]; then
    echo "✅ Build thành công! File cài đặt có trong thư mục 'release'"
    ls -la release
else
    echo "❌ Build thất bại. Vui lòng kiểm tra lỗi và thử lại."
fi

echo "=== Kết thúc quá trình đóng gói ==="