import OpenAI from "openai";
import { getOpenAIApiKey } from "@/lib/electron-store";
import { THEME } from "./constants";

export async function createMarketingContent(prompt: string): Promise<string> {
  try {
    // Check if we have an OpenAI API key
    const apiKey = await getOpenAIApiKey();
    if (!apiKey) {
      console.log("Không tìm thấy API key, sử dụng phản hồi mẫu");
      return getDemoMarketingResponse();
    }
    
    console.log("Đã tìm thấy API key, bắt đầu kết nối OpenAI API");
    
    // Initialize OpenAI client
    const openai = new OpenAI({ 
      apiKey: apiKey.trim(),  // Đảm bảo không có khoảng trắng thừa
      dangerouslyAllowBrowser: true // Cho phép gọi API trực tiếp từ trình duyệt
    });
    
    // Sử dụng model GPT-4o mới nhất của OpenAI
    console.log("Bắt đầu gọi API với model gpt-4o");
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // Mô hình mới nhất của OpenAI, được phát hành 13/05/2024
      messages: [
        {
          role: "system",
          content: `Bạn là một trợ lý AI chuyên nghiệp giúp đội Sales đánh giá khách hàng tiềm năng.
                   Cung cấp nội dung phân tích chi tiết, đánh giá và đề xuất cụ thể cho khách hàng được mô tả.
                   Phân tích phải tập trung vào khách hàng cụ thể được nhắc đến, chẳng hạn như "Betagroup" hay công ty được đề cập.
                   Sử dụng ngôn ngữ tiếng Việt rõ ràng, chuyên nghiệp. Kết quả phải hữu ích cho người bán hàng.`
        },
        {
          role: "user",
          content: prompt
        }
      ]
    });
    
    return response.choices[0].message.content || "Không thể tạo nội dung. Vui lòng thử lại.";
  } catch (error) {
    console.error("Error creating marketing content:", error);
    
    // Trả về thông báo lỗi cụ thể thay vì nội dung mẫu không liên quan
    return `
# ⚠️ Lỗi Kết Nối API

Đã xảy ra lỗi khi kết nối đến API để tạo đánh giá. Vui lòng thử lại sau một vài phút.

## Thông tin lỗi:
- Thời gian: ${new Date().toLocaleString()}
- Loại lỗi: Không thể kết nối đến dịch vụ AI

## Giải pháp:
1. Kiểm tra lại kết nối mạng
2. Thử làm mới trang
3. Nếu vẫn gặp vấn đề, vui lòng liên hệ quản trị viên hệ thống

**Lưu ý**: Phân tích khách hàng sẽ được thực hiện sau khi khắc phục lỗi kết nối.`;
  }
}

function getDemoMarketingResponse(): string {
  const responses = [
    `# Chiến dịch Email Marketing - Phần mềm Quản lý Dự án

## Tiêu đề: Tối ưu hóa quy trình dự án của bạn với BlueBolt PM

Kính gửi [Tên khách hàng],

Bạn có đang phải đối mặt với những thách thức này không?
- Các dự án thường xuyên bị trễ tiến độ
- Khó khăn trong việc theo dõi nhiệm vụ và phân công
- Thiếu khả năng nhìn tổng quan về tiến độ dự án

**Giới thiệu BlueBolt PM - giải pháp quản lý dự án toàn diện được thiết kế đặc biệt cho doanh nghiệp vừa và nhỏ tại Việt Nam.**

Với BlueBolt PM, bạn sẽ có thể:
✓ Tăng hiệu suất dự án lên đến 35%
✓ Giảm thời gian báo cáo 60%
✓ Theo dõi tiến độ dự án trong thời gian thực
✓ Tích hợp dễ dàng với các công cụ bạn đang sử dụng

Đặc biệt, từ nay đến cuối tháng, chúng tôi đang có chương trình **MIỄN PHÍ 30 NGÀY DÙNG THỬ** và **GIẢM 25%** cho gói doanh nghiệp khi đăng ký cả năm.

[ĐĂNG KÝ NGAY]

Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ với tôi qua email hoặc số điện thoại dưới đây.

Trân trọng,
[Tên của bạn]
Chuyên viên Tư vấn Giải pháp
BlueBolt Software
Email: [email]
SĐT: [số điện thoại]

P.S: Hãy nhấp vào [ĐÂY] để xem demo 5 phút về cách BlueBolt PM có thể tối ưu quy trình dự án của bạn.`,

    `# Bài đăng Facebook - Khóa học Digital Marketing

📣 **KHAI GIẢNG KHÓA HỌC DIGITAL MARKETING TOÀN DIỆN** 📣

🔥 Bạn muốn trở thành chuyên gia Digital Marketing nhưng không biết bắt đầu từ đâu?
🔥 Bạn đã có kinh nghiệm nhưng muốn nâng cao kỹ năng để đạt hiệu quả tốt hơn?
🔥 Bạn cần một khóa học thực tế, cập nhật xu hướng 2024?

➡️ Khóa học DIGITAL MARKETING TOÀN DIỆN của BlueBolt Academy chính là giải pháp dành cho bạn!

✅ 12 tuần học tập với 30+ giờ nội dung
✅ 6 chứng chỉ được công nhận toàn cầu
✅ Dự án thực tế với doanh nghiệp đối tác
✅ Cơ hội việc làm sau tốt nghiệp

Chỉ còn 5 suất cuối cùng với ưu đãi đặc biệt: Giảm 30% học phí + Tặng khóa học SEO nâng cao trị giá 3 triệu đồng!

⏰ Khóa học bắt đầu: 15/05/2024
📍 Học trực tuyến kết hợp offline tại Hà Nội & TP.HCM

👉 ĐĂNG KÝ NGAY: [Link]
☎️ Hotline: [Số điện thoại]

#DigitalMarketing #BlueBoltAcademy #HocDigitalMarketing`,

    `# Nội dung bài Blog - Công nghệ AI

# 5 Cách Ứng Dụng Trí Tuệ Nhân Tạo Giúp Doanh Nghiệp Vừa và Nhỏ Tăng Doanh Thu

*Cập nhật: Tháng 5/2024*

![AI trong kinh doanh](url_hinh_anh)

## Giới thiệu

Trí tuệ nhân tạo (AI) không còn là công nghệ xa lạ chỉ dành cho các tập đoàn lớn. Ngày nay, doanh nghiệp vừa và nhỏ tại Việt Nam đã có thể tiếp cận và áp dụng AI vào hoạt động kinh doanh với chi phí hợp lý, mang lại lợi thế cạnh tranh đáng kể.

Bài viết này sẽ giới thiệu 5 cách cụ thể để ứng dụng AI vào doanh nghiệp của bạn, giúp tối ưu hóa quy trình, tăng năng suất và đẩy mạnh doanh thu.

## 1. Chatbot thông minh phục vụ khách hàng 24/7

Theo nghiên cứu mới nhất, 67% khách hàng Việt Nam mong đợi được hỗ trợ ngay lập tức khi có thắc mắc về sản phẩm/dịch vụ. Chatbot AI có thể:

- Trả lời các câu hỏi thường gặp tự động
- Hỗ trợ khách hàng tìm sản phẩm phù hợp
- Thu thập thông tin khách hàng tiềm năng
- Chuyển tiếp cho nhân viên khi cần thiết

*Ví dụ thực tế: Công ty XYZ đã tăng tỷ lệ chuyển đổi lên 23% sau khi triển khai chatbot AI, đồng thời giảm 45% chi phí chăm sóc khách hàng.*

[Xem tiếp...]`,

    `# Kịch bản Landing Page - Ứng dụng di động

# BLUEBOLT GO
## Ứng dụng đặt xe công nghệ Việt

![Logo BlueBolt Go](url_hinh_anh)

### NHANH CHÓNG - AN TOÀN - GIÁ RẺ

## 📱 TẢI NGAY - MIỄN PHÍ 100% 📱

---

## VÌ SAO CHỌN BLUEBOLT GO?

### 🚗 CƯỚC PHÍ MINH BẠCH
Không phụ thu, không giá cao giờ cao điểm
Bạn thấy giá nào, bạn trả giá đó!

### ⏱️ ĐÓN NGAY TRONG 3 PHÚT
Đội ngũ tài xế đông đảo, sẵn sàng phục vụ 24/7
Thời gian chờ trung bình chỉ 2,5 phút

### 🛡️ AN TOÀN TỐI ĐA
100% tài xế được xác minh danh tính và kiểm tra lý lịch
Theo dõi hành trình trực tiếp và chia sẻ với người thân

### 💰 TÍCH ĐIỂM ĐỔI THƯỞNG
Mỗi chuyến đi tích lũy điểm thưởng
Đổi voucher ăn uống, mua sắm từ các đối tác hàng đầu

---

## KHÁCH HÀNG NÓI GÌ VỀ CHÚNG TÔI

> "Ứng dụng gọi xe tốt nhất mình từng dùng. Giá rẻ hơn các hãng khác và tài xế rất thân thiện." - Chị Hương, TP.HCM

> "Đặt xe nhanh, thanh toán dễ dàng, nhiều ưu đãi. Đã cài cho cả gia đình dùng." - Anh Tuấn, Hà Nội

---

## TÍNH NĂNG NỔI BẬT

- Đặt xe trước lên đến 7 ngày
- Nhiều lựa chọn phương tiện: xe máy, xe 4 chỗ, xe 7 chỗ, xe sang
- Thanh toán linh hoạt: tiền mặt, thẻ, ví điện tử
- Hỗ trợ tiếng Việt và tiếng Anh
- Chế độ đi chung tiết kiệm chi phí

---

## TẢI ỨNG DỤNG NGAY HÔM NAY

[BUTTON: TẢI CHO iOS]   [BUTTON: TẢI CHO ANDROID]

*Nhập mã WELCOME để được giảm 50% cho 3 chuyến đi đầu tiên*

---

## LIÊN HỆ HỖ TRỢ

☎️ Hotline: 1900-XXXX
📧 Email: support@blueboltgo.vn
⏰ Hỗ trợ 24/7`,
  ];

  const randomIndex = Math.floor(Math.random() * responses.length);
  return responses[randomIndex];
}