import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { Users, LineChart, PieChart, Map } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại phân tích hành vi
const BEHAVIOR_ANALYSIS_TYPES = [
  {
    id: "general",
    name: "Tổng quan",
    description: "Phân tích tổng quan về hành vi người dùng"
  },
  {
    id: "journey",
    name: "Hành trình",
    description: "Phân tích hành trình người dùng"
  },
  {
    id: "conversion",
    name: "Chuyển đổi",
    description: "Phân tích quá trình chuyển đổi"
  },
  {
    id: "retention",
    name: "Giữ chân",
    description: "Phân tích việc giữ chân người dùng"
  }
];

// Form schema
const formSchema = z.object({
  analysisType: z.string({
    required_error: "Vui lòng chọn loại phân tích"
  }),
  projectName: z.string().min(1, { message: "Vui lòng nhập tên dự án" }),
  projectDescription: z.string().min(1, { message: "Vui lòng nhập mô tả dự án" }),
  targetAudience: z.string().min(1, { message: "Vui lòng nhập đối tượng người dùng" }),
  businessGoals: z.string().min(1, { message: "Vui lòng nhập mục tiêu kinh doanh" }),
  dataSource: z.string().min(1, { message: "Vui lòng nhập nguồn dữ liệu" }),
  timeframe: z.string().min(1, { message: "Vui lòng nhập khung thời gian" }),
  keyUserActions: z.string().min(1, { message: "Vui lòng nhập các hành động người dùng chính" }),
  userPains: z.string().optional(),
  additionalInfo: z.string().optional(),
});

export default function UserBehavior() {
  const [activeTab, setActiveTab] = useState("general");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="analysisType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại phân tích</FormLabel>
            <Tabs 
              defaultValue="general" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {BEHAVIOR_ANALYSIS_TYPES.map(type => (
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
              {BEHAVIOR_ANALYSIS_TYPES.find(type => type.id === activeTab)?.description}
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
        name="targetAudience"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Đối tượng người dùng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả đối tượng người dùng mục tiêu" 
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
                placeholder="Mô tả các mục tiêu kinh doanh chính" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="dataSource"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nguồn dữ liệu</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả nguồn dữ liệu phân tích" 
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
                placeholder="Ví dụ: 3 tháng gần đây, năm 2023..." 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="keyUserActions"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Hành động người dùng chính</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê các hành động chính của người dùng cần phân tích" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="userPains"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Điểm đau của người dùng (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả các vấn đề hoặc thách thức mà người dùng đang gặp phải" 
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
    const analysisTypeName = getAnalysisTypeName(values.analysisType);
    
    return `Hãy thực hiện phân tích hành vi người dùng (${analysisTypeName}) cho:
    
    Tên dự án: ${values.projectName}
    
    Mô tả dự án:
    ${values.projectDescription}
    
    Đối tượng người dùng:
    ${values.targetAudience}
    
    Mục tiêu kinh doanh:
    ${values.businessGoals}
    
    Nguồn dữ liệu:
    ${values.dataSource}
    
    Khung thời gian: ${values.timeframe}
    
    Hành động người dùng chính:
    ${values.keyUserActions}
    
    ${values.userPains ? `Điểm đau của người dùng: ${values.userPains}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    
    ${values.analysisType === 'general' ? `
    Hãy thực hiện phân tích tổng quan về hành vi người dùng, bao gồm:
    1. Tóm tắt hành vi người dùng chính
    2. Phân tích nhân khẩu học và phân khúc người dùng
    3. Phân tích mẫu tương tác và hành vi
    4. Xác định các điểm đau và rào cản
    5. Đánh giá sự hài lòng và mức độ tương tác
    6. Phân tích tỷ lệ chuyển đổi và từ bỏ
    7. Đề xuất cải thiện trải nghiệm người dùng
    8. Dự đoán xu hướng hành vi trong tương lai
    ` : ''}
    
    ${values.analysisType === 'journey' ? `
    Hãy thực hiện phân tích hành trình người dùng, bao gồm:
    1. Mô tả chi tiết hành trình người dùng từ đầu đến cuối
    2. Phân tích các điểm tiếp xúc (touchpoints) chính
    3. Xác định các giai đoạn trong hành trình
    4. Phân tích điểm đau và rào cản trong từng giai đoạn
    5. Đánh giá thời gian và nỗ lực người dùng tại mỗi giai đoạn
    6. Phân tích điểm rời bỏ (drop-off points)
    7. Đề xuất cải thiện luồng người dùng
    8. Phân tích hành trình theo phân khúc người dùng khác nhau
    ` : ''}
    
    ${values.analysisType === 'conversion' ? `
    Hãy thực hiện phân tích quá trình chuyển đổi, bao gồm:
    1. Phân tích tỷ lệ chuyển đổi tổng thể
    2. Phân tích phễu chuyển đổi (conversion funnel)
    3. Xác định các điểm rơi (drop-off points) chính
    4. Phân tích các yếu tố ảnh hưởng đến chuyển đổi
    5. So sánh hiệu suất chuyển đổi theo phân khúc người dùng
    6. Phân tích thời gian để chuyển đổi
    7. Đề xuất A/B testing và thử nghiệm
    8. Chiến lược tối ưu hóa tỷ lệ chuyển đổi
    ` : ''}
    
    ${values.analysisType === 'retention' ? `
    Hãy thực hiện phân tích việc giữ chân người dùng, bao gồm:
    1. Phân tích tỷ lệ giữ chân người dùng
    2. Phân tích các cohort (phân tích theo nhóm)
    3. Xác định các yếu tố ảnh hưởng đến giữ chân người dùng
    4. Phân tích hành vi của người dùng trung thành
    5. Phân tích nguyên nhân rời bỏ
    6. Chiến lược giữ chân người dùng
    7. Phân tích giá trị vòng đời khách hàng (CLV)
    8. Các chiến lược tái kích hoạt người dùng không hoạt động
    ` : ''}
    
    Vui lòng sử dụng kiến thức chuyên sâu về UX/UI và phân tích hành vi người dùng.
    Cung cấp số liệu và ví dụ cụ thể khi có thể.
    Cung cấp đề xuất thực tế để cải thiện trải nghiệm người dùng.
    Viết bằng tiếng Việt, rõ ràng và chuyên nghiệp.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia phân tích hành vi người dùng (User Behavior Analysis) với kiến thức chuyên sâu về phân tích hành vi, nghiên cứu UX, và chuyển đổi. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Phân tích hành vi người dùng
  - Hành trình khách hàng (Customer Journey)
  - Phân tích chuyển đổi (Conversion Analysis)
  - Phân tích giữ chân khách hàng (Retention Analysis)
  - UX Research và thiết kế
  - Phân tích dữ liệu hành vi
  
  Khi thích hợp, hãy cung cấp:
  - Các phương pháp phân tích phù hợp
  - Các loại dữ liệu cần thu thập
  - Công cụ phân tích hành vi người dùng
  - Đề xuất thực tế để cải thiện trải nghiệm người dùng
  - Cách thức đo lường và theo dõi hành vi
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại phân tích
  const getAnalysisTypeName = (id: string): string => {
    return BEHAVIOR_ANALYSIS_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Phân tích hành vi người dùng"
      description="Phân tích sâu về hành vi, nhu cầu và mẫu tương tác của người dùng"
      icon={<Users className="h-6 w-6" />}
      headerIcons={[
        <LineChart className="h-5 w-5" key="line-chart-icon" />, 
        <PieChart className="h-5 w-5" key="pie-chart-icon" />, 
        <Map className="h-5 w-5" key="map-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        analysisType: "general",
        projectName: "",
        projectDescription: "",
        targetAudience: "",
        businessGoals: "",
        dataSource: "",
        timeframe: "",
        keyUserActions: "",
        userPains: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}