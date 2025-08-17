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
import { Bug, AlertTriangle, BugOff, Diff, Network, Split } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại phân tích lỗi
const BUG_ANALYSIS_TYPES = [
  {
    id: "root-cause",
    name: "Phân tích nguyên nhân gốc rễ",
    description: "Phân tích để tìm ra nguyên nhân gốc rễ của lỗi"
  },
  {
    id: "pattern",
    name: "Mẫu lỗi hệ thống",
    description: "Phân tích các mẫu lỗi thường xảy ra"
  },
  {
    id: "security",
    name: "Lỗi bảo mật",
    description: "Phân tích các lỗi liên quan đến bảo mật"
  },
  {
    id: "performance",
    name: "Vấn đề hiệu năng",
    description: "Phân tích các vấn đề hiệu năng hệ thống"
  }
];

// Form schema
const formSchema = z.object({
  analysisType: z.string({
    required_error: "Vui lòng chọn loại phân tích lỗi"
  }),
  projectName: z.string().min(1, { message: "Vui lòng nhập tên dự án" }),
  projectDescription: z.string().min(1, { message: "Vui lòng nhập mô tả dự án" }),
  bugDescription: z.string().min(1, { message: "Vui lòng nhập mô tả lỗi" }),
  systemEnvironment: z.string().min(1, { message: "Vui lòng nhập môi trường hệ thống" }),
  reproducibility: z.string().min(1, { message: "Vui lòng nhập thông tin về khả năng tái tạo lỗi" }),
  impact: z.string().min(1, { message: "Vui lòng nhập mức độ ảnh hưởng" }),
  technicalStack: z.string().min(1, { message: "Vui lòng nhập stack công nghệ" }),
  errorLogs: z.string().optional(),
  additionalInfo: z.string().optional(),
});

export default function BugAnalysis() {
  const [activeTab, setActiveTab] = useState("root-cause");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="analysisType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại phân tích lỗi</FormLabel>
            <Tabs 
              defaultValue="root-cause" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {BUG_ANALYSIS_TYPES.map(type => (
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
              {BUG_ANALYSIS_TYPES.find(type => type.id === activeTab)?.description}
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
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="bugDescription"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mô tả lỗi</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết về lỗi đang gặp phải" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="systemEnvironment"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Môi trường hệ thống</FormLabel>
            <FormControl>
              <Input 
                placeholder="Mô tả môi trường xảy ra lỗi (OS, browser, version, ...)" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="reproducibility"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Khả năng tái tạo lỗi</FormLabel>
            <FormControl>
              <Input 
                placeholder="Mô tả khả năng tái tạo lỗi (luôn xảy ra, thỉnh thoảng, không thể tái tạo, v.v.)" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="impact"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mức độ ảnh hưởng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả mức độ ảnh hưởng của lỗi đến người dùng và hệ thống" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="technicalStack"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Stack công nghệ</FormLabel>
            <FormControl>
              <Input 
                placeholder="Mô tả công nghệ, framework, thư viện được sử dụng" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="errorLogs"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Logs lỗi (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Dán logs lỗi, stack trace hoặc screenshot nếu có" 
                {...field} 
                rows={3}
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
    const analysisTypeName = getAnalysisTypeName(values.analysisType);
    
    return `Hãy phân tích ${analysisTypeName} dựa trên thông tin sau:
    
    Tên dự án: ${values.projectName}
    
    Mô tả dự án:
    ${values.projectDescription}
    
    Mô tả lỗi:
    ${values.bugDescription}
    
    Môi trường hệ thống:
    ${values.systemEnvironment}
    
    Khả năng tái tạo lỗi:
    ${values.reproducibility}
    
    Mức độ ảnh hưởng:
    ${values.impact}
    
    Stack công nghệ:
    ${values.technicalStack}
    
    ${values.errorLogs ? `Logs lỗi: ${values.errorLogs}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    
    ${values.analysisType === 'root-cause' ? `
    Hãy thực hiện phân tích nguyên nhân gốc rễ (Root Cause Analysis), bao gồm:
    1. Mô tả tóm tắt vấn đề
    2. Phân tích nguyên nhân gốc rễ theo phương pháp 5-Whys
    3. Xác định các yếu tố góp phần gây ra lỗi
    4. Các nguyên nhân kỹ thuật có thể có
    5. Các nguyên nhân quy trình có thể có
    6. Đề xuất giải pháp chi tiết
    7. Các bước để ngăn chặn lỗi tương tự trong tương lai
    8. Ưu tiên giải pháp và lộ trình thực hiện
    ` : ''}
    
    ${values.analysisType === 'pattern' ? `
    Hãy thực hiện phân tích mẫu lỗi hệ thống, bao gồm:
    1. Mô tả tóm tắt lỗi hiện tại
    2. Xác định mẫu lỗi phù hợp với vấn đề
    3. Các mẫu lỗi tương tự trong quá khứ (nếu có thể xác định)
    4. Phân tích khả năng xuất hiện mẫu lỗi ở các phần khác của hệ thống
    5. Chiến lược giải quyết mẫu lỗi
    6. Đề xuất refactoring hoặc cải tiến kiến trúc
    7. Các biện pháp phòng ngừa
    8. Giám sát và phát hiện sớm
    ` : ''}
    
    ${values.analysisType === 'security' ? `
    Hãy thực hiện phân tích lỗi bảo mật, bao gồm:
    1. Mô tả tóm tắt lỗ hổng bảo mật
    2. Phân loại lỗ hổng (OWASP Top 10 nếu phù hợp)
    3. Mức độ nghiêm trọng và khả năng bị khai thác
    4. Các vector tấn công tiềm năng
    5. Đánh giá rủi ro và tác động
    6. Giải pháp khắc phục chi tiết
    7. Các kiểm soát bảo mật cần thực hiện
    8. Kiểm tra và xác minh sau khi khắc phục
    ` : ''}
    
    ${values.analysisType === 'performance' ? `
    Hãy thực hiện phân tích vấn đề hiệu năng, bao gồm:
    1. Mô tả tóm tắt vấn đề hiệu năng
    2. Xác định các điểm nghẽn tiềm năng
    3. Phân tích sử dụng tài nguyên (CPU, bộ nhớ, I/O, mạng)
    4. Xác định các vấn đề về quy mô
    5. Đề xuất tối ưu hóa chi tiết
    6. Chiến lược caching và pooling
    7. Cải thiện cấu trúc dữ liệu và thuật toán
    8. Phương pháp giám sát và đo lường hiệu năng
    ` : ''}
    
    Vui lòng cung cấp phân tích chi tiết, kỹ thuật và thực tế.
    Sử dụng kiến thức chuyên sâu về kỹ thuật phần mềm và quy trình phát triển.
    Đề xuất các giải pháp cụ thể và khả thi.
    Viết bằng tiếng Việt, chuyên nghiệp.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia kỹ thuật phần mềm với chuyên môn về phân tích và khắc phục lỗi hệ thống. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, đưa ra phân tích dựa trên kiến thức chuyên môn về phát triển phần mềm, kiến trúc hệ thống, và các phương pháp debug và khắc phục lỗi.
  Đề xuất các chiến lược, giải pháp hoặc phương pháp phù hợp để giải quyết vấn đề.
  Cung cấp code mẫu, ví dụ cụ thể khi thích hợp để minh họa giải pháp.
  Giải thích các thuật ngữ kỹ thuật một cách rõ ràng.
  Nếu cần thêm thông tin để đưa ra phân tích chính xác, hãy chỉ rõ thông tin gì cần được bổ sung.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại phân tích
  const getAnalysisTypeName = (id: string): string => {
    return BUG_ANALYSIS_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Phân tích lỗi hệ thống"
      description="Phân tích và đề xuất giải pháp cho các lỗi, sự cố trong hệ thống phần mềm"
      icon={<Bug className="h-6 w-6" />}
      headerIcons={[
        <Split className="h-5 w-5" key="split-icon" />, 
        <Network className="h-5 w-5" key="network-icon" />, 
        <AlertTriangle className="h-5 w-5" key="alert-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        analysisType: "root-cause",
        projectName: "",
        projectDescription: "",
        bugDescription: "",
        systemEnvironment: "",
        reproducibility: "",
        impact: "",
        technicalStack: "",
        errorLogs: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}