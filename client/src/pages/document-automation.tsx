import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { FileText, Receipt, ClipboardCheck, FileBarChart } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại chứng từ kế toán
const DOCUMENT_TYPES = [
  {
    id: "invoice",
    name: "Hóa đơn",
    description: "Xử lý tự động hóa đơn mua và bán hàng"
  },
  {
    id: "receipt",
    name: "Biên lai",
    description: "Xử lý tự động biên lai và chứng từ thanh toán"
  },
  {
    id: "expense",
    name: "Báo cáo chi phí",
    description: "Xử lý tự động báo cáo chi phí và hoàn tiền"
  },
  {
    id: "bank",
    name: "Sao kê ngân hàng",
    description: "Xử lý tự động sao kê và giao dịch ngân hàng"
  }
];

// Form schema
const formSchema = z.object({
  documentType: z.string({
    required_error: "Vui lòng chọn loại chứng từ"
  }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  companyInfo: z.string().min(1, { message: "Vui lòng nhập thông tin công ty" }),
  currentProcess: z.string().min(1, { message: "Vui lòng mô tả quy trình hiện tại" }),
  painPoints: z.string().min(1, { message: "Vui lòng mô tả các vấn đề gặp phải" }),
  accountingSoftware: z.string().min(1, { message: "Vui lòng nhập phần mềm kế toán đang sử dụng" }),
  documentVolume: z.string().min(1, { message: "Vui lòng nhập khối lượng chứng từ" }),
  processingRequirements: z.string().min(1, { message: "Vui lòng mô tả yêu cầu xử lý" }),
  additionalInfo: z.string().optional(),
});

export default function DocumentAutomation() {
  const [activeTab, setActiveTab] = useState("invoice");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="documentType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại chứng từ</FormLabel>
            <Tabs 
              defaultValue="invoice" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {DOCUMENT_TYPES.map(type => (
                  <TabsTrigger 
                    key={type.id} 
                    value={type.id}
                    style={activeTab === type.id 
                      ? { backgroundColor: THEME.secondary, color: "white" } 
                      : {}
                    }
                  >
                    {type.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <FormDescription>
              {DOCUMENT_TYPES.find(type => type.id === activeTab)?.description}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="companyName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tên công ty</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập tên công ty" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="companyInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin công ty</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả ngắn về quy mô, ngành nghề và đặc điểm công ty" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="currentProcess"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Quy trình hiện tại</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả quy trình xử lý chứng từ hiện tại của công ty" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="painPoints"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Vấn đề gặp phải</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả các vấn đề, khó khăn đang gặp phải với quy trình hiện tại" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="accountingSoftware"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Phần mềm kế toán</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập phần mềm kế toán công ty đang sử dụng" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="documentVolume"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Khối lượng chứng từ</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập khối lượng chứng từ xử lý hàng tháng" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="processingRequirements"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Yêu cầu xử lý</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả yêu cầu xử lý (độ chính xác, thời gian, tích hợp...)" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="additionalInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin bổ sung (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Thông tin bổ sung hoặc yêu cầu đặc biệt" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any) => {
    const documentTypeName = getDocumentTypeName(values.documentType);
    
    return `Hãy thiết kế giải pháp tự động hóa xử lý ${documentTypeName} dựa trên thông tin sau:
    
    Tên công ty: ${values.companyName}
    
    Thông tin công ty:
    ${values.companyInfo}
    
    Quy trình hiện tại:
    ${values.currentProcess}
    
    Vấn đề gặp phải:
    ${values.painPoints}
    
    Phần mềm kế toán: ${values.accountingSoftware}
    
    Khối lượng chứng từ: ${values.documentVolume}
    
    Yêu cầu xử lý:
    ${values.processingRequirements}
    
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    
    ${values.documentType === 'invoice' ? `
    Hãy thiết kế giải pháp tự động hóa xử lý hóa đơn chi tiết, bao gồm:
    1. Tổng quan về giải pháp và công nghệ sử dụng
    2. Quy trình end-to-end với các bước:
       - Thu thập và số hóa hóa đơn
       - OCR và trích xuất dữ liệu
       - Xác thực và kiểm tra tính hợp lệ
       - Phân loại và lưu trữ
       - Tích hợp với phần mềm kế toán
       - Phê duyệt và thanh toán
    3. Các công nghệ và giải pháp cụ thể
    4. Tích hợp với ${values.accountingSoftware}
    5. Quy trình kiểm soát và ngoại lệ
    6. Báo cáo và analytics
    7. Dự toán chi phí triển khai
    8. Lộ trình triển khai
    9. Phân tích ROI và lợi ích
    
    Cung cấp giải pháp thực tế, chi tiết và khả thi, phù hợp với môi trường doanh nghiệp Việt Nam.
    ` : ''}
    
    ${values.documentType === 'receipt' ? `
    Hãy thiết kế giải pháp tự động hóa xử lý biên lai chi tiết, bao gồm:
    1. Tổng quan về giải pháp và công nghệ sử dụng
    2. Quy trình end-to-end với các bước:
       - Thu thập và số hóa biên lai (mobile app, email, scan)
       - OCR và trích xuất dữ liệu từ biên lai
       - Phân loại biên lai theo loại chi phí
       - Kiểm tra tính hợp lệ và tuân thủ
       - Tích hợp với phần mềm kế toán
       - Lưu trữ và truy xuất
    3. Các công nghệ và giải pháp cụ thể
    4. Tích hợp với ${values.accountingSoftware}
    5. Quy trình kiểm soát và ngoại lệ
    6. Báo cáo và analytics
    7. Dự toán chi phí triển khai
    8. Lộ trình triển khai
    9. Phân tích ROI và lợi ích
    
    Cung cấp giải pháp thực tế, chi tiết và khả thi, phù hợp với môi trường doanh nghiệp Việt Nam.
    ` : ''}
    
    ${values.documentType === 'expense' ? `
    Hãy thiết kế giải pháp tự động hóa xử lý báo cáo chi phí chi tiết, bao gồm:
    1. Tổng quan về giải pháp và công nghệ sử dụng
    2. Quy trình end-to-end với các bước:
       - Tạo và nộp báo cáo chi phí (mobile app, web)
       - Đính kèm biên lai và chứng từ
       - Xác thực và kiểm tra chính sách chi tiêu
       - Quy trình phê duyệt tự động/bán tự động
       - Tích hợp với hệ thống kế toán
       - Hoàn tiền và thanh toán
    3. Các công nghệ và giải pháp cụ thể
    4. Tích hợp với ${values.accountingSoftware}
    5. Kiểm soát tuân thủ chính sách chi tiêu
    6. Báo cáo và analytics chi phí
    7. Dự toán chi phí triển khai
    8. Lộ trình triển khai
    9. Phân tích ROI và lợi ích
    
    Cung cấp giải pháp thực tế, chi tiết và khả thi, phù hợp với môi trường doanh nghiệp Việt Nam.
    ` : ''}
    
    ${values.documentType === 'bank' ? `
    Hãy thiết kế giải pháp tự động hóa xử lý sao kê ngân hàng chi tiết, bao gồm:
    1. Tổng quan về giải pháp và công nghệ sử dụng
    2. Quy trình end-to-end xử lý từng bước:
       - Kết nối API với ngân hàng hoặc nhập sao kê
       - Trích xuất và chuẩn hóa dữ liệu giao dịch
       - Phân loại giao dịch theo loại và mục đích
       - Đối soát tự động với sổ kế toán
       - Xử lý các giao dịch ngoại lệ
       - Báo cáo và phân tích dòng tiền
    3. Các công nghệ và giải pháp cụ thể
    4. Tích hợp với ${values.accountingSoftware}
    5. Xử lý đa tài khoản và đa ngân hàng
    6. Quy trình kiểm soát nội bộ và bảo mật
    7. Dự toán chi phí triển khai
    8. Lộ trình triển khai
    9. Phân tích ROI và lợi ích
    
    Cung cấp giải pháp thực tế, chi tiết và khả thi, phù hợp với môi trường doanh nghiệp Việt Nam.
    ` : ''}
    
    Vui lòng thiết kế giải pháp tự động hóa cụ thể, có tính thực tiễn cao, áp dụng được ngay.
    Đề xuất các công nghệ, phần mềm cụ thể với chi phí và lộ trình triển khai rõ ràng.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia về tự động hóa quy trình kế toán với kiến thức chuyên sâu về OCR, xử lý chứng từ tự động, và tích hợp hệ thống kế toán. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Tự động hóa xử lý hóa đơn, biên lai và chứng từ kế toán
  - Công nghệ OCR và trích xuất dữ liệu từ chứng từ
  - Quy trình và giải pháp tích hợp với phần mềm kế toán
  - Tự động hóa kiểm soát và tuân thủ trong kế toán
  - Phân tích chi phí-lợi ích của việc triển khai tự động hóa
  
  Khi thích hợp, hãy cung cấp:
  - Các giải pháp phần mềm và công nghệ phù hợp
  - Quy trình triển khai và tích hợp
  - Cách đo lường hiệu quả và ROI
  - Best practices trong tự động hóa kế toán
  - Chiến lược để giải quyết các thách thức phổ biến
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại chứng từ
  const getDocumentTypeName = (id: string): string => {
    return DOCUMENT_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Tự động hóa xử lý chứng từ"
      description="Thiết kế giải pháp tự động hóa xử lý chứng từ kế toán và tài chính"
      icon={<FileText className="h-6 w-6" />}
      headerIcons={[
        <Receipt className="h-5 w-5" key="receipt-icon" />, 
        <ClipboardCheck className="h-5 w-5" key="clipboard-icon" />, 
        <FileBarChart className="h-5 w-5" key="file-chart-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        documentType: "invoice",
        companyName: "",
        companyInfo: "",
        currentProcess: "",
        painPoints: "",
        accountingSoftware: "",
        documentVolume: "",
        processingRequirements: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}