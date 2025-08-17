import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { FileText, Briefcase, FileSearch, BookOpen, ClipboardCheck, FileBox, MessageSquare, FileUp } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại tài liệu nghiệp vụ
const DOCUMENT_TYPES = [
  {
    id: "process",
    name: "Quy trình",
    description: "Tạo tài liệu quy trình nghiệp vụ"
  },
  {
    id: "guide",
    name: "Hướng dẫn",
    description: "Tạo tài liệu hướng dẫn sử dụng"
  },
  {
    id: "policy",
    name: "Chính sách",
    description: "Tạo tài liệu chính sách"
  },
  {
    id: "report",
    name: "Mẫu báo cáo",
    description: "Tạo mẫu báo cáo nghiệp vụ"
  }
];

// Form schema
const formSchema = z.object({
  documentType: z.string({
    required_error: "Vui lòng chọn loại tài liệu"
  }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  department: z.string().min(1, { message: "Vui lòng nhập phòng ban liên quan" }),
  docPurpose: z.string().min(1, { message: "Vui lòng nhập mục đích của tài liệu" }),
  targetAudience: z.string().min(1, { message: "Vui lòng nhập đối tượng đọc tài liệu" }),
  businessContext: z.string().min(1, { message: "Vui lòng nhập bối cảnh nghiệp vụ" }),
  keyPoints: z.string().min(1, { message: "Vui lòng nhập các điểm chính cần đề cập" }),
  additionalInfo: z.string().optional(),
  formatPreference: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function BusinessDocs() {
  const [activeTab, setActiveTab] = useState("process");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <FormField
        name="documentType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại tài liệu</FormLabel>
            <Tabs 
              defaultValue="process" 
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
        name="department"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Phòng ban liên quan</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập phòng ban liên quan đến tài liệu" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="docPurpose"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục đích của tài liệu</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả mục đích chính của tài liệu và lý do cần tạo" 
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
            <FormLabel>Đối tượng đọc tài liệu</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập đối tượng chính sẽ sử dụng tài liệu này" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="businessContext"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Bối cảnh nghiệp vụ</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả bối cảnh nghiệp vụ liên quan đến tài liệu này" 
                {...field} 
                rows={3}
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
            <FormLabel>Các điểm chính cần đề cập</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê các điểm chính, yêu cầu, hoặc nội dung quan trọng cần đưa vào tài liệu" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormDescription>
              Liệt kê càng chi tiết càng tốt để tài liệu được tạo ra chính xác hơn
            </FormDescription>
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
                placeholder="Bất kỳ thông tin bổ sung nào khác có thể hữu ích" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="formatPreference"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Định dạng ưa thích</FormLabel>
            <FormControl>
              <Input 
                placeholder="Yêu cầu về định dạng tài liệu (nếu có)" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="attachedFile"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tài liệu tham khảo</FormLabel>
            <div className="flex items-center gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={async () => {
                  await universalFileUpload({
                    title: "Chọn tài liệu tham khảo",
                    accept: "text/*,.csv,.xlsx,.pdf,.docx,.txt",
                    onSuccess: (content, name) => {
                      setUploadedFormFile(content);
                      setFormFileName(name);
                      field.onChange(content);
                    },
                    onError: (error) => {
                      console.error("Error uploading file:", error);
                    }
                  });
                }}
              >
                <FileUp className="h-4 w-4 mr-1" />
                Tải tệp tin lên
              </Button>
              {formFileName && (
                <p className="text-sm text-gray-500">{formFileName}</p>
              )}
            </div>
            <FormDescription>
              Tải lên tài liệu tham khảo hoặc mẫu tài liệu cần chỉnh sửa
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const documentTypeName = getDocumentTypeName(values.documentType);
    
    return `Hãy tạo tài liệu ${documentTypeName.toLowerCase()} dựa trên thông tin sau:
    
    Tên công ty: ${values.companyName}
    Phòng ban liên quan: ${values.department}
    
    Mục đích của tài liệu:
    ${values.docPurpose}
    
    Đối tượng đọc tài liệu:
    ${values.targetAudience}
    
    Bối cảnh nghiệp vụ:
    ${values.businessContext}
    
    Các điểm chính cần đề cập:
    ${values.keyPoints}
    
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${values.formatPreference ? `Định dạng ưa thích: ${values.formatPreference}` : ''}
    ${fileContent ? `Tài liệu tham khảo: ${fileContent}` : ''}
    
    ${getDocumentPromptByType(values.documentType)}
    
    Hãy tạo nội dung đầy đủ, chi tiết và thực tế. Format theo định dạng rõ ràng với các phần và tiêu đề có đánh số.
    Viết bằng tiếng Việt, ngôn ngữ chuyên nghiệp phù hợp với tài liệu công ty.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia về tài liệu nghiệp vụ doanh nghiệp. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, đưa ra phân tích dựa trên kiến thức chuyên môn về quy trình nghiệp vụ, hướng dẫn sử dụng, chính sách doanh nghiệp và báo cáo.
  Tổ chức câu trả lời thành các phần logic, rõ ràng và dễ đọc.
  Nếu cần thiết, đề xuất cấu trúc tài liệu với các mục chính, tiêu đề, và số thứ tự.
  Sử dụng ngôn ngữ chuyên nghiệp, rõ ràng, phù hợp với môi trường doanh nghiệp.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại tài liệu
  const getDocumentTypeName = (id: string): string => {
    return DOCUMENT_TYPES.find(type => type.id === id)?.name || id;
  };

  // Hàm lấy phần prompt riêng cho từng loại tài liệu
  const getDocumentPromptByType = (type: string): string => {
    switch (type) {
      case 'process':
        return `Hãy tạo tài liệu quy trình nghiệp vụ chi tiết, bao gồm:
        1. Giới thiệu và phạm vi áp dụng
        2. Định nghĩa và thuật ngữ
        3. Vai trò và trách nhiệm
        4. Các bước trong quy trình với sơ đồ (mô tả bằng text) và mô tả chi tiết
        5. Các biểu mẫu và tài liệu liên quan
        6. Quản lý ngoại lệ
        7. Chỉ số hiệu suất (KPI) và cách đo lường
        8. Lưu ý và biện pháp thực hành tốt nhất`;
      case 'guide':
        return `Hãy tạo tài liệu hướng dẫn sử dụng, bao gồm:
        1. Giới thiệu tổng quan
        2. Đối tượng sử dụng và phạm vi áp dụng
        3. Hướng dẫn chi tiết từng phần, có đánh số và tiêu đề rõ ràng
        4. Thông tin hỗ trợ và giải quyết vấn đề
        5. Danh mục thuật ngữ
        6. Các câu hỏi thường gặp (FAQ)
        7. Thông tin liên hệ hỗ trợ`;
      case 'policy':
        return `Hãy tạo tài liệu chính sách, bao gồm:
        1. Tên chính sách và mã số
        2. Ngày hiệu lực và phạm vi áp dụng
        3. Tuyên bố mục đích
        4. Định nghĩa và thuật ngữ
        5. Nội dung chính sách chi tiết
        6. Vai trò và trách nhiệm
        7. Quy trình thực hiện và đo lường
        8. Các trường hợp ngoại lệ
        9. Tham chiếu đến các chính sách liên quan
        10. Thông tin phê duyệt`;
      case 'report':
        return `Hãy tạo mẫu báo cáo nghiệp vụ, bao gồm:
        1. Tiêu đề báo cáo
        2. Thông tin tóm tắt
        3. Cấu trúc báo cáo với các phần chính, phụ
        4. Cách trình bày dữ liệu (bảng, biểu đồ)
        5. Mẫu phân tích kết quả
        6. Khung kết luận và đề xuất
        7. Các phụ lục cần thiết
        8. Hướng dẫn điền báo cáo`;
      default:
        return '';
    }
  };

  return (
    <AgentTemplate
      title="Hỗ trợ tạo tài liệu nghiệp vụ"
      description="Tự động tạo các tài liệu nghiệp vụ như quy trình, hướng dẫn, chính sách và mẫu báo cáo"
      icon={<FileText className="h-6 w-6" />}
      headerIcons={[
        <FileBox className="h-5 w-5" />, 
        <BookOpen className="h-5 w-5" />, 
        <ClipboardCheck className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        documentType: "process",
        companyName: "",
        department: "",
        docPurpose: "",
        targetAudience: "",
        businessContext: "",
        keyPoints: "",
        additionalInfo: "",
        formatPreference: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}