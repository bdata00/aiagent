import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { LineChart, TrendingUp, Wallet, Banknote, ArrowDownUp } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại phân tích dòng tiền
const ANALYSIS_TYPES = [
  {
    id: "historical",
    name: "Dòng tiền lịch sử",
    description: "Phân tích dòng tiền các kỳ đã qua"
  },
  {
    id: "forecast",
    name: "Dự báo dòng tiền",
    description: "Dự báo dòng tiền tương lai"
  },
  {
    id: "liquidity",
    name: "Thanh khoản",
    description: "Phân tích thanh khoản và vốn lưu động"
  },
  {
    id: "optimization",
    name: "Tối ưu hóa",
    description: "Tối ưu hóa và quản lý dòng tiền"
  }
];

// Form schema
const formSchema = z.object({
  analysisType: z.string({
    required_error: "Vui lòng chọn loại phân tích"
  }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  companyInfo: z.string().min(1, { message: "Vui lòng nhập thông tin công ty" }),
  cashFlowData: z.string().min(1, { message: "Vui lòng cung cấp dữ liệu dòng tiền" }),
  analysisGoals: z.string().min(1, { message: "Vui lòng mô tả mục tiêu phân tích" }),
  analysisTimeframe: z.string().min(1, { message: "Vui lòng nhập khung thời gian phân tích" }),
  additionalContext: z.string().optional(),
  attachedFile: z.string().optional(),
});

export default function CashFlowAnalysis() {
  const [activeTab, setActiveTab] = useState("historical");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="analysisType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại phân tích</FormLabel>
            <Tabs 
              defaultValue="historical" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {ANALYSIS_TYPES.map(type => (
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
              {ANALYSIS_TYPES.find(type => type.id === activeTab)?.description}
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
                placeholder="Mô tả ngắn về quy mô, ngành nghề và đặc điểm công ty" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="cashFlowData"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Dữ liệu dòng tiền</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Cung cấp dữ liệu dòng tiền từ hoạt động kinh doanh, đầu tư và tài chính" 
                {...field} 
                rows={4}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="analysisGoals"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu phân tích</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả mục tiêu phân tích (ví dụ: đánh giá khả năng thanh toán, lập kế hoạch ngắn hạn, cải thiện quản lý vốn...)" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="analysisTimeframe"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Khung thời gian phân tích</FormLabel>
            <FormControl>
              <Input 
                placeholder="Ví dụ: Quý 1-2 2023, dự báo 12 tháng tới, 5 năm tới..." 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="additionalContext"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin bổ sung (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các thông tin bổ sung liên quan (xu hướng thị trường, kế hoạch mở rộng, yếu tố mùa vụ...)" 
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
    const analysisTypeName = getAnalysisTypeName(values.analysisType);
    
    return `Hãy phân tích ${analysisTypeName} dựa trên thông tin sau:
    
    Tên công ty: ${values.companyName}
    
    Thông tin công ty:
    ${values.companyInfo}
    
    Dữ liệu dòng tiền:
    ${values.cashFlowData}
    
    Mục tiêu phân tích:
    ${values.analysisGoals}
    
    Khung thời gian phân tích: ${values.analysisTimeframe}
    
    ${values.additionalContext ? `Thông tin bổ sung:
    ${values.additionalContext}` : ''}
    
    ${fileContent ? `Dữ liệu từ tài liệu đính kèm:
    ${fileContent}` : ''}
    
    ${values.analysisType === 'historical' ? `
    Cung cấp phân tích dòng tiền lịch sử chi tiết, bao gồm:
    1. Tổng quan và điểm nổi bật
    2. Phân tích chi tiết dòng tiền:
       - Dòng tiền từ hoạt động kinh doanh (CFO)
       - Dòng tiền từ hoạt động đầu tư (CFI)
       - Dòng tiền từ hoạt động tài chính (CFF)
    3. Phân tích các chỉ số và tỷ lệ dòng tiền:
       - Tỷ lệ dòng tiền trên doanh thu
       - Tỷ lệ dòng tiền trên lợi nhuận
       - Khả năng thanh toán từ dòng tiền
       - Tỷ lệ đầu tư từ dòng tiền
    4. Phân tích xu hướng và biến động
    5. So sánh với các kỳ trước
    6. Nguyên nhân và giải thích cho các thay đổi quan trọng
    7. Đánh giá sức khỏe tài chính và hiệu quả quản lý dòng tiền
    8. Khuyến nghị cho cải thiện quản lý dòng tiền
    
    Cung cấp phân tích chuyên sâu, rõ ràng và có giá trị thực tiễn cao.
    ` : ''}
    
    ${values.analysisType === 'forecast' ? `
    Cung cấp dự báo dòng tiền chi tiết, bao gồm:
    1. Các giả định và cơ sở dự báo
    2. Dự báo dòng tiền chi tiết:
       - Dự báo dòng tiền từ hoạt động kinh doanh
       - Dự báo dòng tiền từ hoạt động đầu tư
       - Dự báo dòng tiền từ hoạt động tài chính
       - Dự báo dòng tiền thuần
    3. Phân tích kịch bản:
       - Kịch bản cơ sở
       - Kịch bản lạc quan
       - Kịch bản thận trọng
    4. Phân tích độ nhạy với các yếu tố ảnh hưởng
    5. Dự báo nhu cầu vốn và thanh khoản
    6. Dự báo các chỉ số dòng tiền quan trọng
    7. Các rủi ro và thách thức tiềm ẩn
    8. Kế hoạch dự phòng và giảm thiểu rủi ro
    9. Khuyến nghị cho quản lý dòng tiền hiệu quả
    
    Cung cấp dự báo chi tiết, có cơ sở khoa học, và có tính ứng dụng thực tế cao.
    ` : ''}
    
    ${values.analysisType === 'liquidity' ? `
    Cung cấp phân tích thanh khoản và vốn lưu động chi tiết, bao gồm:
    1. Tổng quan về tình hình thanh khoản
    2. Phân tích các chỉ số thanh khoản:
       - Tỷ số thanh toán hiện hành
       - Tỷ số thanh toán nhanh
       - Tỷ số thanh toán tức thời
       - Chu kỳ chuyển đổi tiền mặt
    3. Phân tích vốn lưu động:
       - Nhu cầu vốn lưu động
       - Cơ cấu vốn lưu động
       - Hiệu quả sử dụng vốn lưu động
    4. Phân tích khoản phải thu:
       - Số ngày phải thu bình quân
       - Chất lượng khoản phải thu
       - Chiến lược tối ưu
    5. Phân tích hàng tồn kho:
       - Số ngày tồn kho bình quân
       - Hiệu quả quản lý tồn kho
       - Chiến lược tối ưu
    6. Phân tích khoản phải trả:
       - Số ngày phải trả bình quân
       - Chiến lược tối ưu
    7. Rủi ro thanh khoản và kế hoạch dự phòng
    8. So sánh với chuẩn ngành
    9. Khuyến nghị cải thiện quản lý thanh khoản và vốn lưu động
    
    Cung cấp phân tích chi tiết và đề xuất cụ thể để cải thiện thanh khoản.
    ` : ''}
    
    ${values.analysisType === 'optimization' ? `
    Cung cấp phân tích và đề xuất tối ưu hóa dòng tiền chi tiết, bao gồm:
    1. Đánh giá hiệu quả quản lý dòng tiền hiện tại
    2. Chiến lược tối ưu hóa dòng tiền:
       - Tối ưu hóa dòng tiền hoạt động:
         * Cải thiện chu kỳ chuyển đổi tiền mặt
         * Chiến lược thanh toán và thu tiền
         * Quản lý tồn kho hiệu quả
       - Tối ưu hóa dòng tiền đầu tư:
         * Đánh giá hiệu quả các khoản đầu tư
         * Lập kế hoạch đầu tư tối ưu
         * Phân bổ vốn hiệu quả
       - Tối ưu hóa dòng tiền tài chính:
         * Cơ cấu nợ tối ưu
         * Chính sách cổ tức phù hợp
         * Tái cấu trúc tài chính
    3. Đề xuất mô hình dự báo và quản lý dòng tiền
    4. Chiến lược quản lý rủi ro thanh khoản
    5. Cải thiện quy trình và hệ thống quản lý dòng tiền
    6. Lộ trình triển khai các giải pháp
    7. Lợi ích và chi phí dự kiến
    8. KPIs để theo dõi hiệu quả
    
    Cung cấp các khuyến nghị cụ thể, thực tế và có thể triển khai được.
    ` : ''}
    
    Vui lòng phân tích chi tiết, chuyên sâu và dễ hiểu.
    Đưa ra các đánh giá và khuyến nghị cụ thể.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia tài chính cao cấp với kiến thức chuyên sâu về phân tích dòng tiền, dự báo tài chính và quản lý thanh khoản. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Phân tích dòng tiền từ các hoạt động kinh doanh, đầu tư và tài chính
  - Các tỷ số và chỉ số tài chính liên quan đến dòng tiền
  - Dự báo dòng tiền và lập kế hoạch tài chính
  - Quản lý vốn lưu động và thanh khoản
  - Tối ưu hóa dòng tiền và cải thiện hiệu quả
  
  Khi thích hợp, hãy cung cấp:
  - Công thức tính các chỉ số liên quan đến dòng tiền
  - Phân tích xu hướng và nguyên nhân
  - Chiến lược cải thiện cụ thể
  - Các best practice trong quản lý dòng tiền
  - Đánh giá rủi ro và giải pháp giảm thiểu
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại phân tích
  const getAnalysisTypeName = (id: string): string => {
    return ANALYSIS_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Phân tích dòng tiền"
      description="Phân tích và tối ưu hóa dòng tiền cho doanh nghiệp"
      icon={<LineChart className="h-6 w-6" />}
      headerIcons={[
        <TrendingUp className="h-5 w-5" key="trend-icon" />, 
        <Wallet className="h-5 w-5" key="wallet-icon" />, 
        <Banknote className="h-5 w-5" key="banknote-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        analysisType: "historical",
        companyName: "",
        companyInfo: "",
        cashFlowData: "",
        analysisGoals: "",
        analysisTimeframe: "",
        additionalContext: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}