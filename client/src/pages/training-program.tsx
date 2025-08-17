import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { GraduationCap, Users, Brain, ScrollText, School } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại chương trình đào tạo
const TRAINING_PROGRAM_TYPES = [
  {
    id: "onboarding",
    name: "Onboarding",
    description: "Chương trình đào tạo cho nhân viên mới"
  },
  {
    id: "technical",
    name: "Kỹ năng chuyên môn",
    description: "Đào tạo kỹ năng chuyên môn và nghiệp vụ"
  },
  {
    id: "soft-skills",
    name: "Kỹ năng mềm",
    description: "Đào tạo kỹ năng mềm và giao tiếp"
  },
  {
    id: "leadership",
    name: "Lãnh đạo",
    description: "Đào tạo kỹ năng lãnh đạo và quản lý"
  }
];

// Form schema
const formSchema = z.object({
  programType: z.string({
    required_error: "Vui lòng chọn loại chương trình"
  }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  targetAudience: z.string().min(1, { message: "Vui lòng nhập đối tượng tham gia" }),
  currentSkills: z.string().min(1, { message: "Vui lòng nhập kỹ năng hiện tại" }),
  skillGaps: z.string().min(1, { message: "Vui lòng nhập khoảng cách kỹ năng" }),
  businessGoals: z.string().min(1, { message: "Vui lòng nhập mục tiêu kinh doanh" }),
  timeframe: z.string().min(1, { message: "Vui lòng nhập khung thời gian" }),
  budget: z.string().min(1, { message: "Vui lòng nhập ngân sách" }),
  additionalInfo: z.string().optional(),
});

export default function TrainingProgram() {
  const [activeTab, setActiveTab] = useState("onboarding");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="programType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại chương trình</FormLabel>
            <Tabs 
              defaultValue="onboarding" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {TRAINING_PROGRAM_TYPES.map(type => (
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
              {TRAINING_PROGRAM_TYPES.find(type => type.id === activeTab)?.description}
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
        name="targetAudience"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Đối tượng tham gia</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả đối tượng tham gia chương trình" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="currentSkills"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Kỹ năng hiện tại</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả kỹ năng hiện tại của đối tượng tham gia" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="skillGaps"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Khoảng cách kỹ năng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả khoảng cách kỹ năng cần được bù đắp" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="businessGoals"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu kinh doanh</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả mục tiêu kinh doanh mà chương trình đào tạo hướng tới" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="timeframe"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Khung thời gian</FormLabel>
            <FormControl>
              <Input 
                placeholder="Ví dụ: 3 tháng, 6 tháng, 1 năm..." 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="budget"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Ngân sách</FormLabel>
            <FormControl>
              <Input 
                placeholder="Ngân sách dự kiến cho chương trình" 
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
    const programTypeName = getProgramTypeName(values.programType);
    
    return `Hãy tạo chương trình đào tạo ${programTypeName} dựa trên thông tin sau:
    
    Tên công ty: ${values.companyName}
    
    Đối tượng tham gia:
    ${values.targetAudience}
    
    Kỹ năng hiện tại:
    ${values.currentSkills}
    
    Khoảng cách kỹ năng:
    ${values.skillGaps}
    
    Mục tiêu kinh doanh:
    ${values.businessGoals}
    
    Khung thời gian:
    ${values.timeframe}
    
    Ngân sách:
    ${values.budget}
    
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    
    ${values.programType === 'onboarding' ? `
    Hãy tạo chương trình đào tạo onboarding chi tiết, bao gồm:
    1. Mục tiêu đào tạo
    2. Thời gian và cấu trúc chương trình
    3. Nội dung chi tiết từng giai đoạn:
       - Tuần 1: Giới thiệu và hội nhập
       - Tuần 2-4: Đào tạo cơ bản
       - Tháng 2-3: Đào tạo chuyên sâu
    4. Phương pháp đào tạo phù hợp
    5. Tài nguyên cần thiết
    6. Mentor và người hướng dẫn
    7. Đánh giá và theo dõi tiến độ
    8. KPIs để đo lường hiệu quả
    
    Tập trung vào việc giúp nhân viên mới hòa nhập nhanh chóng và hiệu quả.
    Cân nhắc các phương pháp đào tạo hiện đại và phù hợp với người mới.
    ` : ''}
    
    ${values.programType === 'technical' ? `
    Hãy tạo chương trình đào tạo kỹ năng chuyên môn chi tiết, bao gồm:
    1. Mục tiêu đào tạo
    2. Phân tích khoảng cách kỹ năng
    3. Nội dung chi tiết các module:
       - Module 1: Kiến thức nền tảng
       - Module 2: Kỹ năng chuyên sâu
       - Module 3: Ứng dụng thực tế
    4. Phương pháp đào tạo (workshop, học trực tuyến, thực hành, v.v.)
    5. Tài nguyên học tập và công cụ
    6. Lịch trình và thời lượng chi tiết
    7. Đánh giá kết quả và cấp chứng chỉ
    8. ROI và đo lường hiệu quả
    
    Tập trung vào việc nâng cao kỹ năng chuyên môn cụ thể.
    Kết hợp lý thuyết và thực hành để tối đa hóa hiệu quả.
    ` : ''}
    
    ${values.programType === 'soft-skills' ? `
    Hãy tạo chương trình đào tạo kỹ năng mềm chi tiết, bao gồm:
    1. Mục tiêu đào tạo
    2. Các kỹ năng mềm trọng tâm
    3. Nội dung chi tiết các khóa học:
       - Kỹ năng giao tiếp
       - Kỹ năng làm việc nhóm
       - Kỹ năng giải quyết vấn đề
       - Kỹ năng quản lý thời gian
    4. Phương pháp đào tạo tương tác và thực hành
    5. Role-play và tình huống thực tế
    6. Lịch trình và thời lượng
    7. Đánh giá và phản hồi
    8. Đo lường hiệu quả áp dụng
    
    Tập trung vào việc phát triển các kỹ năng mềm thiết yếu cho môi trường làm việc.
    Nhấn mạnh vào thực hành và áp dụng vào công việc thực tế.
    ` : ''}
    
    ${values.programType === 'leadership' ? `
    Hãy tạo chương trình đào tạo lãnh đạo chi tiết, bao gồm:
    1. Mục tiêu đào tạo
    2. Đánh giá năng lực lãnh đạo hiện tại
    3. Nội dung các module chính:
       - Tầm nhìn và tư duy chiến lược
       - Quản lý đội nhóm hiệu quả
       - Ra quyết định chiến lược
       - Xây dựng văn hóa tổ chức
    4. Phương pháp đào tạo đa dạng (coaching, mentoring, workshop)
    5. Case studies và bài tập thực hành
    6. Lịch trình và format đào tạo
    7. Đánh giá và phát triển liên tục
    8. Kế hoạch hành động cá nhân
    
    Tập trung vào việc phát triển tư duy và kỹ năng lãnh đạo toàn diện.
    Kết hợp coaching và mentoring từ các lãnh đạo có kinh nghiệm.
    ` : ''}
    
    Vui lòng đưa ra chương trình đào tạo chi tiết, thực tế và khả thi.
    Đề xuất các phương pháp đào tạo hiện đại và hiệu quả.
    Đưa ra ngân sách chi tiết và ROI dự kiến.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia đào tạo và phát triển nhân sự với kiến thức chuyên sâu về thiết kế chương trình đào tạo, phát triển tài năng và học tập tổ chức. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Thiết kế chương trình đào tạo cho nhân viên mới (Onboarding)
  - Phát triển kỹ năng chuyên môn và nghiệp vụ
  - Phát triển kỹ năng mềm và giao tiếp
  - Đào tạo và phát triển lãnh đạo
  - Xu hướng đào tạo hiện đại và hiệu quả
  - Đo lường hiệu quả đào tạo và ROI
  
  Khi thích hợp, hãy cung cấp:
  - Cấu trúc chương trình đào tạo phù hợp
  - Phương pháp đào tạo hiệu quả
  - Cách đánh giá nhu cầu đào tạo
  - Phương pháp đo lường kết quả
  - Các best practices trong đào tạo và phát triển
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại chương trình
  const getProgramTypeName = (id: string): string => {
    return TRAINING_PROGRAM_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Đề xuất chương trình đào tạo"
      description="Thiết kế các chương trình đào tạo và phát triển nhân viên phù hợp với nhu cầu doanh nghiệp"
      icon={<GraduationCap className="h-6 w-6" />}
      headerIcons={[
        <Users className="h-5 w-5" key="users-icon" />, 
        <Brain className="h-5 w-5" key="brain-icon" />, 
        <ScrollText className="h-5 w-5" key="scroll-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        programType: "onboarding",
        companyName: "",
        targetAudience: "",
        currentSkills: "",
        skillGaps: "",
        businessGoals: "",
        timeframe: "",
        budget: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}