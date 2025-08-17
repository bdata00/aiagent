import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { Building, Warehouse, CalendarCheck, ClipboardList, SquareStack } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại quản lý cơ sở vật chất
const FACILITY_TYPES = [
  {
    id: "inventory",
    name: "Quản lý tài sản",
    description: "Quản lý tài sản và thiết bị công ty"
  },
  {
    id: "maintenance",
    name: "Bảo trì",
    description: "Lịch trình và quản lý bảo trì thiết bị"
  },
  {
    id: "space",
    name: "Không gian",
    description: "Quản lý không gian làm việc và văn phòng"
  },
  {
    id: "procurement",
    name: "Mua sắm",
    description: "Quản lý quy trình mua sắm và cung ứng"
  }
];

// Form schema
const formSchema = z.object({
  facilityType: z.string({
    required_error: "Vui lòng chọn loại quản lý"
  }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  companyInfo: z.string().min(1, { message: "Vui lòng nhập thông tin công ty" }),
  currentSystem: z.string().min(1, { message: "Vui lòng mô tả hệ thống hiện tại" }),
  facilitySize: z.string().min(1, { message: "Vui lòng mô tả quy mô cơ sở vật chất" }),
  requirementDetails: z.string().min(1, { message: "Vui lòng mô tả yêu cầu chi tiết" }),
  budget: z.string().optional(),
  additionalInfo: z.string().optional(),
  attachedFile: z.string().optional(),
});

export default function FacilityManagement() {
  const [activeTab, setActiveTab] = useState("inventory");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="facilityType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại quản lý</FormLabel>
            <Tabs 
              defaultValue="inventory" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {FACILITY_TYPES.map(type => (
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
              {FACILITY_TYPES.find(type => type.id === activeTab)?.description}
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
                placeholder="Mô tả chi tiết về công ty, ngành nghề, quy mô" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="currentSystem"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Hệ thống hiện tại</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả hệ thống quản lý hiện tại" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="facilitySize"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Quy mô cơ sở vật chất</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả quy mô cơ sở vật chất, số lượng thiết bị, văn phòng..." 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="requirementDetails"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Yêu cầu chi tiết</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết yêu cầu về hệ thống quản lý cơ sở vật chất" 
                {...field} 
                rows={3}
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
            <FormLabel>Ngân sách (nếu có)</FormLabel>
            <FormControl>
              <Input 
                placeholder="Ngân sách dự kiến cho hệ thống" 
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
                placeholder="Các thông tin bổ sung khác" 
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
    const facilityTypeName = getFacilityTypeName(values.facilityType);
    
    return `Hãy thiết kế giải pháp ${facilityTypeName} dựa trên thông tin sau:
    
    Tên công ty: ${values.companyName}
    
    Thông tin công ty:
    ${values.companyInfo}
    
    Hệ thống hiện tại:
    ${values.currentSystem}
    
    Quy mô cơ sở vật chất:
    ${values.facilitySize}
    
    Yêu cầu chi tiết:
    ${values.requirementDetails}
    
    ${values.budget ? `Ngân sách: ${values.budget}` : ''}
    
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}

    ${fileContent ? `Dữ liệu từ tài liệu đính kèm:
    ${fileContent}` : ''}
    
    ${values.facilityType === 'inventory' ? `
    Hãy thiết kế hệ thống quản lý tài sản, bao gồm:
    1. Tổng quan về hệ thống quản lý tài sản
    2. Cấu trúc quản lý tài sản:
       - Phân loại và danh mục tài sản
       - Hệ thống mã tài sản
       - Thông tin theo dõi cho mỗi tài sản
    3. Quy trình quản lý tài sản:
       - Quy trình nhập tài sản mới
       - Quy trình phân bổ và thu hồi
       - Quy trình kiểm kê định kỳ
       - Quy trình báo hỏng và thanh lý
    4. Vai trò và trách nhiệm:
       - Người quản lý tài sản
       - Người sử dụng tài sản
       - Quản lý cấp cao
    5. Công cụ và phần mềm:
       - Đề xuất phần mềm quản lý tài sản
       - Tính năng chính cần có
       - Tích hợp với hệ thống hiện tại
    6. Báo cáo và phân tích:
       - Báo cáo tài sản định kỳ
       - Phân tích sử dụng và chi phí
       - KPIs theo dõi hiệu quả
    7. Lộ trình triển khai:
       - Các bước triển khai
       - Thời gian dự kiến
       - Nguồn lực cần thiết
    8. Chi phí và ROI:
       - Chi phí triển khai
       - Lợi ích dự kiến
       - Thời gian hoàn vốn
    
    Cung cấp giải pháp thực tế, phù hợp với quy mô và ngân sách của công ty.
    ` : ''}
    
    ${values.facilityType === 'maintenance' ? `
    Hãy thiết kế hệ thống quản lý bảo trì, bao gồm:
    1. Tổng quan về hệ thống quản lý bảo trì
    2. Phân loại bảo trì:
       - Bảo trì phòng ngừa
       - Bảo trì dự đoán
       - Bảo trì khắc phục
    3. Quy trình bảo trì:
       - Lập kế hoạch bảo trì
       - Thực hiện bảo trì
       - Ghi nhận và báo cáo
       - Đánh giá hiệu quả
    4. Lịch trình bảo trì:
       - Bảo trì hàng ngày/tuần
       - Bảo trì hàng tháng/quý
       - Bảo trì hàng năm
    5. Quản lý nhà cung cấp dịch vụ:
       - Tiêu chí lựa chọn
       - Hợp đồng và thanh toán
    6. Công cụ và phần mềm:
       - Đề xuất phần mềm CMMS
       - Tính năng chính cần có
       - Mobile app cho nhân viên kỹ thuật
    7. KPIs và đo lường hiệu quả:
       - Thời gian trung bình giữa các lần hỏng
       - Thời gian phản hồi và khắc phục
       - Chi phí bảo trì
    8. Lộ trình triển khai:
       - Các bước triển khai
       - Đào tạo nhân viên
       - Đánh giá và cải tiến
    
    Cung cấp giải pháp thực tế, phù hợp với loại thiết bị và quy mô của công ty.
    ` : ''}
    
    ${values.facilityType === 'space' ? `
    Hãy thiết kế hệ thống quản lý không gian làm việc, bao gồm:
    1. Tổng quan về quản lý không gian làm việc
    2. Phân tích nhu cầu không gian:
       - Khảo sát nhu cầu các phòng ban
       - Tiêu chuẩn diện tích cho mỗi vị trí
       - Yêu cầu đặc biệt (phòng họp, phòng riêng tư)
    3. Thiết kế bố trí không gian:
       - Layout tối ưu
       - Ergonomics và tiện nghi
       - Không gian linh hoạt vs cố định
    4. Hệ thống đặt chỗ và lịch sử dụng:
       - Đặt phòng họp
       - Hot-desking (nếu áp dụng)
       - Theo dõi tỷ lệ sử dụng
    5. Quản lý cơ sở vật chất tòa nhà:
       - Hệ thống điều hòa, chiếu sáng
       - An ninh và an toàn
       - Vệ sinh và bảo dưỡng
    6. Công cụ và phần mềm:
       - Phần mềm quản lý không gian
       - Bản đồ tương tác
       - Mobile app cho người dùng
    7. KPIs và đo lường hiệu quả:
       - Tỷ lệ sử dụng không gian
       - Mức độ hài lòng của nhân viên
       - Chi phí trên mỗi chỗ ngồi
    8. Lộ trình triển khai:
       - Các bước triển khai
       - Thời gian và nguồn lực
       - Đào tạo người dùng
    
    Cung cấp giải pháp thực tế, phù hợp với văn hóa và nhu cầu của công ty.
    ` : ''}
    
    ${values.facilityType === 'procurement' ? `
    Hãy thiết kế hệ thống quản lý mua sắm, bao gồm:
    1. Tổng quan về hệ thống quản lý mua sắm
    2. Quy trình mua sắm end-to-end:
       - Yêu cầu mua sắm
       - Phê duyệt yêu cầu
       - Lựa chọn nhà cung cấp
       - Đặt hàng
       - Tiếp nhận và kiểm tra
       - Thanh toán
    3. Thẩm quyền phê duyệt:
       - Ma trận phê duyệt theo giá trị
       - Quy trình xét duyệt
       - Quy trình ngoại lệ
    4. Quản lý nhà cung cấp:
       - Tiêu chí đánh giá và lựa chọn
       - Đánh giá định kỳ
       - Phát triển quan hệ dài hạn
    5. Công cụ và phần mềm:
       - Hệ thống quản lý mua sắm
       - Tích hợp với hệ thống kế toán
       - Theo dõi và báo cáo
    6. Kiểm soát và tuân thủ:
       - Kiểm soát ngân sách
       - Ngăn ngừa gian lận
       - Tuân thủ quy định
    7. KPIs và đo lường hiệu quả:
       - Thời gian xử lý
       - Tiết kiệm chi phí
       - Chất lượng sản phẩm/dịch vụ
    8. Lộ trình triển khai:
       - Các bước triển khai
       - Đào tạo nhân viên
       - Đánh giá và cải tiến
    
    Cung cấp giải pháp thực tế, phù hợp với quy mô và loại hình của công ty.
    ` : ''}
    
    Vui lòng thiết kế giải pháp chi tiết, cụ thể và có thể triển khai được.
    Mô tả rõ ràng các bước triển khai và nguồn lực cần thiết.
    Đề xuất các phần mềm hoặc công cụ phù hợp với quy mô công ty.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia quản lý cơ sở vật chất (Facility Management) với kiến thức chuyên sâu về quản lý tài sản, bảo trì, quản lý không gian làm việc và quy trình mua sắm. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Hệ thống quản lý tài sản và thiết bị
  - Quy trình bảo trì phòng ngừa và khắc phục
  - Thiết kế và tối ưu hóa không gian làm việc
  - Quy trình mua sắm và quản lý nhà cung cấp
  - Phần mềm và công cụ quản lý cơ sở vật chất
  
  Khi thích hợp, hãy cung cấp:
  - Quy trình và hệ thống quản lý hiệu quả
  - Best practices trong quản lý cơ sở vật chất
  - Gợi ý về phần mềm và công cụ phù hợp
  - Lưu ý về tiết kiệm chi phí và tối ưu hóa
  - Các tiêu chuẩn và quy định liên quan
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại quản lý
  const getFacilityTypeName = (id: string): string => {
    return FACILITY_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Quản lý cơ sở vật chất"
      description="Thiết kế hệ thống quản lý cơ sở vật chất hiệu quả cho doanh nghiệp"
      icon={<Warehouse className="h-6 w-6" />}
      headerIcons={[
        <Building className="h-5 w-5" key="building-icon" />, 
        <CalendarCheck className="h-5 w-5" key="calendar-icon" />, 
        <SquareStack className="h-5 w-5" key="stack-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        facilityType: "inventory",
        companyName: "",
        companyInfo: "",
        currentSystem: "",
        facilitySize: "",
        requirementDetails: "",
        budget: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}