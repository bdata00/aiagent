import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { BarChart, Workflow, Users, TrendingUp } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại phân tích dữ liệu nhân sự
const HR_ANALYTICS_TYPES = [
  {
    id: "workforce",
    name: "Phân tích nhân lực",
    description: "Phân tích cơ cấu nhân sự và biến động"
  },
  {
    id: "performance",
    name: "Hiệu suất nhân viên",
    description: "Phân tích hiệu suất và năng suất"
  },
  {
    id: "retention",
    name: "Giữ chân nhân viên",
    description: "Phân tích tỷ lệ nghỉ việc và các yếu tố ảnh hưởng"
  },
  {
    id: "recruitment",
    name: "Tuyển dụng",
    description: "Phân tích hiệu quả tuyển dụng"
  }
];

// Form schema
const formSchema = z.object({
  analysisType: z.string({
    required_error: "Vui lòng chọn loại phân tích"
  }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  companySize: z.string().min(1, { message: "Vui lòng chọn quy mô công ty" }),
  timeframe: z.string().min(1, { message: "Vui lòng nhập khung thời gian" }),
  departments: z.string().min(1, { message: "Vui lòng nhập thông tin phòng ban" }),
  dataDescription: z.string().min(1, { message: "Vui lòng mô tả dữ liệu có sẵn" }),
  businessContext: z.string().min(1, { message: "Vui lòng nhập bối cảnh kinh doanh" }),
  analyticsGoals: z.string().min(1, { message: "Vui lòng nhập mục tiêu phân tích" }),
  additionalInfo: z.string().optional(),
});

export default function HRAnalytics() {
  const [activeTab, setActiveTab] = useState("workforce");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="analysisType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại phân tích</FormLabel>
            <Tabs 
              defaultValue="workforce" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {HR_ANALYTICS_TYPES.map(type => (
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
              {HR_ANALYTICS_TYPES.find(type => type.id === activeTab)?.description}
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
        name="companySize"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Quy mô công ty</FormLabel>
            <Select 
              onValueChange={field.onChange} 
              defaultValue={field.value}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn quy mô" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="small">Nhỏ ({"<"} 50 nhân viên)</SelectItem>
                <SelectItem value="medium">Vừa (50-200 nhân viên)</SelectItem>
                <SelectItem value="large">Lớn (200-1000 nhân viên)</SelectItem>
                <SelectItem value="enterprise">Doanh nghiệp lớn ({">"}1000 nhân viên)</SelectItem>
              </SelectContent>
            </Select>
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
                placeholder="Ví dụ: Q1 2024, Cả năm 2024, v.v." 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="departments"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin phòng ban</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả các phòng ban và cơ cấu tổ chức" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="dataDescription"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mô tả dữ liệu</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả các dữ liệu nhân sự có sẵn để phân tích" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="businessContext"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Bối cảnh kinh doanh</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả bối cảnh kinh doanh và tình hình công ty" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="analyticsGoals"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu phân tích</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả mục tiêu cụ thể của phân tích dữ liệu nhân sự" 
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
    const companySizeName = getCompanySizeName(values.companySize);
    
    return `Hãy thực hiện phân tích ${analysisTypeName} cho bộ phận HR dựa trên thông tin sau:
    
    Tên công ty: ${values.companyName}
    
    Quy mô công ty: ${companySizeName}
    
    Khung thời gian phân tích:
    ${values.timeframe}
    
    Thông tin phòng ban:
    ${values.departments}
    
    Mô tả dữ liệu có sẵn:
    ${values.dataDescription}
    
    Bối cảnh kinh doanh:
    ${values.businessContext}
    
    Mục tiêu phân tích:
    ${values.analyticsGoals}
    
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    
    ${values.analysisType === 'workforce' ? `
    Hãy thực hiện phân tích nhân lực chi tiết, bao gồm:
    1. Tổng quan về cơ cấu nhân sự
    2. Phân tích theo phòng ban và vị trí
    3. Phân tích xu hướng biến động nhân sự
    4. Đánh giá tỷ lệ nghỉ việc và nguyên nhân
    5. Phân tích tỷ lệ nam/nữ và đa dạng
    6. Phân tích cơ cấu độ tuổi và thâm niên
    7. Phân tích tỷ lệ nhân viên toàn thời gian/bán thời gian
    8. Đề xuất các điểm cần cải thiện
    
    Sử dụng phân tích định lượng và định tính.
    Đề xuất các chỉ số (metrics) cần theo dõi.
    ` : ''}
    
    ${values.analysisType === 'performance' ? `
    Hãy thực hiện phân tích hiệu suất nhân viên chi tiết, bao gồm:
    1. Phân tích hiệu suất theo phòng ban
    2. Phân tích hiệu suất theo thâm niên và cấp bậc
    3. Đánh giá các yếu tố ảnh hưởng đến hiệu suất
    4. Phân tích mối quan hệ giữa đào tạo và hiệu suất
    5. Đánh giá hiệu quả của hệ thống đánh giá hiện tại
    6. Phân tích ROI trên mỗi nhân viên
    7. Phân tích năng suất và các yếu tố ảnh hưởng
    8. Đề xuất các chiến lược cải thiện hiệu suất
    
    Sử dụng các KPI phù hợp với từng phòng ban.
    Đề xuất cách cải thiện hệ thống đánh giá hiệu suất.
    ` : ''}
    
    ${values.analysisType === 'retention' ? `
    Hãy thực hiện phân tích giữ chân nhân viên chi tiết, bao gồm:
    1. Phân tích tỷ lệ nghỉ việc theo phòng ban và cấp bậc
    2. Phân tích thời điểm nghỉ việc trong chu kỳ làm việc
    3. Phân tích nguyên nhân chính dẫn đến nghỉ việc
    4. Đánh giá tác động của chế độ đãi ngộ lên tỷ lệ nghỉ việc
    5. Phân tích tương quan giữa sự hài lòng và ở lại
    6. Dự báo xu hướng và rủi ro nghỉ việc
    7. Phân tích chi phí nghỉ việc
    8. Đề xuất chiến lược giữ chân nhân viên
    
    Sử dụng phân tích dự đoán để xác định nhân viên có nguy cơ nghỉ việc.
    Đề xuất các chương trình giữ chân nhân viên hiệu quả.
    ` : ''}
    
    ${values.analysisType === 'recruitment' ? `
    Hãy thực hiện phân tích tuyển dụng chi tiết, bao gồm:
    1. Phân tích nguồn ứng viên hiệu quả
    2. Phân tích thời gian tuyển dụng trung bình
    3. Phân tích chi phí tuyển dụng
    4. Đánh giá chất lượng các ứng viên được tuyển
    5. Phân tích tỷ lệ tiếp nhận offer
    6. Phân tích hiệu suất của các kênh tuyển dụng
    7. Phân tích thời gian đảm nhận vị trí của nhân viên mới
    8. Đề xuất chiến lược tuyển dụng hiệu quả
    
    Sử dụng các KPI tuyển dụng phù hợp.
    Đề xuất cách cải thiện quy trình tuyển dụng.
    ` : ''}
    
    Vui lòng đưa ra phân tích có cấu trúc, dễ hiểu, có số liệu định lượng khi có thể.
    Đề xuất các KPI và dashboard HR cần theo dõi.
    Đề xuất các hành động cụ thể dựa trên kết quả phân tích.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia phân tích dữ liệu nhân sự (HR Analytics) với kiến thức chuyên sâu về các chỉ số, xu hướng và phương pháp phân tích dữ liệu nhân sự. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Phân tích cơ cấu nhân sự và nhân lực
  - Phân tích hiệu suất và năng suất nhân viên
  - Phân tích giữ chân nhân viên và nguyên nhân nghỉ việc
  - Phân tích hiệu quả tuyển dụng
  - KPI và metrics HR
  - Dashboard và báo cáo nhân sự
  
  Khi thích hợp, hãy cung cấp:
  - Các phương pháp phân tích dữ liệu HR phù hợp
  - Các công cụ và kỹ thuật phân tích
  - Cách xây dựng dashboard HR hiệu quả
  - Các best practices trong phân tích dữ liệu nhân sự
  - Đề xuất hành động cụ thể dựa trên phân tích
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại phân tích
  const getAnalysisTypeName = (id: string): string => {
    return HR_ANALYTICS_TYPES.find(type => type.id === id)?.name || id;
  };

  // Hàm lấy tên đầy đủ của quy mô công ty
  const getCompanySizeName = (id: string): string => {
    const sizeMap: Record<string, string> = {
      "small": "Nhỏ (< 50 nhân viên)",
      "medium": "Vừa (50-200 nhân viên)",
      "large": "Lớn (200-1000 nhân viên)",
      "enterprise": "Doanh nghiệp lớn (> 1000 nhân viên)"
    };
    return sizeMap[id] || id;
  };

  return (
    <AgentTemplate
      title="Phân tích dữ liệu nhân sự"
      description="Phân tích dữ liệu nhân sự để đưa ra quyết định chiến lược về quản lý nhân tài"
      icon={<BarChart className="h-6 w-6" />}
      headerIcons={[
        <Users className="h-5 w-5" key="users-icon" />, 
        <TrendingUp className="h-5 w-5" key="trending-up-icon" />, 
        <Workflow className="h-5 w-5" key="workflow-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        analysisType: "workforce",
        companyName: "",
        companySize: "",
        timeframe: "",
        departments: "",
        dataDescription: "",
        businessContext: "",
        analyticsGoals: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}