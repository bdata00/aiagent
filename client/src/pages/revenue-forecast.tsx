import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { TrendingUp, LineChart, Calendar, DollarSign, PieChart, FileUp } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại dự báo doanh thu
const FORECAST_TYPES = [
  {
    id: "sales",
    name: "Doanh số bán hàng",
    description: "Dự báo doanh số bán hàng theo thời gian"
  },
  {
    id: "revenue",
    name: "Doanh thu",
    description: "Dự báo tổng doanh thu bao gồm tất cả nguồn thu"
  },
  {
    id: "growth",
    name: "Tăng trưởng",
    description: "Dự báo tỷ lệ tăng trưởng doanh thu"
  },
  {
    id: "segment",
    name: "Phân khúc",
    description: "Dự báo theo từng phân khúc sản phẩm/dịch vụ"
  }
];

// Các khoảng thời gian
const TIME_HORIZONS = [
  { id: "monthly", name: "Hàng tháng" },
  { id: "quarterly", name: "Hàng quý" },
  { id: "biannual", name: "Nửa năm" },
  { id: "annual", name: "Hàng năm" },
  { id: "custom", name: "Tùy chỉnh" }
];

// Form schema
const formSchema = z.object({
  forecastType: z.string({
    required_error: "Vui lòng chọn loại dự báo"
  }),
  timeHorizon: z.string({
    required_error: "Vui lòng chọn khung thời gian"
  }),
  customTimeRange: z.string().optional(),
  historicalData: z.string().min(1, { message: "Vui lòng cung cấp dữ liệu lịch sử" }),
  businessGoals: z.string().min(1, { message: "Vui lòng xác định mục tiêu kinh doanh" }),
  marketFactors: z.string().optional(),
  assumptions: z.string().optional(),
  additionalInfo: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function RevenueForecast() {
  const [forecastType, setForecastType] = useState("sales");
  const [timeHorizon, setTimeHorizon] = useState("quarterly");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <div className="mb-6">
        <h3 className="text-sm font-medium mb-2">Loại dự báo</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          {FORECAST_TYPES.map(type => (
            <Button 
              key={type.id}
              variant={forecastType === type.id ? "default" : "outline"}
              onClick={() => {
                setForecastType(type.id);
              }}
              style={forecastType === type.id 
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
          {FORECAST_TYPES.find(type => type.id === forecastType)?.description}
        </p>
      </div>

      <FormField
        name="forecastType"
        render={({ field }) => (
          <input type="hidden" {...field} value={forecastType} />
        )}
      />

      <FormField
        name="timeHorizon"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Khung thời gian</FormLabel>
            <Select 
              value={field.value} 
              onValueChange={(value) => {
                field.onChange(value);
                setTimeHorizon(value);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Chọn khung thời gian" />
              </SelectTrigger>
              <SelectContent>
                {TIME_HORIZONS.map(period => (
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

      {timeHorizon === "custom" && (
        <FormField
          name="customTimeRange"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Khoảng thời gian tùy chỉnh</FormLabel>
              <FormControl>
                <Input 
                  placeholder="VD: 18 tháng, 3 năm, v.v." 
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      <FormField
        name="historicalData"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Dữ liệu lịch sử</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Dữ liệu doanh thu/doanh số trong quá khứ (tối thiểu 6 tháng gần nhất)" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormDescription>
              Nhập dữ liệu theo định dạng: Thời gian - Giá trị (hoặc tải file lên)
            </FormDescription>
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
                placeholder="Mục tiêu tăng trưởng, thị phần, thâm nhập thị trường, v.v." 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="marketFactors"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Yếu tố thị trường</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các yếu tố thị trường ảnh hưởng đến dự báo: xu hướng ngành, cạnh tranh, v.v." 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="assumptions"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Các giả định</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các giả định chính cho dự báo: tỷ lệ tăng trưởng, tỷ lệ chuyển đổi, v.v." 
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
                placeholder="Các thông tin khác có thể ảnh hưởng đến dự báo" 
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
              Tải lên báo cáo doanh thu, bảng tính Excel, CSV, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const forecastTypeName = FORECAST_TYPES.find(type => type.id === values.forecastType)?.name || values.forecastType;
    const timeHorizonName = TIME_HORIZONS.find(horizon => horizon.id === values.timeHorizon)?.name || values.timeHorizon;
    
    return `Hãy tạo dự báo doanh thu chi tiết:
    
    Loại dự báo: ${forecastTypeName}
    Khung thời gian: ${timeHorizonName}${values.timeHorizon === 'custom' ? ` (${values.customTimeRange})` : ''}
    Dữ liệu lịch sử: ${values.historicalData}
    Mục tiêu kinh doanh: ${values.businessGoals}
    ${values.marketFactors ? `Yếu tố thị trường: ${values.marketFactors}` : ''}
    ${values.assumptions ? `Các giả định: ${values.assumptions}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${fileContent}
    
    Hãy tạo dự báo doanh thu chi tiết bao gồm:
    1. Tóm tắt dự báo với con số cụ thể
    2. Phân tích xu hướng dựa trên dữ liệu lịch sử
    3. Các kịch bản dự báo (lạc quan, trung bình, thận trọng)
    4. Phân tích chi tiết theo thời gian (theo tháng/quý dựa vào khung thời gian)
    5. Các yếu tố tác động chính đến dự báo
    6. Đề xuất hành động để đạt/vượt mục tiêu dự báo
    7. Các chỉ số KPI quan trọng cần theo dõi
    8. Các rủi ro tiềm ẩn và cách giảm thiểu
    
    Hãy cung cấp các con số cụ thể và tỷ lệ tăng trưởng. Phân tích phải dựa trên dữ liệu đã cung cấp.
    Kết quả trả về phải dễ đọc, có định dạng rõ ràng với các phần được chia thành mục. Hãy viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là trợ lý dự báo doanh thu chuyên nghiệp. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, cung cấp phân tích dự báo doanh thu dựa trên thông tin được cung cấp.
  Nếu được yêu cầu, hãy đưa ra các con số cụ thể và dự báo có cơ sở.
  Nếu có dữ liệu, hãy phân tích xu hướng và đề xuất các kịch bản khác nhau.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  return (
    <AgentTemplate
      title="Dự báo doanh thu"
      description="Dự báo doanh thu dựa trên dữ liệu lịch sử và các yếu tố thị trường"
      icon={<TrendingUp className="h-6 w-6" />}
      headerIcons={[
        <LineChart className="h-5 w-5" />, 
        <DollarSign className="h-5 w-5" />, 
        <Calendar className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        forecastType: "sales",
        timeHorizon: "quarterly",
        customTimeRange: "",
        historicalData: "",
        businessGoals: "",
        marketFactors: "",
        assumptions: "",
        additionalInfo: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}