import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { BarChart, LineChart, PieChart, TrendingUp, BarChart3, Calendar, FileUp } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại phân tích bán hàng
const ANALYTICS_TYPES = [
  {
    id: "performance",
    name: "Hiệu suất bán hàng",
    description: "Phân tích hiệu suất bán hàng tổng thể"
  },
  {
    id: "forecast",
    name: "Dự báo",
    description: "Dự báo xu hướng bán hàng trong tương lai"
  },
  {
    id: "customer",
    name: "Khách hàng",
    description: "Phân tích cơ sở khách hàng và phân khúc"
  },
  {
    id: "pipeline",
    name: "Pipeline",
    description: "Phân tích quy trình bán hàng và tỷ lệ chuyển đổi"
  }
];

// Các khoảng thời gian
const TIME_PERIODS = [
  { id: "week", name: "Tuần này" },
  { id: "month", name: "Tháng này" },
  { id: "quarter", name: "Quý này" },
  { id: "year", name: "Năm nay" },
  { id: "custom", name: "Tùy chỉnh" }
];

// Form schema
const formSchema = z.object({
  analyticsType: z.string({
    required_error: "Vui lòng chọn loại phân tích"
  }),
  timePeriod: z.string({
    required_error: "Vui lòng chọn khoảng thời gian"
  }),
  customDateRange: z.string().optional(),
  salesData: z.string().min(1, { message: "Vui lòng cung cấp dữ liệu bán hàng" }),
  productInfo: z.string().optional(),
  teamInfo: z.string().optional(),
  goals: z.string().min(1, { message: "Vui lòng xác định mục tiêu phân tích" }),
  additionalInfo: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function SalesAnalytics() {
  const [analyticsType, setAnalyticsType] = useState("performance");
  const [timePeriod, setTimePeriod] = useState("month");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <div className="mb-6">
        <h3 className="text-sm font-medium mb-2">Loại phân tích</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          {ANALYTICS_TYPES.map(type => (
            <Button 
              key={type.id}
              variant={analyticsType === type.id ? "default" : "outline"}
              onClick={() => {
                setAnalyticsType(type.id);
              }}
              style={analyticsType === type.id 
                ? { backgroundColor: THEME.secondary, color: "white" } 
                : {}
              }
              className="mb-2"
            >
              {type.name}
            </Button>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-1">
          {ANALYTICS_TYPES.find(type => type.id === analyticsType)?.description}
        </p>
      </div>

      <FormField
        name="analyticsType"
        render={({ field }) => (
          <input type="hidden" {...field} value={analyticsType} />
        )}
      />

      <FormField
        name="timePeriod"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Khoảng thời gian</FormLabel>
            <Select 
              value={field.value} 
              onValueChange={(value) => {
                field.onChange(value);
                setTimePeriod(value);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Chọn khoảng thời gian" />
              </SelectTrigger>
              <SelectContent>
                {TIME_PERIODS.map(period => (
                  <SelectItem key={period.id} value={period.id}>
                    {period.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      {timePeriod === "custom" && (
        <FormField
          name="customDateRange"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Khoảng thời gian tùy chỉnh</FormLabel>
              <FormControl>
                <Input 
                  placeholder="VD: 01/01/2024 - 31/03/2024" 
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      <FormField
        name="salesData"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Dữ liệu bán hàng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Doanh số, số lượng giao dịch, tỷ lệ chuyển đổi, v.v." 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormDescription>
              Nhập dữ liệu bán hàng chi tiết theo định dạng tự do hoặc tải file lên
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="productInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin sản phẩm/dịch vụ</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các sản phẩm/dịch vụ, giá cả, biên lợi nhuận, v.v." 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="teamInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin đội ngũ bán hàng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Số lượng nhân viên, cấu trúc đội, khu vực phụ trách, v.v." 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="goals"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu phân tích</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Điều bạn muốn tìm hiểu từ phân tích này" 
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
                placeholder="Các thông tin khác có thể hữu ích cho việc phân tích" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="attachedFile"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tài liệu đính kèm</FormLabel>
            <div className="flex items-center gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={async () => {
                  await universalFileUpload({
                    title: "Chọn tập tin đính kèm",
                    accept: "text/*,.pdf,.docx,.xlsx,.csv",
                    onSuccess: (content, name) => {
                      setUploadedFormFile(content);
                      setFormFileName(name);
                      field.onChange(content);
                    },
                    onError: (error) => {
                      console.error("Error uploading file:", error);
                    }
                  });
                }}
              >
                <FileUp className="h-4 w-4 mr-1" />
                Tải tệp tin lên
              </Button>
              {formFileName && (
                <p className="text-sm text-gray-500">{formFileName}</p>
              )}
            </div>
            <FormDescription>
              Tải lên báo cáo bán hàng, bảng tính Excel, CSV, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const analyticsTypeName = ANALYTICS_TYPES.find(type => type.id === values.analyticsType)?.name || values.analyticsType;
    const timePeriodName = TIME_PERIODS.find(period => period.id === values.timePeriod)?.name || values.timePeriod;
    
    return `Hãy thực hiện phân tích bán hàng chi tiết:
    
    Loại phân tích: ${analyticsTypeName}
    Khoảng thời gian: ${timePeriodName}${values.timePeriod === 'custom' ? ` (${values.customDateRange})` : ''}
    Dữ liệu bán hàng: ${values.salesData}
    ${values.productInfo ? `Thông tin sản phẩm/dịch vụ: ${values.productInfo}` : ''}
    ${values.teamInfo ? `Thông tin đội ngũ bán hàng: ${values.teamInfo}` : ''}
    Mục tiêu phân tích: ${values.goals}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${fileContent}
    
    Hãy đưa ra phân tích chi tiết, đáng tin cậy bao gồm:
    1. Tóm tắt tổng quan về hiệu suất bán hàng
    2. Các xu hướng và mẫu chính được phát hiện
    3. So sánh với kỳ trước đó (nếu có thể)
    4. Phân tích nguyên nhân gốc rễ của bất kỳ thay đổi đáng chú ý nào
    5. Các cơ hội cải thiện và tối ưu hóa
    6. Đề xuất hành động cụ thể dựa trên dữ liệu
    7. Dự đoán xu hướng trong tương lai gần
    
    Kết quả trả về phải dễ đọc, có định dạng rõ ràng với các phần được chia thành mục. 
    Sử dụng các ví dụ cụ thể từ dữ liệu. Hãy viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là trợ lý phân tích bán hàng chuyên nghiệp. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, đưa ra phân tích thông minh và sắc bén về dữ liệu bán hàng, xu hướng thị trường, 
  hoặc KPIs quan trọng dựa trên câu hỏi. Nếu có dữ liệu cụ thể, hãy cung cấp phân tích có tính sát thực.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  return (
    <AgentTemplate
      title="Phân tích bán hàng"
      description="Phân tích dữ liệu bán hàng để cung cấp thông tin chi tiết và các hành động cần thực hiện"
      icon={<BarChart3 className="h-6 w-6" />}
      headerIcons={[
        <BarChart className="h-5 w-5" />, 
        <LineChart className="h-5 w-5" />, 
        <PieChart className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        analyticsType: "performance",
        timePeriod: "month",
        customDateRange: "",
        salesData: "",
        productInfo: "",
        teamInfo: "",
        goals: "",
        additionalInfo: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}