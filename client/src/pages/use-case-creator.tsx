import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { ClipboardList, Users, FileCheck, GitBranch, UserRound, FileStack, MessageSquare, FileUp } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại tài liệu cần tạo
const DOCUMENT_TYPES = [
  {
    id: "use-cases",
    name: "Use Cases",
    description: "Tạo tài liệu use cases"
  },
  {
    id: "user-stories",
    name: "User Stories",
    description: "Tạo danh sách user stories"
  },
  {
    id: "acceptance-criteria",
    name: "Acceptance Criteria",
    description: "Tạo tiêu chí chấp nhận"
  },
  {
    id: "epic", 
    name: "Epic & Features",
    description: "Tạo epic và feature breakdown"
  }
];

// Form schema
const formSchema = z.object({
  documentType: z.string({
    required_error: "Vui lòng chọn loại tài liệu"
  }),
  projectName: z.string().min(1, { message: "Vui lòng nhập tên dự án" }),
  projectOverview: z.string().min(1, { message: "Vui lòng nhập tổng quan về dự án" }),
  stakeholders: z.string().min(1, { message: "Vui lòng nhập thông tin các bên liên quan" }),
  userRoles: z.string().min(1, { message: "Vui lòng mô tả vai trò người dùng" }),
  requirements: z.string().min(1, { message: "Vui lòng mô tả yêu cầu dự án" }),
  additionalInfo: z.string().optional(),
  formatPreference: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function UseCaseCreator() {
  const [activeTab, setActiveTab] = useState("use-cases");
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
              defaultValue="use-cases" 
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
        name="projectName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tên dự án</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập tên dự án" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="projectOverview"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tổng quan dự án</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả tổng quan về dự án, mục tiêu và phạm vi" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="stakeholders"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Các bên liên quan</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê các bên liên quan đến dự án (khách hàng, người dùng, nhà quản lý, v.v.)" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="userRoles"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Vai trò người dùng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả các vai trò người dùng trong hệ thống (admin, khách hàng, quản lý, v.v.)" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="requirements"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Yêu cầu dự án</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết các yêu cầu chức năng và phi chức năng của dự án" 
                {...field} 
                rows={4}
              />
            </FormControl>
            <FormDescription>
              Cung cấp yêu cầu càng chi tiết càng tốt để tạo tài liệu chính xác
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
            <FormLabel>Tài liệu đính kèm</FormLabel>
            <div className="flex items-center gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={async () => {
                  await universalFileUpload({
                    title: "Chọn tài liệu đính kèm",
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
              Tải lên tài liệu mô tả yêu cầu bổ sung nếu có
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
    
    return `Hãy tạo ${documentTypeName} cho dự án phần mềm dựa trên thông tin sau:
    
    Tên dự án: ${values.projectName}
    
    Tổng quan dự án:
    ${values.projectOverview}
    
    Các bên liên quan:
    ${values.stakeholders}
    
    Vai trò người dùng:
    ${values.userRoles}
    
    Yêu cầu dự án:
    ${values.requirements}
    
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${values.formatPreference ? `Định dạng ưa thích: ${values.formatPreference}` : ''}
    ${fileContent ? `Tài liệu đính kèm: ${fileContent}` : ''}
    
    ${getDocumentPromptByType(values.documentType)}
    
    Hãy trình bày tài liệu theo định dạng rõ ràng, có cấu trúc, và dễ đọc.
    Viết bằng tiếng Việt (có thể giữ các thuật ngữ kỹ thuật bằng tiếng Anh khi cần thiết).`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia phân tích yêu cầu và thiết kế phần mềm. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, đưa ra phân tích dựa trên kiến thức chuyên môn về phân tích yêu cầu, use cases, user stories, và các tài liệu Agile.
  Tổ chức câu trả lời thành các phần logic, rõ ràng và dễ đọc.
  Sử dụng các phương pháp luận chuẩn trong ngành như UML, BPMN, hoặc Agile khi thích hợp.
  Kết luận với các đề xuất thực tế dựa trên thông tin cung cấp.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại tài liệu
  const getDocumentTypeName = (id: string): string => {
    return DOCUMENT_TYPES.find(type => type.id === id)?.name || id;
  };

  // Hàm lấy phần prompt riêng cho từng loại tài liệu
  const getDocumentPromptByType = (type: string): string => {
    switch (type) {
      case 'use-cases':
        return `Hãy tạo tài liệu use cases đầy đủ, bao gồm:
        1. Tổng quan về các use cases trong dự án
        2. Chi tiết từng use case theo cấu trúc:
           - ID và tên use case
           - Actor chính và phụ
           - Điều kiện tiên quyết
           - Luồng cơ bản
           - Luồng thay thế
           - Luồng ngoại lệ
           - Điều kiện sau
           - Yêu cầu phi chức năng liên quan (nếu có)
        3. Mối quan hệ giữa các use cases (nếu có)
        4. Biểu đồ use case tổng quan (mô tả bằng text)`;
      case 'user-stories':
        return `Hãy tạo danh sách user stories theo phương pháp Agile, bao gồm:
        1. Danh sách user stories theo mẫu: "Là một [vai trò], tôi muốn [hành động], để [lợi ích]"
        2. Sắp xếp user stories theo epic hoặc nhóm chức năng
        3. Độ ưu tiên (High/Medium/Low) cho mỗi user story
        4. Độ phức tạp ước tính (story points theo thang Fibonacci)
        5. Tiêu chí chấp nhận cho mỗi user story`;
      case 'acceptance-criteria':
        return `Hãy tạo tiêu chí chấp nhận chi tiết, bao gồm:
        1. Tiêu chí chấp nhận cho từng chức năng chính của dự án
        2. Các tiêu chí được viết theo định dạng Gherkin:
           - Given (Với điều kiện...)
           - When (Khi...)
           - Then (Thì...)
        3. Các test cases cơ bản để kiểm tra từng tiêu chí
        4. Các ràng buộc và điều kiện đặc biệt cần đảm bảo`;
      case 'epic':
        return `Hãy tạo tài liệu Epic và Feature Breakdown, bao gồm:
        1. Danh sách các epic chính của dự án
        2. Mô tả chi tiết cho mỗi epic
        3. Phân tích các epic thành các features nhỏ hơn
        4. Ước tính thời gian và độ phức tạp cho mỗi feature
        5. Mối quan hệ và phụ thuộc giữa các features
        6. Lộ trình phát triển dự kiến (roadmap)`;
      default:
        return '';
    }
  };

  return (
    <AgentTemplate
      title="Tạo Use Case & User Story"
      description="Tự động tạo tài liệu use cases, user stories và các tài liệu yêu cầu Agile khác"
      icon={<ClipboardList className="h-6 w-6" />}
      headerIcons={[
        <GitBranch className="h-5 w-5" />, 
        <UserRound className="h-5 w-5" />, 
        <FileCheck className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        documentType: "use-cases",
        projectName: "",
        projectOverview: "",
        stakeholders: "",
        userRoles: "",
        requirements: "",
        additionalInfo: "",
        formatPreference: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}