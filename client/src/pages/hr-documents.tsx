import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { FileText, BookOpen, Briefcase, ClipboardCheck } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại tài liệu HR
const HR_DOCUMENT_TYPES = [
  {
    id: "policy",
    name: "Chính sách công ty",
    description: "Tạo chính sách, quy định nội bộ"
  },
  {
    id: "job-description",
    name: "Mô tả công việc",
    description: "Tạo mô tả công việc chi tiết"
  },
  {
    id: "onboarding",
    name: "Tài liệu onboarding",
    description: "Tạo tài liệu hướng dẫn nhân viên mới"
  },
  {
    id: "evaluation",
    name: "Đánh giá nhân viên",
    description: "Tạo mẫu đánh giá hiệu suất"
  }
];

// Form schema
const formSchema = z.object({
  documentType: z.string({
    required_error: "Vui lòng chọn loại tài liệu"
  }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  companyInfo: z.string().min(1, { message: "Vui lòng nhập thông tin công ty" }),
  industryType: z.string().min(1, { message: "Vui lòng chọn ngành nghề" }),
  documentPurpose: z.string().min(1, { message: "Vui lòng nhập mục đích tài liệu" }),
  targetAudience: z.string().min(1, { message: "Vui lòng nhập đối tượng áp dụng" }),
  keyPoints: z.string().min(1, { message: "Vui lòng nhập các điểm chính" }),
  legalRequirements: z.string().optional(),
  additionalInfo: z.string().optional(),
});

export default function HRDocuments() {
  const [activeTab, setActiveTab] = useState("policy");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="documentType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại tài liệu</FormLabel>
            <Tabs 
              defaultValue="policy" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {HR_DOCUMENT_TYPES.map(type => (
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
              {HR_DOCUMENT_TYPES.find(type => type.id === activeTab)?.description}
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
                placeholder="Mô tả ngắn về công ty, lĩnh vực, quy mô, văn hóa..." 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="industryType"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Ngành nghề</FormLabel>
            <Select 
              onValueChange={field.onChange} 
              defaultValue={field.value}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn ngành nghề" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="technology">Công nghệ thông tin</SelectItem>
                <SelectItem value="finance">Tài chính - Ngân hàng</SelectItem>
                <SelectItem value="manufacturing">Sản xuất</SelectItem>
                <SelectItem value="education">Giáo dục</SelectItem>
                <SelectItem value="healthcare">Y tế - Dược phẩm</SelectItem>
                <SelectItem value="retail">Bán lẻ</SelectItem>
                <SelectItem value="services">Dịch vụ</SelectItem>
                <SelectItem value="construction">Xây dựng</SelectItem>
                <SelectItem value="other">Khác</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="documentPurpose"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục đích tài liệu</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả mục đích và vai trò của tài liệu" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="targetAudience"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Đối tượng áp dụng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả đối tượng áp dụng (tất cả nhân viên, bộ phận cụ thể...)" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="keyPoints"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Các điểm chính</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê các điểm chính cần bao gồm trong tài liệu" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="legalRequirements"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Yêu cầu pháp lý (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các yêu cầu pháp lý hoặc quy định liên quan" 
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
            <FormLabel>Thông tin bổ sung</FormLabel>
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
    
    return `Hãy tạo ${documentTypeName} cho công ty sau:
    
    Tên công ty: ${values.companyName}
    
    Thông tin công ty:
    ${values.companyInfo}
    
    Ngành nghề: ${getIndustryName(values.industryType)}
    
    Mục đích tài liệu:
    ${values.documentPurpose}
    
    Đối tượng áp dụng:
    ${values.targetAudience}
    
    Các điểm chính cần bao gồm:
    ${values.keyPoints}
    
    ${values.legalRequirements ? `Yêu cầu pháp lý: ${values.legalRequirements}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    
    ${values.documentType === 'policy' ? `
    Hãy tạo một chính sách công ty toàn diện, bao gồm:
    1. Giới thiệu và mục đích
    2. Phạm vi áp dụng
    3. Định nghĩa và thuật ngữ
    4. Các nội dung chính của chính sách
    5. Vai trò và trách nhiệm
    6. Quy trình thực hiện
    7. Các biện pháp đảm bảo tuân thủ
    8. Xử lý vi phạm
    9. Ngày hiệu lực và quá trình cập nhật
    10. Thông tin liên hệ và hỗ trợ
    
    Đảm bảo chính sách rõ ràng, ngắn gọn nhưng đầy đủ.
    ` : ''}
    
    ${values.documentType === 'job-description' ? `
    Hãy tạo một mô tả công việc chi tiết, bao gồm:
    1. Tổng quan về vị trí công việc
    2. Thông tin công ty
    3. Trách nhiệm và nhiệm vụ chính
    4. Yêu cầu kỹ năng và năng lực
    5. Trình độ học vấn và kinh nghiệm
    6. Các chỉ số đánh giá hiệu suất (KPIs)
    7. Quan hệ báo cáo và cộng tác
    8. Môi trường làm việc và điều kiện
    9. Cơ hội phát triển
    10. Quyền lợi và chế độ đãi ngộ
    
    Tạo một JD rõ ràng, hấp dẫn và chính xác.
    ` : ''}
    
    ${values.documentType === 'onboarding' ? `
    Hãy tạo một tài liệu onboarding cho nhân viên mới, bao gồm:
    1. Lời chào mừng
    2. Thông tin về công ty (sứ mệnh, tầm nhìn, giá trị)
    3. Chính sách và quy trình quan trọng
    4. Cấu trúc tổ chức và các bộ phận
    5. Các kỳ vọng trong 30/60/90 ngày đầu
    6. Người hỗ trợ và nguồn tài nguyên
    7. Quy trình làm việc và công cụ
    8. Các câu hỏi thường gặp
    9. Danh sách kiểm tra (checklist) onboarding
    10. Lịch trình và các mốc thời gian quan trọng
    
    Thiết kế tài liệu thân thiện, dễ tiếp cận và hữu ích.
    ` : ''}
    
    ${values.documentType === 'evaluation' ? `
    Hãy tạo một mẫu đánh giá hiệu suất nhân viên, bao gồm:
    1. Thông tin nhân viên và người đánh giá
    2. Kỳ đánh giá
    3. Thang điểm và tiêu chí đánh giá
    4. Mục tiêu đã đặt ra trong kỳ trước
    5. Đánh giá các KPI chính
    6. Đánh giá năng lực cốt lõi
    7. Đánh giá kỹ năng lãnh đạo (nếu áp dụng)
    8. Mục tiêu cho kỳ tiếp theo
    9. Kế hoạch phát triển
    10. Nhận xét của người đánh giá
    11. Nhận xét của nhân viên
    12. Kết luận và xếp loại tổng thể
    
    Hãy tạo mẫu đánh giá khách quan, công bằng và toàn diện.
    Tập trung vào cả KPI và sự phát triển cá nhân.
    ` : ''}
    
    Vui lòng viết bằng tiếng Việt, phong cách chuyên nghiệp, nội dung chi tiết và đầy đủ.
    Đảm bảo tài liệu phù hợp với ngành nghề và quy mô công ty.
    Format tài liệu rõ ràng, dễ đọc với đánh số mục và tiêu đề rõ ràng.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia HR với kiến thức chuyên sâu về các quy trình, chính sách và tài liệu nhân sự. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Luật lao động và tuân thủ pháp lý trong tài liệu HR
  - Các chính sách công ty và quy trình nhân sự
  - Mô tả công việc và thông báo tuyển dụng
  - Tài liệu onboarding và đào tạo nhân viên
  - Quy trình đánh giá hiệu suất và phát triển nhân viên
  - Quản lý nhân tài và kế hoạch phát triển
  
  Khi thích hợp, hãy cung cấp:
  - Mẫu tài liệu HR với định dạng rõ ràng
  - Các best practices trong tạo tài liệu HR
  - Các lưu ý về tuân thủ pháp lý
  - Đề xuất phù hợp với ngành nghề và quy mô công ty
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại tài liệu
  const getDocumentTypeName = (id: string): string => {
    return HR_DOCUMENT_TYPES.find(type => type.id === id)?.name || id;
  };

  // Hàm lấy tên đầy đủ của ngành nghề
  const getIndustryName = (id: string): string => {
    const industryMap: Record<string, string> = {
      "technology": "Công nghệ thông tin",
      "finance": "Tài chính - Ngân hàng",
      "manufacturing": "Sản xuất",
      "education": "Giáo dục",
      "healthcare": "Y tế - Dược phẩm",
      "retail": "Bán lẻ",
      "services": "Dịch vụ",
      "construction": "Xây dựng",
      "other": "Khác"
    };
    return industryMap[id] || id;
  };

  return (
    <AgentTemplate
      title="Tạo tài liệu HR"
      description="Tạo các tài liệu và chính sách HR chuyên nghiệp cho doanh nghiệp"
      icon={<FileText className="h-6 w-6" />}
      headerIcons={[
        <BookOpen className="h-5 w-5" key="book-icon" />, 
        <Briefcase className="h-5 w-5" key="briefcase-icon" />, 
        <ClipboardCheck className="h-5 w-5" key="clipboard-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        documentType: "policy",
        companyName: "",
        companyInfo: "",
        industryType: "",
        documentPurpose: "",
        targetAudience: "",
        keyPoints: "",
        legalRequirements: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}