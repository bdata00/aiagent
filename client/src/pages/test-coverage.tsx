import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { createMarketingContent } from "@/lib/marketing-helpers";
import { THEME } from "@/lib/constants";
import { PieChart, FileSpreadsheet, Search, ActivitySquare, Code, LineChart } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại phân tích độ bao phủ kiểm thử
const COVERAGE_TYPES = [
  {
    id: "code",
    name: "Code Coverage",
    description: "Phân tích độ bao phủ mã nguồn"
  },
  {
    id: "functional",
    name: "Functional Coverage",
    description: "Phân tích độ bao phủ chức năng"
  },
  {
    id: "regression",
    name: "Regression Coverage",
    description: "Phân tích độ bao phủ hồi quy"
  },
  {
    id: "quality",
    name: "Quality Metrics",
    description: "Phân tích các chỉ số chất lượng"
  }
];

// Form schema
const formSchema = z.object({
  coverageType: z.string({
    required_error: "Vui lòng chọn loại phân tích độ bao phủ"
  }),
  projectName: z.string().min(1, { message: "Vui lòng nhập tên dự án" }),
  projectDescription: z.string().min(1, { message: "Vui lòng nhập mô tả dự án" }),
  currentCoverage: z.string().min(1, { message: "Vui lòng nhập tình trạng độ bao phủ hiện tại" }),
  testingApproach: z.string().min(1, { message: "Vui lòng nhập phương pháp kiểm thử đang sử dụng" }),
  problemAreas: z.string().min(1, { message: "Vui lòng nhập các khu vực có vấn đề cần phân tích" }),
  targetCoverage: z.string().min(1, { message: "Vui lòng nhập mục tiêu độ bao phủ" }),
  codebase: z.string().optional(),
  additionalInfo: z.string().optional(),
});

export default function TestCoverage() {
  const [activeTab, setActiveTab] = useState("code");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="coverageType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại phân tích độ bao phủ</FormLabel>
            <Tabs 
              defaultValue="code" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {COVERAGE_TYPES.map(type => (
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
              {COVERAGE_TYPES.find(type => type.id === activeTab)?.description}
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
                placeholder="Mô tả chi tiết về dự án" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="currentCoverage"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tình trạng độ bao phủ hiện tại</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả tình trạng độ bao phủ kiểm thử hiện tại" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="testingApproach"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Phương pháp kiểm thử</FormLabel>
            <FormControl>
              <Input 
                placeholder="Mô tả phương pháp kiểm thử đang sử dụng" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="problemAreas"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Khu vực có vấn đề</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các khu vực có vấn đề cần phân tích" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="targetCoverage"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu độ bao phủ</FormLabel>
            <FormControl>
              <Input 
                placeholder="Mục tiêu độ bao phủ bạn muốn đạt được" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="codebase"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin mã nguồn (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả cấu trúc dự án, ngôn ngữ lập trình, framework, v.v." 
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
    const coverageTypeName = getCoverageTypeName(values.coverageType);
    
    return `Hãy phân tích và đề xuất cải thiện ${coverageTypeName} dựa trên thông tin sau:
    
    Tên dự án: ${values.projectName}
    
    Mô tả dự án:
    ${values.projectDescription}
    
    Tình trạng độ bao phủ hiện tại:
    ${values.currentCoverage}
    
    Phương pháp kiểm thử đang sử dụng:
    ${values.testingApproach}
    
    Các khu vực có vấn đề cần phân tích:
    ${values.problemAreas}
    
    Mục tiêu độ bao phủ:
    ${values.targetCoverage}
    
    ${values.codebase ? `Thông tin mã nguồn: ${values.codebase}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    
    ${values.coverageType === 'code' ? `
    Hãy phân tích độ bao phủ mã nguồn và đề xuất cải thiện, bao gồm:
    1. Đánh giá tình trạng độ bao phủ hiện tại
    2. Xác định các khu vực mã nguồn thiếu kiểm thử
    3. Phân tích theo các loại độ bao phủ (dòng, nhánh, điều kiện, hàm)
    4. Đề xuất cải thiện độ bao phủ chi tiết
    5. Ví dụ về các test case cần bổ sung
    6. Khuyến nghị về công cụ và cấu hình
    7. Lộ trình cải thiện độ bao phủ theo giai đoạn
    8. Các chỉ số và tiêu chí đánh giá
    ` : ''}
    
    ${values.coverageType === 'functional' ? `
    Hãy phân tích độ bao phủ chức năng và đề xuất cải thiện, bao gồm:
    1. Đánh giá tình trạng độ bao phủ chức năng hiện tại
    2. Ma trận chức năng-test case
    3. Xác định các chức năng chưa được kiểm thử đầy đủ
    4. Phân tích theo các khía cạnh chức năng (cơ bản, ngoại lệ, giới hạn)
    5. Đề xuất test case bổ sung chi tiết
    6. Chiến lược kiểm thử cho các chức năng chính yếu
    7. Khuyến nghị về kỹ thuật kiểm thử phù hợp
    8. Lộ trình cải thiện độ bao phủ chức năng
    ` : ''}
    
    ${values.coverageType === 'regression' ? `
    Hãy phân tích độ bao phủ kiểm thử hồi quy và đề xuất cải thiện, bao gồm:
    1. Đánh giá tình trạng kiểm thử hồi quy hiện tại
    2. Phân tích các khu vực thường xuyên gặp lỗi hồi quy
    3. Đánh giá hiệu quả của bộ kiểm thử hồi quy
    4. Chiến lược lựa chọn test case cho kiểm thử hồi quy
    5. Đề xuất cải thiện bộ kiểm thử hồi quy
    6. Tự động hóa kiểm thử hồi quy
    7. Lịch trình kiểm thử hồi quy
    8. Đo lường hiệu quả kiểm thử hồi quy
    ` : ''}
    
    ${values.coverageType === 'quality' ? `
    Hãy phân tích các chỉ số chất lượng và đề xuất cải thiện, bao gồm:
    1. Đánh giá các chỉ số chất lượng hiện tại
    2. Phân tích các mục tiêu chất lượng
    3. Đánh giá hiệu quả của quy trình kiểm thử
    4. Phân tích các chỉ số: số lượng lỗi, độ nghiêm trọng, thời gian phát hiện
    5. Phân tích tỷ lệ lỗi theo module/chức năng
    6. Đề xuất cải thiện chỉ số chất lượng
    7. Chiến lược phòng ngừa lỗi
    8. Đánh giá và cải thiện ROI của kiểm thử
    ` : ''}
    
    Vui lòng phân tích chi tiết, cụ thể và thực tế.
    Cung cấp số liệu định lượng nơi có thể.
    Đưa ra đề xuất cải thiện thiết thực và có thể triển khai.
    Sử dụng biểu đồ và bảng nếu phù hợp (mô tả bằng text).
    Viết bằng tiếng Việt, chuyên nghiệp.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia kiểm thử phần mềm với chuyên môn về phân tích độ bao phủ kiểm thử. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, đưa ra phân tích dựa trên kiến thức chuyên môn về kiểm thử phần mềm, độ bao phủ mã nguồn, kiểm thử chức năng và các tiêu chuẩn đánh giá chất lượng.
  Đề xuất các giải pháp và phương pháp để cải thiện độ bao phủ dựa trên câu hỏi.
  Cung cấp ví dụ cụ thể khi thích hợp và giải thích các thuật ngữ kỹ thuật.
  Nếu được yêu cầu tạo test case, hãy đưa ra mẫu test case với cấu trúc rõ ràng.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại phân tích
  const getCoverageTypeName = (id: string): string => {
    return COVERAGE_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Phân tích độ bao phủ kiểm thử"
      description="Phân tích và đề xuất cải thiện độ bao phủ kiểm thử của dự án"
      icon={<PieChart className="h-6 w-6" />}
      headerIcons={[
        <Code className="h-5 w-5" key="code-icon" />, 
        <FileSpreadsheet className="h-5 w-5" key="file-icon" />, 
        <ActivitySquare className="h-5 w-5" key="activity-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        coverageType: "code",
        projectName: "",
        projectDescription: "",
        currentCoverage: "",
        testingApproach: "",
        problemAreas: "",
        targetCoverage: "",
        codebase: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}