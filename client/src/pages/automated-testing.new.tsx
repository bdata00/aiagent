import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { Code, Globe, FileCode, Braces, Play, Check, MessageSquare, FileUp } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại kiểm thử tự động
const AUTOMATION_TYPES = [
  {
    id: "web",
    name: "UI Testing",
    description: "Kiểm thử tự động giao diện người dùng web"
  },
  {
    id: "api",
    name: "API Testing",
    description: "Kiểm thử tự động API"
  },
  {
    id: "performance",
    name: "Performance Testing",
    description: "Kiểm thử hiệu năng"
  },
  {
    id: "ci-cd",
    name: "CI/CD Pipeline",
    description: "Thiết lập quy trình CI/CD"
  }
];

// Form schema
const formSchema = z.object({
  automationType: z.string({
    required_error: "Vui lòng chọn loại kiểm thử tự động"
  }),
  projectName: z.string().min(1, { message: "Vui lòng nhập tên dự án" }),
  projectDescription: z.string().min(1, { message: "Vui lòng nhập mô tả dự án" }),
  techStack: z.string().min(1, { message: "Vui lòng nhập công nghệ sử dụng" }),
  testingTool: z.string().min(1, { message: "Vui lòng nhập công cụ kiểm thử" }),
  testCases: z.string().min(1, { message: "Vui lòng nhập các trường hợp cần kiểm thử" }),
  environment: z.string().min(1, { message: "Vui lòng nhập môi trường kiểm thử" }),
  codeFormat: z.string().min(1, { message: "Vui lòng chọn định dạng code" }),
  currentImplementation: z.string().optional(),
  additionalInfo: z.string().optional(),
  attachedFile: z.any().optional(),
});

// Component chính
export default function AutomatedTesting() {
  const [activeTab, setActiveTab] = useState("web");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <FormField
        name="automationType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại kiểm thử tự động</FormLabel>
            <Tabs 
              defaultValue="web" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {AUTOMATION_TYPES.map(type => (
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
              {AUTOMATION_TYPES.find(type => type.id === activeTab)?.description}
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
        name="projectDescription"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mô tả dự án</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết về dự án và tính năng cần kiểm thử" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="techStack"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Công nghệ sử dụng</FormLabel>
            <FormControl>
              <Input 
                placeholder="Công nghệ, framework sử dụng (VD: React, Angular, Express, Django...)" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="testingTool"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Công cụ kiểm thử</FormLabel>
            <FormControl>
              <Input 
                placeholder="Công cụ kiểm thử mong muốn (VD: Jest, Cypress, Selenium, JUnit...)" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="testCases"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Các trường hợp cần kiểm thử</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả các trường hợp cần kiểm thử (mỗi case một dòng)" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="environment"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Môi trường kiểm thử</FormLabel>
            <FormControl>
              <Input 
                placeholder="Môi trường kiểm thử (VD: Node.js v16, Python 3.9, Java 11...)" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="codeFormat"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Định dạng code</FormLabel>
            <Select 
              onValueChange={field.onChange} 
              defaultValue={field.value}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn định dạng code" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="javascript">JavaScript</SelectItem>
                <SelectItem value="typescript">TypeScript</SelectItem>
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="java">Java</SelectItem>
                <SelectItem value="csharp">C#</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="currentImplementation"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Triển khai hiện tại (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mã hoặc mô tả triển khai hiện tại (nếu có)" 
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

      <FormField
        name="attachedFile"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mã nguồn tham khảo</FormLabel>
            <div className="flex items-center gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={async () => {
                  await universalFileUpload({
                    title: "Chọn mã nguồn tham khảo",
                    accept: "text/*,.js,.ts,.py,.java,.cs,.json,.yml,.yaml",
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
              Tải lên mã nguồn tham khảo hoặc mẫu kiểm thử hiện có
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const automationTypeName = getAutomationTypeName(values.automationType);
    
    return `Hãy tạo mã kiểm thử tự động cho ${automationTypeName} dựa trên thông tin sau:
    
    Tên dự án: ${values.projectName}
    
    Mô tả dự án:
    ${values.projectDescription}
    
    Công nghệ sử dụng:
    ${values.techStack}
    
    Công cụ kiểm thử:
    ${values.testingTool}
    
    Các trường hợp cần kiểm thử:
    ${values.testCases}
    
    Môi trường kiểm thử:
    ${values.environment}
    
    Định dạng code: ${values.codeFormat}
    
    ${values.currentImplementation ? `Triển khai hiện tại: ${values.currentImplementation}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${fileContent ? `Mã nguồn tham khảo: ${fileContent}` : ''}
    
    ${getAutomationPromptByType(values.automationType)}
    
    Vui lòng chỉ sử dụng ${values.codeFormat} làm ngôn ngữ lập trình cho mã kiểm thử.
    Cung cấp mã đầy đủ, chi tiết, có thể chạy và thực tế. 
    Đảm bảo mã tuân thủ các tiêu chuẩn và thực tiễn tốt nhất.
    Bao gồm các comments và giải thích cho các phần phức tạp.
    Sử dụng thư viện và công cụ phổ biến, hiện đại.
    Thêm hướng dẫn thiết lập và chạy kiểm thử.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia kiểm thử phần mềm với chuyên môn về kiểm thử tự động. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, đưa ra phân tích dựa trên kiến thức chuyên môn về kiểm thử tự động, các công cụ và framework kiểm thử.
  Đề xuất các giải pháp kiểm thử dựa trên ngôn ngữ và công nghệ liên quan.
  Cung cấp code mẫu khi thích hợp, có comments và giải thích cho các phần phức tạp.
  Nếu được yêu cầu tạo kịch bản kiểm thử, hãy sử dụng cấu trúc rõ ràng và các phương pháp thực tiễn tốt nhất.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại kiểm thử
  const getAutomationTypeName = (id: string): string => {
    return AUTOMATION_TYPES.find(type => type.id === id)?.name || id;
  };

  // Hàm lấy phần prompt riêng cho từng loại kiểm thử
  const getAutomationPromptByType = (type: string): string => {
    switch (type) {
      case 'web':
        return `Hãy tạo mã kiểm thử tự động cho giao diện người dùng web, bao gồm:
        1. Cấu trúc dự án kiểm thử
        2. Cài đặt và cấu hình công cụ kiểm thử
        3. Thiết lập Page Objects/Page Models (nếu áp dụng)
        4. Viết test case tự động chi tiết
        5. Thiết lập reporting
        6. Hướng dẫn chạy và cấu hình kiểm thử
        7. Xử lý trường hợp đặc biệt và thất bại
        8. Ví dụ về assertions và validations`;
      case 'api':
        return `Hãy tạo mã kiểm thử tự động cho API, bao gồm:
        1. Cấu trúc dự án kiểm thử
        2. Cài đặt và cấu hình công cụ kiểm thử
        3. Thiết lập các helper functions và utilities
        4. Các test case chi tiết cho API endpoints
        5. Kiểm tra validation, error handling
        6. Mocking và stubbing (nếu cần)
        7. Thiết lập reporting
        8. Thiết lập môi trường và biến môi trường`;
      case 'performance':
        return `Hãy tạo mã kiểm thử hiệu năng, bao gồm:
        1. Cấu trúc dự án kiểm thử
        2. Cài đặt và cấu hình công cụ kiểm thử hiệu năng
        3. Định nghĩa các kịch bản tải (load scenarios)
        4. Thiết lập các ngưỡng và metrics
        5. Thiết lập data generation và test data
        6. Cấu hình báo cáo và visualization
        7. Phân tích kết quả
        8. Tối ưu và debugging`;
      case 'ci-cd':
        return `Hãy tạo cấu hình CI/CD cho quy trình kiểm thử tự động, bao gồm:
        1. Cấu hình CI/CD (GitHub Actions, Jenkins, GitLab CI, etc.)
        2. Quy trình build và test
        3. Môi trường và biến môi trường
        4. Caching và tối ưu hóa
        5. Quản lý dependencies
        6. Test reporting và notifications
        7. Deployment stages (nếu áp dụng)
        8. Rollback và error handling`;
      default:
        return '';
    }
  };

  return (
    <AgentTemplate
      title="Kiểm thử tự động"
      description="Tạo mã kiểm thử tự động cho các loại kiểm thử khác nhau"
      icon={<Code className="h-6 w-6" />}
      headerIcons={[
        <Globe className="h-5 w-5" key="globe-icon" />, 
        <FileCode className="h-5 w-5" key="filecode-icon" />, 
        <Play className="h-5 w-5" key="play-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        automationType: "web",
        projectName: "",
        projectDescription: "",
        techStack: "",
        testingTool: "",
        testCases: "",
        environment: "",
        codeFormat: "javascript",
        currentImplementation: "",
        additionalInfo: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}