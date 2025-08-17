import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { THEME } from "@/lib/constants";
import { DollarSign, BarChart4, LineChart, TrendingUp } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Form schema
const formSchema = z.object({
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  companySize: z.string().min(1, { message: "Vui lòng chọn quy mô công ty" }),
  industry: z.string().min(1, { message: "Vui lòng chọn ngành nghề" }),
  region: z.string().min(1, { message: "Vui lòng chọn khu vực" }),
  currentStructure: z.string().min(1, { message: "Vui lòng mô tả cấu trúc lương hiện tại" }),
  challenges: z.string().min(1, { message: "Vui lòng mô tả thách thức hiện tại" }),
  goals: z.string().min(1, { message: "Vui lòng nêu mục tiêu cần đạt được" }),
  budget: z.string().optional(),
  additionalInfo: z.string().optional(),
});

export default function CompensationAnalysis() {
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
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
        name="industry"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Ngành nghề</FormLabel>
            <Select 
              onValueChange={field.onChange} 
              defaultValue={field.value}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn ngành nghề" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="tech">Công nghệ thông tin</SelectItem>
                <SelectItem value="finance">Tài chính / Ngân hàng</SelectItem>
                <SelectItem value="healthcare">Y tế / Dược phẩm</SelectItem>
                <SelectItem value="education">Giáo dục / Đào tạo</SelectItem>
                <SelectItem value="manufacturing">Sản xuất / Chế tạo</SelectItem>
                <SelectItem value="retail">Bán lẻ / Thương mại</SelectItem>
                <SelectItem value="consulting">Tư vấn</SelectItem>
                <SelectItem value="other">Khác</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="region"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Khu vực</FormLabel>
            <Select 
              onValueChange={field.onChange} 
              defaultValue={field.value}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn khu vực" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="north">Miền Bắc</SelectItem>
                <SelectItem value="central">Miền Trung</SelectItem>
                <SelectItem value="south">Miền Nam</SelectItem>
                <SelectItem value="hcmc">TP. Hồ Chí Minh</SelectItem>
                <SelectItem value="hanoi">Hà Nội</SelectItem>
                <SelectItem value="danang">Đà Nẵng</SelectItem>
                <SelectItem value="multiple">Nhiều khu vực</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="currentStructure"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Cấu trúc lương hiện tại</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả cấu trúc lương, thưởng và phúc lợi hiện tại" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormDescription>
              Mô tả chi tiết về cấu trúc lương cơ bản, thưởng, phúc lợi và các hình thức đãi ngộ khác.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="challenges"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thách thức hiện tại</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả các thách thức đang gặp phải với cấu trúc lương hiện tại" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormDescription>
              Ví dụ: khó khăn trong việc giữ chân nhân tài, không cạnh tranh trên thị trường, thiếu tính minh bạch...
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="goals"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu cần đạt được</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả mục tiêu cần đạt được với việc phân tích lương bổng" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormDescription>
              Ví dụ: cải thiện tỷ lệ giữ chân nhân viên, thiết kế cấu trúc lương công bằng, tối ưu chi phí lương...
            </FormDescription>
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
                placeholder="Ngân sách dành cho lương bổng (% doanh thu hoặc con số cụ thể)" 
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
    const companySizeName = getCompanySizeName(values.companySize);
    const industryName = getIndustryName(values.industry);
    const regionName = getRegionName(values.region);
    
    return `Hãy thực hiện phân tích lương bổng và đề xuất chiến lược lương thưởng phù hợp cho công ty dựa trên thông tin sau:
    
    Tên công ty: ${values.companyName}
    
    Quy mô công ty: ${companySizeName}
    
    Ngành nghề: ${industryName}
    
    Khu vực: ${regionName}
    
    Cấu trúc lương hiện tại:
    ${values.currentStructure}
    
    Thách thức hiện tại:
    ${values.challenges}
    
    Mục tiêu cần đạt được:
    ${values.goals}
    
    ${values.budget ? `Ngân sách: ${values.budget}` : ''}
    
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    
    Hãy thực hiện phân tích lương bổng chi tiết, bao gồm:
    
    1. Phân tích tổng quan về cấu trúc lương hiện tại
       - Điểm mạnh và hạn chế
       - So sánh với thị trường trong cùng ngành và khu vực
    
    2. Phân tích tỷ lệ lương cơ bản và các thành phần biến đổi
       - Cân đối giữa lương cố định và biến đổi
       - Phân tích tính cạnh tranh của lương cơ bản
    
    3. Phân tích chính sách thưởng
       - Hiệu quả của các loại thưởng hiện tại
       - Mối liên hệ giữa thưởng và hiệu suất
    
    4. Phân tích phúc lợi
       - Đánh giá giá trị các gói phúc lợi hiện tại
       - So sánh với các công ty tương đương
    
    5. Phân tích công bằng nội bộ
       - Đánh giá sự chênh lệch lương giữa các vị trí và phòng ban
       - Xác định vấn đề về công bằng lương
    
    6. Đề xuất cải tiến cấu trúc lương bổng
       - Điều chỉnh cấu trúc lương cơ bản
       - Thiết kế lại cơ chế thưởng
       - Cải thiện gói phúc lợi
       - Giải pháp công bằng lương
    
    7. Đề xuất các chỉ số (KPI) để theo dõi hiệu quả của cấu trúc lương
    
    8. Lộ trình triển khai thay đổi
       - Các bước triển khai
       - Timeline đề xuất
       - Quản lý thay đổi và truyền thông
    
    Vui lòng đưa ra phân tích có cấu trúc, dễ hiểu, với số liệu so sánh với thị trường khi có thể.
    Đề xuất cần phù hợp với quy mô, ngành nghề và khu vực hoạt động của công ty.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia phân tích lương bổng và đãi ngộ với kiến thức chuyên sâu về các cấu trúc lương thưởng, xu hướng thị trường và chiến lược đãi ngộ nhân tài. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Cấu trúc lương bổng và đãi ngộ
  - Chính sách thưởng và hiệu suất
  - Phúc lợi và đãi ngộ phi tài chính
  - Công bằng lương nội bộ và bên ngoài
  - Xu hướng thị trường lương thưởng
  - Chiến lược giữ chân nhân tài
  - Pháp luật lao động liên quan đến lương thưởng
  
  Khi thích hợp, hãy cung cấp:
  - Số liệu thị trường cập nhật
  - Các mô hình lương thưởng phù hợp
  - Các best practices trong thiết kế lương bổng
  - Đề xuất cụ thể phù hợp với bối cảnh
  - Lộ trình triển khai thay đổi
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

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

  // Hàm lấy tên đầy đủ của ngành nghề
  const getIndustryName = (id: string): string => {
    const industryMap: Record<string, string> = {
      "tech": "Công nghệ thông tin",
      "finance": "Tài chính / Ngân hàng",
      "healthcare": "Y tế / Dược phẩm",
      "education": "Giáo dục / Đào tạo",
      "manufacturing": "Sản xuất / Chế tạo",
      "retail": "Bán lẻ / Thương mại",
      "consulting": "Tư vấn",
      "other": "Khác"
    };
    return industryMap[id] || id;
  };

  // Hàm lấy tên đầy đủ của khu vực
  const getRegionName = (id: string): string => {
    const regionMap: Record<string, string> = {
      "north": "Miền Bắc",
      "central": "Miền Trung",
      "south": "Miền Nam",
      "hcmc": "TP. Hồ Chí Minh",
      "hanoi": "Hà Nội",
      "danang": "Đà Nẵng",
      "multiple": "Nhiều khu vực"
    };
    return regionMap[id] || id;
  };

  return (
    <AgentTemplate
      title="Phân tích lương bổng"
      description="Phân tích và tối ưu hóa cấu trúc lương bổng trong doanh nghiệp"
      icon={<DollarSign className="h-6 w-6" />}
      headerIcons={[
        <BarChart4 className="h-5 w-5" key="chart-icon" />, 
        <LineChart className="h-5 w-5" key="line-chart-icon" />, 
        <TrendingUp className="h-5 w-5" key="trending-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        companyName: "",
        companySize: "",
        industry: "",
        region: "",
        currentStructure: "",
        challenges: "",
        goals: "",
        budget: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}