import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { MessageCircle, FileQuestion, UserCircle, Book } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại chatbot HR
const HR_CHATBOT_TYPES = [
  {
    id: "policies",
    name: "Chính sách nhân sự",
    description: "Chatbot trả lời về chính sách và quy định HR"
  },
  {
    id: "benefits",
    name: "Phúc lợi & đãi ngộ",
    description: "Chatbot trả lời về phúc lợi và đãi ngộ"
  },
  {
    id: "procedures",
    name: "Quy trình HR",
    description: "Chatbot hỗ trợ quy trình và thủ tục HR"
  },
  {
    id: "onboarding",
    name: "Onboarding",
    description: "Chatbot hỗ trợ nhân viên mới"
  }
];

// Các loại tính cách chatbot
const PERSONALITY_TYPES = [
  { value: "professional", label: "Chuyên nghiệp" },
  { value: "friendly", label: "Thân thiện" },
  { value: "helpful", label: "Hỗ trợ tận tình" },
  { value: "concise", label: "Ngắn gọn, rõ ràng" }
];

// Form schema
const formSchema = z.object({
  chatbotType: z.string({
    required_error: "Vui lòng chọn loại chatbot"
  }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  companyInfo: z.string().min(1, { message: "Vui lòng nhập thông tin công ty" }),
  knowledgeBase: z.string().min(1, { message: "Vui lòng nhập nguồn kiến thức" }),
  targetUsers: z.string().min(1, { message: "Vui lòng nhập đối tượng người dùng" }),
  personalityType: z.string().min(1, { message: "Vui lòng chọn tính cách chatbot" }),
  keyQuestions: z.string().min(1, { message: "Vui lòng nhập các câu hỏi chính" }),
  limitations: z.string().optional(),
  additionalFeatures: z.string().optional(),
});

export default function HRChatbot() {
  const [activeTab, setActiveTab] = useState("policies");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="chatbotType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại chatbot</FormLabel>
            <Tabs 
              defaultValue="policies" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {HR_CHATBOT_TYPES.map(type => (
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
              {HR_CHATBOT_TYPES.find(type => type.id === activeTab)?.description}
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
                placeholder="Mô tả ngắn về công ty, quy mô, ngành nghề..." 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="knowledgeBase"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nguồn kiến thức</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả nguồn kiến thức cho chatbot (tài liệu nội bộ, chính sách...)" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="targetUsers"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Đối tượng người dùng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Đối tượng sử dụng chatbot (nhân viên, quản lý, nhân viên mới...)" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="personalityType"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tính cách chatbot</FormLabel>
            <Select 
              onValueChange={field.onChange} 
              defaultValue={field.value}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn tính cách chatbot" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {PERSONALITY_TYPES.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormDescription>
              Tính cách sẽ ảnh hưởng đến cách chatbot tương tác với người dùng
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="keyQuestions"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Các câu hỏi chính</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê các câu hỏi chính mà chatbot cần trả lời" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="limitations"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Hạn chế (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các giới hạn hoặc vấn đề chatbot không nên trả lời" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="additionalFeatures"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tính năng bổ sung (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các tính năng bổ sung mong muốn cho chatbot" 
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
    const chatbotTypeName = getChatbotTypeName(values.chatbotType);
    const personalityLabel = PERSONALITY_TYPES.find(t => t.value === values.personalityType)?.label || values.personalityType;
    
    return `Hãy thiết kế chatbot hỗ trợ nội bộ HR về ${chatbotTypeName} dựa trên thông tin sau:
    
    Tên công ty: ${values.companyName}
    
    Thông tin công ty:
    ${values.companyInfo}
    
    Nguồn kiến thức:
    ${values.knowledgeBase}
    
    Đối tượng người dùng:
    ${values.targetUsers}
    
    Tính cách chatbot: ${personalityLabel}
    
    Các câu hỏi chính:
    ${values.keyQuestions}
    
    ${values.limitations ? `Hạn chế: ${values.limitations}` : ''}
    ${values.additionalFeatures ? `Tính năng bổ sung: ${values.additionalFeatures}` : ''}
    
    ${values.chatbotType === 'policies' ? `
    Hãy thiết kế chatbot hỗ trợ về chính sách nhân sự, bao gồm:
    1. Mô tả tổng quan về chatbot
    2. Danh sách các chính sách và quy định cần hỗ trợ
    3. Thiết kế 20 câu hỏi và trả lời mẫu, chia theo các nhóm:
       - Các chính sách làm việc chung
       - Quy định về nghỉ phép và vắng mặt
       - Chính sách kỷ luật và tuân thủ
       - Quy định về bảo mật và đạo đức
       - Chính sách lương thưởng và đánh giá
    4. Thiết kế flow hội thoại cho các tình huống thường gặp
    5. Cách xử lý câu hỏi ngoài phạm vi
    6. Thiết kế escalation path khi cần chuyển đến HR thật
    7. Đề xuất quy trình cập nhật kiến thức cho chatbot
    8. Các chỉ số đo lường hiệu quả của chatbot
    
    Viết câu trả lời mẫu với phong cách phù hợp với tính cách đã chọn.
    ` : ''}
    
    ${values.chatbotType === 'benefits' ? `
    Hãy thiết kế chatbot hỗ trợ về phúc lợi và đãi ngộ, bao gồm:
    1. Mô tả tổng quan về chatbot
    2. Danh sách các loại phúc lợi cần cung cấp thông tin
    3. Thiết kế 20 câu hỏi và trả lời mẫu, chia theo các nhóm:
       - Bảo hiểm và chăm sóc sức khỏe
       - Chế độ nghỉ dưỡng và nghỉ lễ
       - Các chương trình phúc lợi đặc biệt
       - Đãi ngộ tài chính
       - Phúc lợi học tập và phát triển
    4. Thiết kế flow hội thoại cho các tình huống thường gặp
    5. Cách xử lý câu hỏi về trường hợp đặc biệt
    6. Kết nối với các hệ thống phúc lợi hiện có
    7. Tích hợp thông báo về phúc lợi mới
    8. Các chỉ số đo lường hiệu quả của chatbot
    
    Viết câu trả lời mẫu với phong cách phù hợp với tính cách đã chọn.
    ` : ''}
    
    ${values.chatbotType === 'procedures' ? `
    Hãy thiết kế chatbot hỗ trợ về quy trình và thủ tục HR, bao gồm:
    1. Mô tả tổng quan về chatbot
    2. Danh sách các quy trình và thủ tục cần hỗ trợ
    3. Thiết kế 20 câu hỏi và trả lời mẫu, chia theo các nhóm:
       - Quy trình tuyển dụng
       - Thủ tục nhân sự hàng ngày
       - Quy trình đánh giá và thăng tiến
       - Thủ tục nghỉ việc và chuyển công tác
       - Quy trình phản hồi và khiếu nại
    4. Thiết kế flow hội thoại với các bước quy trình chi tiết
    5. Tích hợp với các biểu mẫu và tài liệu liên quan
    6. Tính năng nhắc nhở và theo dõi tiến độ
    7. Tích hợp với hệ thống phê duyệt hiện tại
    8. Các chỉ số đo lường hiệu quả của chatbot
    
    Đảm bảo cung cấp hướng dẫn từng bước cho các thủ tục phức tạp.
    Viết câu trả lời mẫu với phong cách phù hợp với tính cách đã chọn.
    ` : ''}
    
    ${values.chatbotType === 'onboarding' ? `
    Hãy thiết kế chatbot hỗ trợ onboarding cho nhân viên mới, bao gồm:
    1. Mô tả tổng quan về chatbot
    2. Lộ trình onboarding tổng thể
    3. Thiết kế 20 câu hỏi và trả lời mẫu, chia theo các nhóm:
       - Ngày đầu tiên và tuần đầu tiên
       - Thông tin về đội nhóm và cấu trúc công ty
       - Các quy định và chính sách
       - Sử dụng hệ thống và công nghệ
       - Văn hóa công ty
       - Cơ sở vật chất và nguồn lực
    4. Thiết kế chương trình check-in định kỳ
    5. Gợi ý hành động và nhiệm vụ theo thời gian
    6. Khảo sát trải nghiệm onboarding
    7. Kết nối với người hướng dẫn và đồng nghiệp
    8. Các chỉ số đo lường hiệu quả của chatbot
    
    Viết câu trả lời mẫu với phong cách phù hợp với tính cách đã chọn.
    ` : ''}
    
    Vui lòng thiết kế chatbot chi tiết, phù hợp với môi trường doanh nghiệp Việt Nam.
    Đảm bảo ngôn ngữ giao tiếp phù hợp với tính cách chatbot đã được chọn.
    Tạo cả trải nghiệm người dùng và hướng dẫn kỹ thuật cơ bản cho việc triển khai.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia về HR và thiết kế chatbot với kiến thức chuyên sâu về các chính sách, quy trình, phúc lợi và onboarding trong môi trường doanh nghiệp Việt Nam. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Chính sách và quy định nhân sự
  - Phúc lợi và đãi ngộ cho nhân viên
  - Quy trình và thủ tục HR
  - Chương trình onboarding cho nhân viên mới
  - Thiết kế chatbot hỗ trợ HR
  - Best practices trong việc triển khai và quản lý chatbot HR
  
  Khi thích hợp, hãy cung cấp:
  - Cấu trúc và thiết kế chatbot phù hợp
  - Câu hỏi và câu trả lời mẫu
  - Luồng hội thoại cho các tình huống thường gặp
  - Cách đo lường hiệu quả của chatbot
  - Chiến lược triển khai và duy trì chatbot
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại chatbot
  const getChatbotTypeName = (id: string): string => {
    return HR_CHATBOT_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Chatbot hỗ trợ nội bộ HR"
      description="Thiết kế chatbot hỗ trợ tự động cho các vấn đề HR nội bộ"
      icon={<MessageCircle className="h-6 w-6" />}
      headerIcons={[
        <FileQuestion className="h-5 w-5" key="file-question-icon" />, 
        <UserCircle className="h-5 w-5" key="user-circle-icon" />, 
        <Book className="h-5 w-5" key="book-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        chatbotType: "policies",
        companyName: "",
        companyInfo: "",
        knowledgeBase: "",
        targetUsers: "",
        personalityType: "professional",
        keyQuestions: "",
        limitations: "",
        additionalFeatures: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}