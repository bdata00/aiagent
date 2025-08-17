import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { CalendarClock, CheckSquare, Users2, BellRing, AlarmClock } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại nhắc nhở công việc
const REMINDER_TYPES = [
  {
    id: "personal",
    name: "Cá nhân",
    description: "Nhắc nhở công việc cho cá nhân"
  },
  {
    id: "team",
    name: "Nhóm",
    description: "Nhắc nhở công việc cho nhóm"
  },
  {
    id: "project",
    name: "Dự án",
    description: "Nhắc nhở các mốc dự án quan trọng"
  },
  {
    id: "recurring",
    name: "Định kỳ",
    description: "Nhắc nhở công việc định kỳ"
  }
];

// Form schema
const formSchema = z.object({
  reminderType: z.string({
    required_error: "Vui lòng chọn loại nhắc nhở"
  }),
  taskTitle: z.string().min(1, { message: "Vui lòng nhập tiêu đề công việc" }),
  taskDescription: z.string().min(1, { message: "Vui lòng mô tả công việc" }),
  recipients: z.string().min(1, { message: "Vui lòng nhập người nhận" }),
  dueDate: z.string().min(1, { message: "Vui lòng nhập thời hạn" }),
  priority: z.string().min(1, { message: "Vui lòng chọn mức độ ưu tiên" }),
  reminderSettings: z.string().min(1, { message: "Vui lòng nhập cài đặt nhắc nhở" }),
  additionalInfo: z.string().optional(),
  attachedFile: z.string().optional(),
});

export default function TaskReminders() {
  const [activeTab, setActiveTab] = useState("personal");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="reminderType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại nhắc nhở</FormLabel>
            <Tabs 
              defaultValue="personal" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {REMINDER_TYPES.map(type => (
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
              {REMINDER_TYPES.find(type => type.id === activeTab)?.description}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="taskTitle"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tiêu đề công việc</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập tiêu đề công việc" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="taskDescription"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mô tả công việc</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết về công việc cần thực hiện" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="recipients"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Người nhận</FormLabel>
            <FormControl>
              <Input 
                placeholder="Tên người hoặc nhóm người nhận thông báo" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="dueDate"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thời hạn</FormLabel>
            <FormControl>
              <Input 
                placeholder="Thời hạn hoàn thành công việc (VD: 15/05/2025 17:00)" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="priority"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mức độ ưu tiên</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn mức độ ưu tiên" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="low">Thấp</SelectItem>
                <SelectItem value="medium">Trung bình</SelectItem>
                <SelectItem value="high">Cao</SelectItem>
                <SelectItem value="urgent">Khẩn cấp</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="reminderSettings"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Cài đặt nhắc nhở</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Thời gian, tần suất nhắc nhở (VD: 1 ngày trước, 3 tiếng trước, nhắc lại mỗi giờ)" 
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
            <FormLabel>Thông tin bổ sung (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các thông tin khác liên quan đến công việc" 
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
  const generatePrompt = (values: any, fileContent?: string) => {
    const reminderTypeName = getReminderTypeName(values.reminderType);
    
    return `Hãy tạo nhắc nhở ${reminderTypeName} dựa trên thông tin sau:
    
    Tiêu đề công việc: ${values.taskTitle}
    
    Mô tả công việc:
    ${values.taskDescription}
    
    Người nhận:
    ${values.recipients}
    
    Thời hạn:
    ${values.dueDate}
    
    Mức độ ưu tiên:
    ${values.priority}
    
    Cài đặt nhắc nhở:
    ${values.reminderSettings}
    
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}

    ${fileContent ? `Dữ liệu từ tài liệu đính kèm:
    ${fileContent}` : ''}
    
    ${values.reminderType === 'personal' ? `
    Hãy tạo nhắc nhở công việc cá nhân, bao gồm:
    1. Thông báo nhắc nhở:
       - Thông báo chính thức
       - Thông báo thân thiện
    2. Thông tin chi tiết công việc:
       - Tiêu đề và mô tả
       - Thời hạn và mức độ ưu tiên
       - Các bước cần thực hiện
       - Kết quả mong đợi
    3. Lịch trình nhắc nhở:
       - Thời gian nhắc trước thời hạn
       - Tần suất nhắc lại
    4. Lời khuyên hoàn thành công việc:
       - Cách tổ chức thời gian
       - Phương pháp làm việc hiệu quả
       - Tài nguyên hỗ trợ
    5. Các mẫu thông báo:
       - Mẫu email/tin nhắn ban đầu
       - Mẫu email/tin nhắn nhắc lại
       - Mẫu email/tin nhắn gấp
    
    Tạo nội dung nhắc nhở cá nhân hóa, thân thiện và động viên.
    ` : ''}
    
    ${values.reminderType === 'team' ? `
    Hãy tạo nhắc nhở công việc cho nhóm, bao gồm:
    1. Thông báo nhắc nhở nhóm:
       - Thông báo chính thức cho nhóm
       - Thông báo phân công nhiệm vụ
    2. Thông tin chi tiết công việc nhóm:
       - Mục tiêu chung của nhóm
       - Nhiệm vụ cụ thể cho từng thành viên
       - Thời hạn và mức độ ưu tiên
       - Kết quả mong đợi
    3. Lịch trình họp và cập nhật:
       - Thời gian báo cáo tiến độ
       - Kênh liên lạc và cộng tác
    4. Kế hoạch triển khai:
       - Cách theo dõi tiến độ
       - Quy trình phối hợp
       - Quy trình giải quyết vấn đề
    5. Các mẫu thông báo:
       - Mẫu thông báo ban đầu
       - Mẫu thông báo tiến độ
       - Mẫu thông báo gấp
    
    Tạo nội dung nhắc nhở chuyên nghiệp, rõ ràng về trách nhiệm và cộng tác.
    ` : ''}
    
    ${values.reminderType === 'project' ? `
    Hãy tạo nhắc nhở cho dự án, bao gồm:
    1. Thông báo mốc dự án:
       - Thông báo chính thức
       - Tóm tắt trạng thái dự án
    2. Thông tin chi tiết mốc dự án:
       - Mốc quan trọng và thời hạn
       - Các công việc liên quan
       - Tác động đến tiến độ dự án
    3. Danh sách kiểm tra hoàn thành:
       - Các điểm cần hoàn thành
       - Các bên liên quan
       - Tài liệu/kết quả cần giao nộp
    4. Kế hoạch hành động:
       - Các hành động cần thiết
       - Người chịu trách nhiệm
       - Tài nguyên cần thiết
    5. Các mẫu thông báo:
       - Mẫu thông báo trước mốc
       - Mẫu thông báo ngay mốc
       - Mẫu thông báo quá mốc
    
    Tạo nội dung nhắc nhở chuyên nghiệp, tập trung vào mục tiêu dự án và tiến độ.
    ` : ''}
    
    ${values.reminderType === 'recurring' ? `
    Hãy tạo nhắc nhở công việc định kỳ, bao gồm:
    1. Lịch trình định kỳ:
       - Cấu hình chu kỳ (hàng ngày/tuần/tháng/quý)
       - Ngày và thời gian cụ thể
    2. Thông tin chi tiết công việc định kỳ:
       - Mô tả công việc định kỳ
       - Quy trình thực hiện
       - Người chịu trách nhiệm
    3. Quy trình và kiểm tra:
       - Quy trình chuẩn
       - Danh sách kiểm tra
       - Yêu cầu báo cáo
    4. Cơ chế tuân thủ:
       - Cách theo dõi hoàn thành
       - Xử lý ngoại lệ
       - Quy trình bàn giao khi vắng mặt
    5. Các mẫu thông báo định kỳ:
       - Mẫu thông báo tự động
       - Mẫu báo cáo hoàn thành
       - Mẫu báo cáo ngoại lệ
    
    Tạo nội dung nhắc nhở tự động, rõ ràng và dễ theo dõi.
    ` : ''}
    
    Vui lòng tạo nội dung nhắc nhở chi tiết, hiệu quả và thân thiện với người dùng.
    Đưa ra các lời nhắc nhở cụ thể và hữu ích.
    Tạo các mẫu thông báo có thể sử dụng ngay.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia về quản lý thời gian và công việc với kiến thức chuyên sâu về tạo nhắc nhở hiệu quả và lên kế hoạch công việc. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Hệ thống nhắc nhở và quản lý thời gian cá nhân
  - Công cụ lập kế hoạch và theo dõi tiến độ
  - Phương pháp quản lý dự án và cộng tác nhóm
  - Kỹ thuật ưu tiên công việc và giải quyết áp lực deadline
  - Tự động hóa và kỹ thuật nhắc nhở hiệu quả
  
  Khi thích hợp, hãy cung cấp:
  - Mẫu thông báo hoặc email nhắc nhở chuyên nghiệp
  - Cách thiết lập thông báo hiệu quả
  - Phương pháp quản lý thời gian và công việc
  - Cách trao đổi với các bên liên quan về tiến độ
  - Kỹ thuật đảm bảo tuân thủ deadline
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại nhắc nhở
  const getReminderTypeName = (id: string): string => {
    return REMINDER_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Nhắc nhở công việc"
      description="Tạo nhắc nhở công việc thông minh và hiệu quả với AI"
      icon={<CalendarClock className="h-6 w-6" />}
      headerIcons={[
        <BellRing className="h-5 w-5" key="bell-icon" />, 
        <CheckSquare className="h-5 w-5" key="check-icon" />, 
        <AlarmClock className="h-5 w-5" key="alarm-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        reminderType: "personal",
        taskTitle: "",
        taskDescription: "",
        recipients: "",
        dueDate: "",
        priority: "medium",
        reminderSettings: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}