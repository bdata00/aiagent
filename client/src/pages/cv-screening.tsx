import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { FileSearch, User, BarChart, Award, ClipboardList } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại đánh giá CV
const CV_SCREENING_TYPES = [
  {
    id: "technical",
    name: "Kỹ năng chuyên môn",
    description: "Đánh giá kiến thức và kỹ năng chuyên môn"
  },
  {
    id: "experience",
    name: "Kinh nghiệm",
    description: "Đánh giá mức độ kinh nghiệm làm việc"
  },
  {
    id: "culture-fit",
    name: "Phù hợp văn hóa",
    description: "Đánh giá sự phù hợp với văn hóa công ty"
  },
  {
    id: "potential",
    name: "Tiềm năng phát triển",
    description: "Đánh giá tiềm năng phát triển trong tương lai"
  }
];

// Form schema
const formSchema = z.object({
  screeningType: z.string({
    required_error: "Vui lòng chọn loại đánh giá"
  }),
  jobTitle: z.string().min(1, { message: "Vui lòng nhập vị trí tuyển dụng" }),
  jobDescription: z.string().min(1, { message: "Vui lòng nhập mô tả công việc" }),
  requiredSkills: z.string().min(1, { message: "Vui lòng nhập kỹ năng yêu cầu" }),
  preferredQualifications: z.string().min(1, { message: "Vui lòng nhập các tiêu chí ưu tiên" }),
  candidateResume: z.string().min(1, { message: "Vui lòng nhập thông tin CV ứng viên" }),
  companyInfo: z.string().min(1, { message: "Vui lòng nhập thông tin công ty" }),
  hiringManagerNotes: z.string().optional(),
  additionalRequirements: z.string().optional(),
});

export default function CVScreening() {
  const [activeTab, setActiveTab] = useState("technical");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="screeningType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại đánh giá</FormLabel>
            <Tabs 
              defaultValue="technical" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {CV_SCREENING_TYPES.map(type => (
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
              {CV_SCREENING_TYPES.find(type => type.id === activeTab)?.description}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="jobTitle"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Vị trí tuyển dụng</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập vị trí đang cần tuyển dụng" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="jobDescription"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mô tả công việc</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết về công việc và trách nhiệm" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="requiredSkills"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Kỹ năng yêu cầu</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê các kỹ năng và yêu cầu bắt buộc cho vị trí" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="preferredQualifications"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tiêu chí ưu tiên</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê các tiêu chí ưu tiên nhưng không bắt buộc" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="candidateResume"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin CV ứng viên</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Dán nội dung CV của ứng viên vào đây" 
                {...field} 
                rows={4}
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
                placeholder="Thông tin về công ty, văn hóa và môi trường làm việc" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="hiringManagerNotes"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Ghi chú của nhà tuyển dụng (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các ghi chú bổ sung từ nhà tuyển dụng" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="additionalRequirements"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Yêu cầu bổ sung (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các yêu cầu bổ sung hoặc thông tin khác cần xem xét" 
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
    const screeningTypeName = getScreeningTypeName(values.screeningType);
    
    return `Hãy thực hiện sàng lọc CV ứng viên với trọng tâm vào đánh giá ${screeningTypeName} dựa trên thông tin sau:
    
    Vị trí tuyển dụng: ${values.jobTitle}
    
    Mô tả công việc:
    ${values.jobDescription}
    
    Kỹ năng và yêu cầu:
    ${values.requiredSkills}
    
    Tiêu chí ưu tiên:
    ${values.preferredQualifications}
    
    Thông tin CV ứng viên:
    ${values.candidateResume}
    
    Thông tin công ty:
    ${values.companyInfo}
    
    ${values.hiringManagerNotes ? `Ghi chú của nhà tuyển dụng: ${values.hiringManagerNotes}` : ''}
    ${values.additionalRequirements ? `Yêu cầu bổ sung: ${values.additionalRequirements}` : ''}
    
    ${values.screeningType === 'technical' ? `
    Hãy đánh giá chi tiết các kỹ năng chuyên môn của ứng viên, bao gồm:
    1. Mức độ phù hợp của kỹ năng kỹ thuật với yêu cầu công việc
    2. Đánh giá về bằng cấp và chứng chỉ liên quan
    3. Phân tích kiến thức chuyên ngành thể hiện trong CV
    4. Đánh giá kinh nghiệm dự án liên quan đến yêu cầu kỹ thuật
    5. Nhận xét về các công cụ, công nghệ, ngôn ngữ lập trình mà ứng viên thành thạo
    6. Đánh giá về khoảng trống kỹ năng cần bổ sung
    7. Gợi ý các câu hỏi phỏng vấn kỹ thuật
    8. Đề xuất các bài test kỹ thuật phù hợp
    ` : ''}
    
    ${values.screeningType === 'experience' ? `
    Hãy đánh giá chi tiết kinh nghiệm làm việc của ứng viên, bao gồm:
    1. Phân tích quá trình công tác và các vị trí đã đảm nhận
    2. Đánh giá tính liên quan của kinh nghiệm với vị trí ứng tuyển
    3. Phân tích thành tích và kết quả đạt được trong các vị trí trước đây
    4. Nhận xét về sự phát triển nghề nghiệp qua thời gian
    5. Đánh giá kinh nghiệm lãnh đạo hoặc quản lý (nếu có)
    6. Phân tích quy mô và tính chất của các dự án đã tham gia
    7. Gợi ý các câu hỏi phỏng vấn về kinh nghiệm
    8. Đề xuất cách xác minh thông tin kinh nghiệm
    ` : ''}
    
    ${values.screeningType === 'culture-fit' ? `
    Hãy đánh giá chi tiết sự phù hợp văn hóa của ứng viên, bao gồm:
    1. Phân tích sự phù hợp giữa giá trị của ứng viên và văn hóa công ty
    2. Đánh giá các hoạt động ngoại khóa, tình nguyện hoặc cộng đồng
    3. Nhận xét về phong cách làm việc thể hiện qua CV
    4. Đánh giá khả năng thích nghi và làm việc nhóm
    5. Phân tích độ phù hợp với môi trường làm việc của công ty
    6. Đánh giá động lực và lý do ứng tuyển
    7. Gợi ý các câu hỏi phỏng vấn về sự phù hợp văn hóa
    8. Đề xuất các hoạt động đánh giá sự phù hợp văn hóa
    ` : ''}
    
    ${values.screeningType === 'potential' ? `
    Hãy đánh giá chi tiết tiềm năng phát triển của ứng viên, bao gồm:
    1. Đánh giá khả năng học hỏi và phát triển kỹ năng mới
    2. Đánh giá tốc độ thăng tiến trong quá khứ
    3. Nhận xét về sự chủ động trong việc phát triển bản thân
    4. Đánh giá sức ảnh hưởng và khả năng lãnh đạo tiềm năng
    5. Phân tích khả năng giải quyết vấn đề và tư duy sáng tạo
    6. Đánh giá tầm nhìn và mục tiêu dài hạn
    7. Gợi ý các câu hỏi phỏng vấn đánh giá tiềm năng
    8. Đề xuất lộ trình phát triển nếu ứng viên được tuyển dụng
    ` : ''}
    
    Vui lòng đưa ra đánh giá chi tiết, có cấu trúc rõ ràng.
    Chỉ ra các điểm mạnh và điểm yếu cụ thể.
    Kết luận với đề xuất có nên tiếp tục quy trình tuyển dụng hay không.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia tuyển dụng và đánh giá nhân sự với kiến thức chuyên sâu về sàng lọc CV, đánh giá ứng viên và quy trình tuyển dụng. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Đánh giá kỹ năng chuyên môn và năng lực kỹ thuật
  - Phân tích kinh nghiệm làm việc và quá trình công tác
  - Đánh giá sự phù hợp văn hóa và giá trị cá nhân
  - Phân tích tiềm năng phát triển và khả năng thích nghi
  
  Khi thích hợp, hãy cung cấp:
  - Các tiêu chí đánh giá CV hiệu quả
  - Ví dụ về red flags và green flags trong CV
  - Các câu hỏi phỏng vấn phù hợp
  - Phương pháp đánh giá năng lực ứng viên
  - Lời khuyên để cải thiện quy trình tuyển dụng
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại đánh giá
  const getScreeningTypeName = (id: string): string => {
    return CV_SCREENING_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Sàng lọc CV"
      description="Đánh giá CV ứng viên dựa trên các yêu cầu và tiêu chí của vị trí tuyển dụng"
      icon={<FileSearch className="h-6 w-6" />}
      headerIcons={[
        <BarChart className="h-5 w-5" key="bar-chart-icon" />, 
        <ClipboardList className="h-5 w-5" key="clipboard-icon" />, 
        <User className="h-5 w-5" key="user-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        screeningType: "technical",
        jobTitle: "",
        jobDescription: "",
        requiredSkills: "",
        preferredQualifications: "",
        candidateResume: "",
        companyInfo: "",
        hiringManagerNotes: "",
        additionalRequirements: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}