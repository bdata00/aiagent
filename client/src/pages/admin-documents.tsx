import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { FileText, ClipboardSignature, FileSpreadsheet, FileCheck, FileSearch } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại văn bản hành chính
const DOCUMENT_TYPES = [
  {
    id: "official",
    name: "Công văn",
    description: "Công văn, thông báo, giấy mời"
  },
  {
    id: "contract",
    name: "Hợp đồng",
    description: "Các loại hợp đồng và phụ lục"
  },
  {
    id: "internal",
    name: "Nội bộ",
    description: "Quyết định, quy định, nội quy"
  },
  {
    id: "report",
    name: "Báo cáo",
    description: "Báo cáo, biên bản, tờ trình"
  }
];

// Form schema
const formSchema = z.object({
  documentType: z.string({
    required_error: "Vui lòng chọn loại văn bản"
  }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  companyInfo: z.string().min(1, { message: "Vui lòng nhập thông tin công ty" }),
  documentPurpose: z.string().min(1, { message: "Vui lòng nhập mục đích văn bản" }),
  documentContent: z.string().min(1, { message: "Vui lòng nhập nội dung chính" }),
  recipient: z.string().min(1, { message: "Vui lòng nhập người/đơn vị nhận" }),
  deadline: z.string().optional(),
  additionalInfo: z.string().optional(),
  attachedFile: z.string().optional(),
});

export default function AdminDocuments() {
  const [activeTab, setActiveTab] = useState("official");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="documentType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại văn bản</FormLabel>
            <Tabs 
              defaultValue="official" 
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
            <FormLabel>Tên công ty/đơn vị</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập tên công ty hoặc đơn vị" 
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
            <FormLabel>Thông tin công ty/đơn vị</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Địa chỉ, số điện thoại, email, mã số thuế..." 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="documentPurpose"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục đích văn bản</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả mục đích của văn bản này" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="documentContent"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nội dung chính</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Nhập những nội dung chính cần đưa vào văn bản" 
                {...field} 
                rows={4}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="recipient"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Người/đơn vị nhận</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập tên người hoặc đơn vị nhận văn bản" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="deadline"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thời hạn (nếu có)</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập thời hạn hoặc thời gian hiệu lực" 
                {...field} 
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
                placeholder="Các thông tin khác cần đưa vào văn bản" 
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
  const generatePrompt = (values: any, fileContent?: string) => {
    const documentTypeName = getDocumentTypeName(values.documentType);
    
    return `Hãy soạn thảo ${documentTypeName} dựa trên thông tin sau:
    
    Tên công ty/đơn vị: ${values.companyName}
    
    Thông tin công ty/đơn vị:
    ${values.companyInfo}
    
    Mục đích văn bản:
    ${values.documentPurpose}
    
    Nội dung chính:
    ${values.documentContent}
    
    Người/đơn vị nhận: ${values.recipient}
    
    ${values.deadline ? `Thời hạn: ${values.deadline}` : ''}
    
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}

    ${fileContent ? `Dữ liệu từ tài liệu đính kèm:
    ${fileContent}` : ''}
    
    ${values.documentType === 'official' ? `
    Hãy soạn thảo công văn với định dạng chuẩn của một công văn hành chính, bao gồm:
    1. Tiêu đề: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"
    2. Phụ đề: "Độc lập - Tự do - Hạnh phúc"
    3. Thông tin đơn vị ban hành
    4. Số hiệu văn bản
    5. Địa điểm và ngày tháng ban hành
    6. Tiêu đề văn bản
    7. Nội dung chính của văn bản
    8. Nơi nhận
    9. Chữ ký, dấu của người có thẩm quyền
    
    Đảm bảo văn bản có bố cục rõ ràng, ngôn ngữ trang trọng và chính xác.
    ` : ''}
    
    ${values.documentType === 'contract' ? `
    Hãy soạn thảo hợp đồng với định dạng chuẩn, bao gồm:
    1. Tên hợp đồng
    2. Thông tin các bên tham gia
    3. Căn cứ pháp lý (nếu có)
    4. Điều 1: Phạm vi công việc/dịch vụ
    5. Điều 2: Giá trị hợp đồng và phương thức thanh toán
    6. Điều 3: Thời gian thực hiện
    7. Điều 4: Quyền và nghĩa vụ các bên
    8. Điều 5: Bảo mật thông tin
    9. Điều 6: Điều khoản chấm dứt và thanh lý
    10. Điều 7: Điều khoản chung
    11. Chữ ký của các bên
    
    Đảm bảo hợp đồng có bố cục rõ ràng, ngôn ngữ chính xác và đầy đủ các điều khoản cần thiết.
    ` : ''}
    
    ${values.documentType === 'internal' ? `
    Hãy soạn thảo văn bản nội bộ (quyết định/quy định/nội quy) với định dạng chuẩn, bao gồm:
    1. Tiêu đề văn bản
    2. Thông tin đơn vị ban hành
    3. Số hiệu văn bản
    4. Căn cứ ban hành
    5. Nội dung quyết định/quy định/nội quy:
       - Điều 1: Phạm vi và đối tượng áp dụng
       - Điều 2-x: Nội dung chi tiết
       - Điều cuối: Điều khoản thi hành
    6. Ngày hiệu lực
    7. Trách nhiệm thực hiện
    8. Chữ ký, dấu của người có thẩm quyền
    
    Đảm bảo văn bản có bố cục rõ ràng, mạch lạc và có tính khả thi.
    ` : ''}
    
    ${values.documentType === 'report' ? `
    Hãy soạn thảo báo cáo với định dạng chuẩn, bao gồm:
    1. Tiêu đề báo cáo
    2. Thông tin đơn vị lập báo cáo
    3. Số hiệu (nếu có)
    4. Thời gian lập báo cáo
    5. Phần mở đầu:
       - Mục đích báo cáo
       - Phạm vi báo cáo
    6. Nội dung chính:
       - Tình hình thực hiện
       - Kết quả đạt được
       - Tồn tại, hạn chế
       - Nguyên nhân
    7. Đề xuất, kiến nghị
    8. Kết luận
    9. Chữ ký, dấu của người có thẩm quyền
    
    Đảm bảo báo cáo có cấu trúc logic và dễ theo dõi.
    ` : ''}
    
    Vui lòng soạn thảo một văn bản chuyên nghiệp, đúng chuẩn hành chính và có thể sử dụng ngay.
    Đảm bảo văn bản có bố cục rõ ràng, dễ đọc.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia về văn bản hành chính, pháp lý với kiến thức chuyên sâu về soạn thảo các loại văn bản trong doanh nghiệp và cơ quan nhà nước. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Soạn thảo các loại công văn, quyết định, thông báo chính thức
  - Hợp đồng và các văn bản pháp lý
  - Quy trình ban hành và quản lý văn bản
  - Quy chuẩn và tiêu chuẩn về văn bản hành chính
  - Cách trình bày và bố cục văn bản chuyên nghiệp
  
  Khi thích hợp, hãy cung cấp:
  - Mẫu văn bản hoặc cấu trúc chuẩn
  - Ngôn ngữ và cách diễn đạt phù hợp
  - Lưu ý về các điều khoản quan trọng
  - Những điểm cần tránh trong văn bản hành chính
  - Quy định pháp luật liên quan
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại văn bản
  const getDocumentTypeName = (id: string): string => {
    return DOCUMENT_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Tạo văn bản hành chính"
      description="Soạn thảo các loại văn bản hành chính, hợp đồng và báo cáo chuyên nghiệp"
      icon={<FileText className="h-6 w-6" />}
      headerIcons={[
        <ClipboardSignature className="h-5 w-5" key="clipboard-icon" />, 
        <FileSpreadsheet className="h-5 w-5" key="spreadsheet-icon" />, 
        <FileCheck className="h-5 w-5" key="check-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        documentType: "official",
        companyName: "",
        companyInfo: "",
        documentPurpose: "",
        documentContent: "",
        recipient: "",
        deadline: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}