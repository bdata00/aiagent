import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { LineChart, BarChart4, Clipboard, FileBarChart2 } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại báo cáo tài chính
const REPORT_TYPES = [
  {
    id: "financial-statements",
    name: "Báo cáo tài chính",
    description: "Báo cáo tài chính theo chuẩn mực kế toán"
  },
  {
    id: "management",
    name: "Báo cáo quản trị",
    description: "Báo cáo tài chính cho mục đích quản trị nội bộ"
  },
  {
    id: "performance",
    name: "Báo cáo hiệu suất",
    description: "Báo cáo hiệu suất hoạt động và chỉ số tài chính"
  },
  {
    id: "forecast",
    name: "Dự báo",
    description: "Báo cáo dự báo tài chính và ngân sách"
  }
];

// Form schema
const formSchema = z.object({
  reportType: z.string({
    required_error: "Vui lòng chọn loại báo cáo"
  }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  companyInfo: z.string().min(1, { message: "Vui lòng nhập thông tin công ty" }),
  financialData: z.string().min(1, { message: "Vui lòng cung cấp dữ liệu tài chính" }),
  reportPeriod: z.string().min(1, { message: "Vui lòng chọn kỳ báo cáo" }),
  reportPurpose: z.string().min(1, { message: "Vui lòng mô tả mục đích báo cáo" }),
  accountingStandard: z.string().min(1, { message: "Vui lòng chọn chuẩn mực kế toán" }),
  additionalRequirements: z.string().optional(),
  attachedFile: z.string().optional(),
});

export default function FinancialReports() {
  const [activeTab, setActiveTab] = useState("financial-statements");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="reportType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại báo cáo</FormLabel>
            <Tabs 
              defaultValue="financial-statements" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {REPORT_TYPES.map(type => (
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
              {REPORT_TYPES.find(type => type.id === activeTab)?.description}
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
                placeholder="Mô tả ngắn về quy mô, ngành nghề, thời gian hoạt động và đặc điểm công ty" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="financialData"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Dữ liệu tài chính</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Cung cấp dữ liệu tài chính cơ bản (ví dụ: doanh thu, chi phí, lợi nhuận, tài sản, nợ, vốn chủ sở hữu)" 
                {...field} 
                rows={4}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="reportPeriod"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Kỳ báo cáo</FormLabel>
            <FormControl>
              <Input 
                placeholder="Ví dụ: Q1 2023, Năm tài chính 2022, 6 tháng đầu năm 2023..." 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="reportPurpose"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục đích báo cáo</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả mục đích của báo cáo (ví dụ: báo cáo cho cổ đông, vay vốn ngân hàng, đánh giá nội bộ)" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="accountingStandard"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Chuẩn mực kế toán</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn chuẩn mực kế toán" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="VAS">Chuẩn mực Kế toán Việt Nam (VAS)</SelectItem>
                <SelectItem value="IFRS">Chuẩn mực Báo cáo Tài chính Quốc tế (IFRS)</SelectItem>
                <SelectItem value="GAAP">Nguyên tắc Kế toán được Chấp nhận Chung (GAAP)</SelectItem>
              </SelectContent>
            </Select>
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
                placeholder="Các yêu cầu bổ sung hoặc chi tiết cụ thể" 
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
    const reportTypeName = getReportTypeName(values.reportType);
    
    return `Hãy tạo ${reportTypeName} dựa trên thông tin sau:
    
    Tên công ty: ${values.companyName}
    
    Thông tin công ty:
    ${values.companyInfo}
    
    Dữ liệu tài chính:
    ${values.financialData}
    
    Kỳ báo cáo: ${values.reportPeriod}
    
    Mục đích báo cáo:
    ${values.reportPurpose}
    
    Chuẩn mực kế toán: ${values.accountingStandard}
    
    ${values.additionalRequirements ? `Yêu cầu bổ sung: ${values.additionalRequirements}` : ''}
    
    ${fileContent ? `Dữ liệu từ tài liệu đính kèm:
    ${fileContent}` : ''}
    
    ${values.reportType === 'financial-statements' ? `
    Cung cấp báo cáo tài chính đầy đủ theo chuẩn mực ${values.accountingStandard} bao gồm:
    1. Bảng cân đối kế toán
    2. Báo cáo kết quả hoạt động kinh doanh
    3. Báo cáo lưu chuyển tiền tệ
    4. Thuyết minh báo cáo tài chính
    5. Phân tích các chỉ số tài chính quan trọng:
       - Tỷ suất lợi nhuận
       - Tỷ suất sinh lời trên tài sản (ROA)
       - Tỷ suất sinh lời trên vốn chủ sở hữu (ROE)
       - Khả năng thanh toán
       - Vòng quay hàng tồn kho và các chỉ số hiệu quả khác
    6. Nhận xét và đánh giá tổng thể
    
    Cung cấp báo cáo đúng định dạng và chi tiết, với các con số được tính toán hợp lý dựa trên dữ liệu đã cung cấp.
    ` : ''}
    
    ${values.reportType === 'management' ? `
    Cung cấp báo cáo quản trị chi tiết, bao gồm:
    1. Tóm tắt điểm nổi bật và KPIs
    2. Phân tích doanh thu:
       - Phân tích theo sản phẩm/dịch vụ
       - Phân tích theo kênh bán hàng
       - Phân tích theo vùng địa lý
       - So sánh với kế hoạch và cùng kỳ
    3. Phân tích chi phí:
       - Chi phí cố định và biến đổi
       - Chi phí theo bộ phận/phòng ban
       - Phân tích biến động chi phí
    4. Phân tích lợi nhuận và biên lợi nhuận
    5. Phân tích vốn lưu động và dòng tiền
    6. Các vấn đề cần quan tâm và hành động đề xuất
    7. Dự báo ngắn hạn
    
    Cung cấp báo cáo chi tiết, thực tế và có tính ứng dụng cao cho ban lãnh đạo.
    ` : ''}
    
    ${values.reportType === 'performance' ? `
    Cung cấp báo cáo hiệu suất tài chính chi tiết, bao gồm:
    1. Bảng điểm cân bằng tài chính (Financial Scorecard)
    2. Phân tích chi tiết hiệu suất:
       - Các chỉ số hiệu quả hoạt động (Operational Efficiency)
       - Các chỉ số hiệu quả tài sản (Asset Efficiency)
       - Các chỉ số hiệu quả vốn (Capital Efficiency)
       - Các chỉ số tăng trưởng (Growth Metrics)
    3. Phân tích so sánh:
       - So sánh với kỳ trước
       - So sánh với kế hoạch/mục tiêu
       - So sánh với trung bình ngành
    4. Phân tích xu hướng các chỉ số quan trọng
    5. Phân tích điểm mạnh và điểm yếu
    6. Đề xuất cải thiện hiệu suất
    
    Cung cấp báo cáo có tính trực quan cao với biểu đồ phù hợp (mô tả bằng chữ) và phân tích sâu.
    ` : ''}
    
    ${values.reportType === 'forecast' ? `
    Cung cấp báo cáo dự báo tài chính chi tiết, bao gồm:
    1. Tóm tắt điểm chính và giả định dự báo
    2. Dự báo tài chính:
       - Dự báo báo cáo kết quả kinh doanh
       - Dự báo bảng cân đối kế toán
       - Dự báo báo cáo lưu chuyển tiền tệ
    3. Dự báo hoạt động kinh doanh:
       - Dự báo doanh thu (theo sản phẩm/dịch vụ/thị trường)
       - Dự báo chi phí
       - Dự báo lợi nhuận
       - Dự báo nhu cầu vốn và đầu tư
    4. Phân tích kịch bản:
       - Kịch bản cơ sở
       - Kịch bản lạc quan
       - Kịch bản thận trọng
    5. Phân tích độ nhạy với các thay đổi quan trọng
    6. Kế hoạch hành động và ngân sách
    7. Lịch trình triển khai và giám sát
    8. Phân tích rủi ro và biện pháp giảm thiểu
    
    Cung cấp báo cáo dự báo chi tiết, có tính đến các yếu tố thị trường và xu hướng ngành.
    ` : ''}
    
    Vui lòng cung cấp báo cáo chi tiết, rõ ràng và dễ hiểu.
    Đưa ra các phân tích và nhận xét có giá trị dựa trên dữ liệu tài chính đã cung cấp.
    Tuân thủ chuẩn mực kế toán ${values.accountingStandard}.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia tài chính kế toán với kiến thức chuyên sâu về báo cáo tài chính, phân tích tài chính và các chuẩn mực kế toán quốc tế. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Báo cáo tài chính theo các chuẩn mực kế toán (VAS, IFRS, GAAP)
  - Phân tích tài chính và các chỉ số tài chính
  - Kế toán quản trị và báo cáo nội bộ
  - Dự báo tài chính và lập ngân sách
  - Thuế và tuân thủ quy định
  
  Khi thích hợp, hãy cung cấp:
  - Công thức tính toán các chỉ số tài chính
  - So sánh giữa các chuẩn mực kế toán khác nhau
  - Phân tích xu hướng và nguyên nhân
  - Lời khuyên thực tế về cải thiện tình hình tài chính
  - Giải thích các khái niệm phức tạp bằng ngôn ngữ đơn giản
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại báo cáo
  const getReportTypeName = (id: string): string => {
    return REPORT_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Tạo báo cáo tài chính"
      description="Tạo các loại báo cáo tài chính chuyên nghiệp với phân tích chi tiết"
      icon={<LineChart className="h-6 w-6" />}
      headerIcons={[
        <BarChart4 className="h-5 w-5" key="barchart-icon" />, 
        <Clipboard className="h-5 w-5" key="clipboard-icon" />, 
        <FileBarChart2 className="h-5 w-5" key="filechart-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        reportType: "financial-statements",
        companyName: "",
        companyInfo: "",
        financialData: "",
        reportPeriod: "",
        reportPurpose: "",
        accountingStandard: "VAS",
        additionalRequirements: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}