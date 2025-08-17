import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { Code2, TestTube, BugPlay, ClipboardCheck, MessagesSquare, FileUp } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại test case
const TEST_TYPES = [
  {
    id: "functional",
    name: "Functional Test",
    description: "Kiểm thử chức năng"
  },
  {
    id: "api",
    name: "API Test",
    description: "Kiểm thử API"
  },
  {
    id: "e2e",
    name: "E2E Test",
    description: "Kiểm thử End-to-end"
  },
  {
    id: "regression",
    name: "Regression Test",
    description: "Kiểm thử hồi quy"
  }
];

// Form schema
const formSchema = z.object({
  testType: z.string({
    required_error: "Vui lòng chọn loại test case"
  }),
  projectName: z.string().min(1, { message: "Vui lòng nhập tên dự án" }),
  moduleOrFeature: z.string().min(1, { message: "Vui lòng nhập module hoặc tính năng cần test" }),
  requirements: z.string().min(1, { message: "Vui lòng nhập yêu cầu chức năng" }),
  testLevel: z.string().min(1, { message: "Vui lòng chọn cấp độ test" }),
  testEnvironment: z.string().min(1, { message: "Vui lòng nhập môi trường test" }),
  existingTestCases: z.string().optional(),
  additionalInfo: z.string().optional(),
  outputFormat: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function TestCaseGenerator() {
  const [activeTab, setActiveTab] = useState("functional");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <FormField
        name="testType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại test case</FormLabel>
            <Tabs 
              defaultValue="functional" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {TEST_TYPES.map(type => (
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
              {TEST_TYPES.find(type => type.id === activeTab)?.description}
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
        name="moduleOrFeature"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Module/Tính năng</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập module hoặc tính năng cần test" 
                {...field} 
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
            <FormLabel>Yêu cầu chức năng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết yêu cầu chức năng cần test" 
                {...field} 
                rows={4}
              />
            </FormControl>
            <FormDescription>
              Mô tả càng chi tiết càng tốt để tạo test case chính xác
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="testLevel"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Cấp độ test</FormLabel>
            <Select 
              onValueChange={field.onChange} 
              defaultValue={field.value}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn cấp độ test" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="unit">Unit Test</SelectItem>
                <SelectItem value="component">Component Test</SelectItem>
                <SelectItem value="integration">Integration Test</SelectItem>
                <SelectItem value="system">System Test</SelectItem>
                <SelectItem value="acceptance">Acceptance Test</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="testEnvironment"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Môi trường test</FormLabel>
            <FormControl>
              <Input 
                placeholder="Mô tả môi trường test (ví dụ: dev, staging, production)" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="existingTestCases"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Test case hiện có (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê các test case đã có (nếu có)" 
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
                placeholder="Thông tin bổ sung (các ràng buộc, yêu cầu đặc biệt, v.v.)" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="outputFormat"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Định dạng output</FormLabel>
            <FormControl>
              <Input 
                placeholder="Yêu cầu về định dạng kết quả (nếu có)" 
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
            <FormLabel>Tài liệu đặc tả kỹ thuật</FormLabel>
            <div className="flex items-center gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={async () => {
                  await universalFileUpload({
                    title: "Chọn tài liệu đặc tả kỹ thuật",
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
              Tải lên tài liệu đặc tả kỹ thuật hoặc yêu cầu chức năng chi tiết
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const testTypeName = getTestTypeName(values.testType);
    
    return `Hãy tạo test case cho loại kiểm thử ${testTypeName} dựa trên thông tin sau:
    
    Tên dự án: ${values.projectName}
    Module/Tính năng: ${values.moduleOrFeature}
    
    Yêu cầu chức năng:
    ${values.requirements}
    
    Cấp độ test: ${values.testLevel}
    Môi trường test: ${values.testEnvironment}
    
    ${values.existingTestCases ? `Test case hiện có: ${values.existingTestCases}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${values.outputFormat ? `Định dạng output: ${values.outputFormat}` : ''}
    ${fileContent ? `Tài liệu đặc tả kỹ thuật: ${fileContent}` : ''}
    
    ${getTestPromptByType(values.testType)}
    
    Hãy tạo ít nhất 10 test case (nếu phù hợp với phạm vi).
    Format kết quả thành bảng có cấu trúc rõ ràng, tiêu đề cột rõ ràng.
    Viết bằng tiếng Việt, nhưng có thể giữ các thuật ngữ chuyên ngành bằng tiếng Anh.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia kiểm thử phần mềm. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, đưa ra phân tích dựa trên kiến thức chuyên môn về kiểm thử phần mềm, các loại testing, quy trình kiểm thử, và tự động hóa kiểm thử.
  Tổ chức thông tin thành các danh sách hoặc bảng khi thích hợp.
  Nếu được yêu cầu tạo test case, hãy định dạng chúng theo cấu trúc chuẩn: ID, Tên, Mục đích, Các bước, Dữ liệu test, Kết quả mong đợi.
  Nếu được yêu cầu tạo kịch bản tự động hóa, đề xuất các công cụ và framework phù hợp.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại test
  const getTestTypeName = (id: string): string => {
    return TEST_TYPES.find(type => type.id === id)?.name || id;
  };

  // Hàm lấy phần prompt riêng cho từng loại test
  const getTestPromptByType = (type: string): string => {
    switch (type) {
      case 'functional':
        return `Hãy tạo các test case kiểm thử chức năng, bao gồm:
        1. ID test case
        2. Tên test case
        3. Tiên quyết (nếu có)
        4. Độ ưu tiên (cao/trung bình/thấp)
        5. Các bước thực hiện chi tiết
        6. Dữ liệu test cần thiết
        7. Kết quả mong đợi
        8. Trạng thái (pending)
        9. Ghi chú (nếu có)
        
        Hãy đảm bảo bao gồm:
        - Các test case cho luồng tích cực (happy path)
        - Các test case cho luồng phụ và ngoại lệ
        - Các kiểm tra biên và giá trị không hợp lệ
        - Kiểm tra quyền và phân quyền (nếu liên quan)`;
      case 'api':
        return `Hãy tạo các test case kiểm thử API, bao gồm:
        1. ID test case
        2. Tên test case/Endpoint API
        3. Phương thức HTTP (GET, POST, PUT, DELETE, ...)
        4. Headers yêu cầu
        5. Request payload (với dữ liệu mẫu)
        6. Tham số URL (nếu có)
        7. Status code mong đợi
        8. Response schema mong đợi
        9. Test assertion cần thực hiện
        10. Các tình huống phụ cần kiểm tra
        
        Hãy đảm bảo bao gồm:
        - Kiểm tra thành công (status 2xx)
        - Kiểm tra lỗi (4xx, 5xx)
        - Kiểm tra xác thực/phân quyền
        - Kiểm tra validation dữ liệu đầu vào
        - Kiểm tra các trường hợp giới hạn`;
      case 'e2e':
        return `Hãy tạo các test case kiểm thử E2E, bao gồm:
        1. ID test case
        2. Tên test case
        3. Mục tiêu test
        4. Tiên quyết/trạng thái ban đầu
        5. Workflow chi tiết (từng bước user journey)
        6. Dữ liệu test
        7. Kỳ vọng ở mỗi bước
        8. Kỳ vọng cuối cùng
        9. Các checkpoint quan trọng
        
        Hãy đảm bảo bao gồm:
        - Các luồng nghiệp vụ end-to-end hoàn chỉnh
        - Các kiểm tra hiển thị UI 
        - Các kiểm tra trạng thái dữ liệu trong quá trình thực hiện
        - Các kiểm tra hiệu năng và thời gian phản hồi (nếu cần)`;
      case 'regression':
        return `Hãy tạo các test case kiểm thử hồi quy, bao gồm:
        1. ID test case
        2. Tên test case
        3. Tính năng liên quan
        4. Độ ưu tiên
        5. Tiên quyết
        6. Các bước thực hiện
        7. Kết quả mong đợi
        8. Các khu vực có thể bị ảnh hưởng/lỗi hồi quy
        9. Lý do bao gồm trong bộ test hồi quy
        
        Hãy đảm bảo bao gồm:
        - Các test case cho tính năng quan trọng, hay gặp lỗi
        - Các test case cho tính năng mới có thể ảnh hưởng tính năng cũ
        - Các test case kiểm tra tính tương thích 
        - Các test case kiểm tra các bug đã phát hiện trước đây`;
      default:
        return '';
    }
  };

  return (
    <AgentTemplate
      title="Tạo Test Case Tự Động"
      description="Tự động tạo test case cho các loại kiểm thử khác nhau"
      icon={<ClipboardCheck className="h-6 w-6" />}
      headerIcons={[
        <TestTube className="h-5 w-5" />, 
        <BugPlay className="h-5 w-5" />, 
        <Code2 className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        testType: "functional",
        projectName: "",
        moduleOrFeature: "",
        requirements: "",
        testLevel: "component",
        testEnvironment: "",
        existingTestCases: "",
        additionalInfo: "",
        outputFormat: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}