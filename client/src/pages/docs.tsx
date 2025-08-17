import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, FileText, FilePlus, FileQuestion } from "lucide-react";
import { THEME } from "@/lib/constants";

export default function Documentation() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight" style={{ color: THEME.primary }}>Tài liệu</h1>
        <p className="text-gray-500">Hướng dẫn sử dụng và tài liệu tham khảo cho BlueBolt AI.</p>
      </div>

      <Tabs defaultValue="guide">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="guide">
            <BookOpen className="h-4 w-4 mr-2" />
            Hướng dẫn sử dụng
          </TabsTrigger>
          <TabsTrigger value="reference">
            <FileText className="h-4 w-4 mr-2" />
            Tài liệu tham khảo
          </TabsTrigger>
          <TabsTrigger value="tutorials">
            <FilePlus className="h-4 w-4 mr-2" />
            Hướng dẫn từng bước
          </TabsTrigger>
          <TabsTrigger value="faq">
            <FileQuestion className="h-4 w-4 mr-2" />
            Câu hỏi thường gặp
          </TabsTrigger>
        </TabsList>

        {/* Hướng dẫn sử dụng */}
        <TabsContent value="guide" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle style={{ color: THEME.secondary }}>Bắt đầu với BlueBolt AI</CardTitle>
              <CardDescription>
                Hướng dẫn cơ bản để bắt đầu sử dụng BlueBolt AI
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">1. Tổng quan hệ thống</h3>
                <p className="text-gray-600 text-sm">
                  BlueBolt AI là một ứng dụng desktop cung cấp các trợ lý AI chuyên biệt cho từng phòng ban. 
                  Ứng dụng giúp tự động hóa các tác vụ, đơn giản hóa quy trình làm việc và tăng năng suất.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">2. Cài đặt API key</h3>
                <p className="text-gray-600 text-sm">
                  Để có trải nghiệm đầy đủ với BlueBolt AI, bạn cần cung cấp OpenAI API key. 
                  Vào phần Cài đặt và nhập API key vào trường tương ứng. API key sẽ được lưu trữ an toàn trên máy của bạn.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">3. Sử dụng AI Agents</h3>
                <p className="text-gray-600 text-sm">
                  - Vào trang "AI Agents" để xem danh sách các agent sẵn có
                  <br />
                  - Chọn "Không gian làm việc" để lọc theo phòng ban cụ thể
                  <br />
                  - Nhấp vào một agent để bắt đầu trò chuyện
                  <br />
                  - Bạn cũng có thể tạo agent mới với nút "Tạo Agent mới"
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">4. Quản lý tri thức</h3>
                <p className="text-gray-600 text-sm">
                  Ứng dụng cho phép bạn tải lên tài liệu, văn bản để AI có thể tham khảo khi trả lời câu hỏi.
                  Vào trang "Kho tri thức" để quản lý các nguồn tài liệu.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tài liệu tham khảo */}
        <TabsContent value="reference" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle style={{ color: THEME.secondary }}>Tài liệu tham khảo</CardTitle>
              <CardDescription>
                Thông tin chi tiết về tính năng và API
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">API Reference</h3>
                <p className="text-gray-600 text-sm">
                  BlueBolt AI sử dụng OpenAI API để cung cấp khả năng AI. 
                  Mô hình mặc định là gpt-4o, phiên bản mới nhất có hiệu suất tốt nhất.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Cấu hình giọng điệu</h3>
                <p className="text-gray-600 text-sm">
                  Mỗi AI agent có thể được cấu hình với giọng điệu riêng, bao gồm:
                  <br />
                  - Chuyên nghiệp: Phong cách trang trọng và chuyên nghiệp
                  <br />
                  - Thân thiện: Phong cách gần gũi, dễ hiểu
                  <br />
                  - Hài hước: Phong cách vui vẻ, hóm hỉnh
                  <br />
                  - Ngắn gọn: Phong cách súc tích, đi thẳng vào vấn đề
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hướng dẫn từng bước */}
        <TabsContent value="tutorials" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle style={{ color: THEME.secondary }}>Hướng dẫn từng bước</CardTitle>
              <CardDescription>
                Tutorial chi tiết cho các tác vụ phổ biến
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Tạo AI Agent mới</h3>
                <ol className="list-decimal list-inside space-y-2 text-gray-600 text-sm">
                  <li>Đi đến trang "AI Agents" và nhấp vào nút "Tạo Agent mới"</li>
                  <li>Nhập tên, mô tả và chọn phòng ban cho agent</li>
                  <li>Cấu hình giọng điệu và mức độ chi tiết</li>
                  <li>Chọn nguồn tri thức để agent có thể tham khảo</li>
                  <li>Nhấp "Tạo" để hoàn tất</li>
                </ol>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Thêm nguồn tri thức mới</h3>
                <ol className="list-decimal list-inside space-y-2 text-gray-600 text-sm">
                  <li>Đi đến trang "Kho tri thức"</li>
                  <li>Nhấp vào "Thêm tri thức mới"</li>
                  <li>Chọn loại nguồn: File, URL hoặc Text</li>
                  <li>Tải lên file hoặc nhập URL/text</li>
                  <li>Đặt tên cho nguồn tri thức</li>
                  <li>Nhấp "Thêm vào kho tri thức" để hoàn tất</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Câu hỏi thường gặp */}
        <TabsContent value="faq" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle style={{ color: THEME.secondary }}>Câu hỏi thường gặp</CardTitle>
              <CardDescription>
                Giải đáp các thắc mắc phổ biến
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Làm thế nào để lấy OpenAI API key?</h3>
                <p className="text-gray-600 text-sm">
                  Bạn cần tạo tài khoản tại OpenAI.com, sau đó truy cập trang API để tạo một API key mới.
                  Chi tiết tại: https://platform.openai.com/account/api-keys
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">BlueBolt AI có hoạt động khi không có internet không?</h3>
                <p className="text-gray-600 text-sm">
                  Ứng dụng vẫn có thể khởi động và hiển thị giao diện khi không có internet, 
                  nhưng để sử dụng chức năng AI đầy đủ, bạn cần kết nối internet để liên lạc với API của OpenAI.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Dữ liệu của tôi có được gửi đi đâu không?</h3>
                <p className="text-gray-600 text-sm">
                  Khi bạn sử dụng AI, nội dung chat sẽ được gửi đến máy chủ OpenAI để xử lý. 
                  Tuy nhiên, ứng dụng lưu trữ mọi cấu hình, lịch sử chat và tài liệu cục bộ trên máy tính của bạn,
                  không gửi đến bất kỳ máy chủ nào khác.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}