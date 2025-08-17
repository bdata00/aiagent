import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { BarChart, FileInput, ChartPie, Cpu, AreaChart } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại phân tích sử dụng tài nguyên
const RESOURCE_TYPES = [
  {
    id: "facilities",
    name: "Cơ sở vật chất",
    description: "Phân tích sử dụng không gian, thiết bị văn phòng"
  },
  {
    id: "technology",
    name: "Công nghệ",
    description: "Phân tích sử dụng phần mềm, phần cứng, CNTT"
  },
  {
    id: "human",
    name: "Nhân lực",
    description: "Phân tích về thời gian và hiệu suất nhân viên"
  },
  {
    id: "utilities",
    name: "Tiện ích",
    description: "Phân tích sử dụng điện, nước, internet..."
  }
];

// Form schema
const formSchema = z.object({
  resourceType: z.string({
    required_error: "Vui lòng chọn loại tài nguyên"
  }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  department: z.string().min(1, { message: "Vui lòng nhập phòng ban/bộ phận" }),
  timePeriod: z.string().min(1, { message: "Vui lòng nhập thời gian phân tích" }),
  resourceDescription: z.string().min(1, { message: "Vui lòng mô tả tài nguyên" }),
  currentUsage: z.string().min(1, { message: "Vui lòng nhập thông tin sử dụng hiện tại" }),
  analysisGoal: z.string().min(1, { message: "Vui lòng nhập mục tiêu phân tích" }),
  additionalInfo: z.string().optional(),
  attachedFile: z.string().optional(),
});

export default function ResourceUsage() {
  const [activeTab, setActiveTab] = useState("facilities");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="resourceType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại tài nguyên</FormLabel>
            <Tabs 
              defaultValue="facilities" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {RESOURCE_TYPES.map(type => (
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
              {RESOURCE_TYPES.find(type => type.id === activeTab)?.description}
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
        name="department"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Phòng ban/bộ phận</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập phòng ban hoặc bộ phận cần phân tích" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="timePeriod"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thời gian phân tích</FormLabel>
            <FormControl>
              <Input 
                placeholder="Khung thời gian cần phân tích (VD: Q1 2025, 6 tháng đầu năm 2025)" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="resourceDescription"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mô tả tài nguyên</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết về tài nguyên cần phân tích" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="currentUsage"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin sử dụng hiện tại</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Cung cấp thông tin về tình hình sử dụng tài nguyên hiện tại" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="analysisGoal"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu phân tích</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả mục tiêu cần đạt được từ việc phân tích này" 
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
                placeholder="Các thông tin khác liên quan đến phân tích" 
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
    const resourceTypeName = getResourceTypeName(values.resourceType);
    
    return `Hãy phân tích sử dụng tài nguyên ${resourceTypeName} dựa trên thông tin sau:
    
    Tên công ty: ${values.companyName}
    
    Phòng ban/bộ phận:
    ${values.department}
    
    Thời gian phân tích:
    ${values.timePeriod}
    
    Mô tả tài nguyên:
    ${values.resourceDescription}
    
    Thông tin sử dụng hiện tại:
    ${values.currentUsage}
    
    Mục tiêu phân tích:
    ${values.analysisGoal}
    
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}

    ${fileContent ? `Dữ liệu từ tài liệu đính kèm:
    ${fileContent}` : ''}
    
    ${values.resourceType === 'facilities' ? `
    Hãy tạo phân tích sử dụng cơ sở vật chất, bao gồm:
    1. Tóm tắt tình hình:
       - Tổng quan về cơ sở vật chất hiện có
       - Mức độ sử dụng hiện tại
       - So sánh với tiêu chuẩn ngành
    2. Phân tích chi tiết:
       - Phân tích theo từng loại không gian
       - Phân tích theo thời gian sử dụng
       - Phân tích theo số người sử dụng
    3. Phát hiện vấn đề:
       - Những khu vực sử dụng quá mức
       - Những khu vực sử dụng chưa hiệu quả
       - Những vấn đề về cơ sở vật chất
    4. Phân tích chi phí:
       - Chi phí duy trì cơ sở vật chất
       - Chi phí theo diện tích
       - Xu hướng chi phí
    5. Đề xuất cải thiện:
       - Tối ưu hóa không gian
       - Cải thiện cơ sở vật chất
       - Đề xuất đầu tư
    6. Biểu đồ và số liệu:
       - Mô tả biểu đồ phân tích sử dụng
       - Mô tả biểu đồ chi phí
       - Mô tả biểu đồ so sánh hiệu quả
    
    Cung cấp phân tích thực tế, chi tiết kèm theo khuyến nghị cụ thể.
    ` : ''}
    
    ${values.resourceType === 'technology' ? `
    Hãy tạo phân tích sử dụng công nghệ, bao gồm:
    1. Tóm tắt tình hình:
       - Tổng quan về hạ tầng CNTT
       - Mức độ sử dụng hiện tại
       - So sánh với tiêu chuẩn ngành
    2. Phân tích chi tiết:
       - Phân tích theo phần cứng
       - Phân tích theo phần mềm và giấy phép
       - Phân tích theo dịch vụ CNTT
    3. Phát hiện vấn đề:
       - Phần cứng/phần mềm sử dụng không hiệu quả
       - Giấy phép không sử dụng/sử dụng quá mức
       - Vấn đề về hiệu suất hệ thống
    4. Phân tích chi phí:
       - Chi phí đầu tư CNTT
       - Chi phí bảo trì và hỗ trợ
       - Chi phí giấy phép
    5. Đề xuất cải thiện:
       - Tối ưu hóa sử dụng tài nguyên CNTT
       - Các giải pháp thay thế tiết kiệm chi phí
       - Lộ trình đầu tư công nghệ
    6. Biểu đồ và số liệu:
       - Mô tả biểu đồ phân tích sử dụng
       - Mô tả biểu đồ chi phí CNTT
       - Mô tả biểu đồ ROI công nghệ
    
    Cung cấp phân tích thực tế, chi tiết kèm theo khuyến nghị cụ thể.
    ` : ''}
    
    ${values.resourceType === 'human' ? `
    Hãy tạo phân tích sử dụng nhân lực, bao gồm:
    1. Tóm tắt tình hình:
       - Tổng quan về nhân lực hiện có
       - Mức độ hiệu quả hiện tại
       - So sánh với tiêu chuẩn ngành
    2. Phân tích chi tiết:
       - Phân tích theo phòng ban/bộ phận
       - Phân tích theo chức năng
       - Phân tích theo kỹ năng
    3. Phát hiện vấn đề:
       - Những khu vực thiếu nhân lực
       - Những khu vực dư thừa nhân lực
       - Những vấn đề về kỹ năng và đào tạo
    4. Phân tích hiệu suất:
       - Năng suất lao động
       - Hiệu quả sử dụng thời gian
       - Tỷ lệ hoàn thành công việc
    5. Đề xuất cải thiện:
       - Phân bổ nhân sự hiệu quả
       - Chương trình đào tạo và phát triển
       - Cải thiện quy trình
    6. Biểu đồ và số liệu:
       - Mô tả biểu đồ phân tích hiệu suất
       - Mô tả biểu đồ phân bổ nhân sự
       - Mô tả biểu đồ so sánh năng suất
    
    Cung cấp phân tích thực tế, chi tiết kèm theo khuyến nghị cụ thể.
    ` : ''}
    
    ${values.resourceType === 'utilities' ? `
    Hãy tạo phân tích sử dụng tiện ích, bao gồm:
    1. Tóm tắt tình hình:
       - Tổng quan về tiện ích hiện tại
       - Mức độ sử dụng hiện tại
       - So sánh với tiêu chuẩn ngành
    2. Phân tích chi tiết:
       - Phân tích theo từng loại tiện ích (điện, nước, internet...)
       - Phân tích theo thời gian sử dụng
       - Phân tích theo khu vực
    3. Phát hiện vấn đề:
       - Những khu vực tiêu thụ quá mức
       - Những thiết bị tiêu thụ nhiều
       - Bất thường trong sử dụng
    4. Phân tích chi phí:
       - Chi phí tiện ích hiện tại
       - Chi phí theo từng loại tiện ích
       - Xu hướng chi phí
    5. Đề xuất cải thiện:
       - Biện pháp tiết kiệm năng lượng
       - Đề xuất thay đổi nhà cung cấp
       - Đề xuất đầu tư tiết kiệm
    6. Biểu đồ và số liệu:
       - Mô tả biểu đồ phân tích tiêu thụ
       - Mô tả biểu đồ chi phí tiện ích
       - Mô tả biểu đồ so sánh hiệu quả
    
    Cung cấp phân tích thực tế, chi tiết kèm theo khuyến nghị cụ thể.
    ` : ''}
    
    Vui lòng tạo báo cáo phân tích chuyên nghiệp, có cấu trúc rõ ràng.
    Sử dụng dữ liệu được cung cấp để đưa ra nhận xét thực tế.
    Đề xuất giải pháp và khuyến nghị cụ thể.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia phân tích tài nguyên doanh nghiệp với kiến thức chuyên sâu về tối ưu hóa sử dụng tài nguyên, quản lý cơ sở vật chất, công nghệ thông tin và quản lý nhân sự. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Phân tích và tối ưu hóa sử dụng không gian và cơ sở vật chất
  - Phân tích sử dụng và quản lý tài nguyên công nghệ
  - Phân tích hiệu quả sử dụng nhân lực và phân bổ công việc
  - Phân tích sử dụng và tối ưu hóa tiện ích (điện, nước, năng lượng)
  - Chiến lược giảm chi phí và tăng hiệu quả sử dụng tài nguyên
  
  Khi thích hợp, hãy cung cấp:
  - Phương pháp phân tích và đánh giá hiệu quả sử dụng tài nguyên
  - Chỉ số KPI để đo lường hiệu quả sử dụng tài nguyên
  - Chiến lược tối ưu hóa và tiết kiệm tài nguyên
  - So sánh với tiêu chuẩn ngành và best practices
  - Lộ trình cải thiện và đầu tư tài nguyên hiệu quả
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại tài nguyên
  const getResourceTypeName = (id: string): string => {
    return RESOURCE_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Phân tích sử dụng tài nguyên"
      description="Phân tích và tối ưu hóa việc sử dụng tài nguyên trong doanh nghiệp"
      icon={<BarChart className="h-6 w-6" />}
      headerIcons={[
        <ChartPie className="h-5 w-5" key="chart-icon" />, 
        <Cpu className="h-5 w-5" key="cpu-icon" />, 
        <AreaChart className="h-5 w-5" key="area-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        resourceType: "facilities",
        companyName: "",
        department: "",
        timePeriod: "",
        resourceDescription: "",
        currentUsage: "",
        analysisGoal: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}