import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { BarChart, LineChart, PieChart, Presentation, BarChart3, CalendarDays, FileUp } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại phân tích hiệu suất Marketing
const PERFORMANCE_TYPES = [
  {
    id: "campaign",
    name: "Chiến dịch",
    description: "Phân tích hiệu suất chiến dịch Marketing"
  },
  {
    id: "content",
    name: "Nội dung",
    description: "Phân tích hiệu suất nội dung Marketing"
  },
  {
    id: "social",
    name: "Mạng xã hội",
    description: "Phân tích hiệu suất trên các kênh mạng xã hội"
  },
  {
    id: "conversion",
    name: "Chuyển đổi",
    description: "Phân tích tỷ lệ chuyển đổi và sales funnel"
  },
  {
    id: "budget",
    name: "Ngân sách",
    description: "Phân tích hiệu quả chi tiêu Marketing"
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
  performanceType: z.string({
    required_error: "Vui lòng chọn loại phân tích"
  }),
  timePeriod: z.string({
    required_error: "Vui lòng chọn khoảng thời gian"
  }),
  customDateRange: z.string().optional(),
  marketingData: z.string().min(1, { message: "Vui lòng cung cấp dữ liệu Marketing" }),
  goals: z.string().min(1, { message: "Vui lòng xác định mục tiêu Marketing" }),
  channels: z.string().optional(),
  kpis: z.string().optional(),
  additionalInfo: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function MarketingPerformance() {
  const [performanceType, setPerformanceType] = useState("campaign");
  const [timePeriod, setTimePeriod] = useState("month");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <div className="mb-6">
        <h3 className="text-sm font-medium mb-2">Loại phân tích</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          {PERFORMANCE_TYPES.map(type => (
            <Button 
              key={type.id}
              variant={performanceType === type.id ? "default" : "outline"}
              onClick={() => {
                setPerformanceType(type.id);
              }}
              style={performanceType === type.id 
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
          {PERFORMANCE_TYPES.find(type => type.id === performanceType)?.description}
        </p>
      </div>

      <FormField
        name="performanceType"
        render={({ field }) => (
          <input type="hidden" {...field} value={performanceType} />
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
        name="marketingData"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Dữ liệu Marketing</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Dữ liệu hiệu suất Marketing, số liệu thống kê, v.v." 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormDescription>
              Nhập dữ liệu hiệu suất (hoặc tải file lên). Ví dụ: lượt xem, click, chuyển đổi, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="goals"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu Marketing</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mục tiêu của chiến dịch/nội dung Marketing" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormDescription>
              Ví dụ: tăng nhận thức thương hiệu, tăng lead, tăng doanh số, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="channels"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Kênh Marketing</FormLabel>
            <FormControl>
              <Input 
                placeholder="Các kênh Marketing được sử dụng" 
                {...field} 
              />
            </FormControl>
            <FormDescription>
              Ví dụ: Facebook, Google, Email, TikTok, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="kpis"
        render={({ field }) => (
          <FormItem>
            <FormLabel>KPIs</FormLabel>
            <FormControl>
              <Input 
                placeholder="Các chỉ số KPI chính" 
                {...field} 
              />
            </FormControl>
            <FormDescription>
              Ví dụ: CTR, CPC, CPA, ROAS, CR, v.v.
            </FormDescription>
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
              Tải lên báo cáo hiệu suất Marketing, bảng tính Excel, CSV, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const performanceTypeName = PERFORMANCE_TYPES.find(type => type.id === values.performanceType)?.name || values.performanceType;
    const timePeriodName = TIME_PERIODS.find(period => period.id === values.timePeriod)?.name || values.timePeriod;
    
    return `Hãy thực hiện phân tích hiệu suất Marketing chi tiết:
    
    Loại phân tích: ${performanceTypeName}
    Khoảng thời gian: ${timePeriodName}${values.timePeriod === 'custom' ? ` (${values.customDateRange})` : ''}
    Dữ liệu Marketing: ${values.marketingData}
    Mục tiêu Marketing: ${values.goals}
    ${values.channels ? `Kênh Marketing: ${values.channels}` : ''}
    ${values.kpis ? `KPIs: ${values.kpis}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${fileContent}
    
    Hãy đưa ra phân tích chi tiết, đáng tin cậy bao gồm:
    1. Tóm tắt tổng quan về hiệu suất Marketing
    2. Phân tích chi tiết theo từng KPI và kênh
    3. So sánh với mục tiêu đã đặt ra
    4. Xu hướng và mẫu quan trọng
    5. Những điểm mạnh và cơ hội cải thiện
    6. Đề xuất cụ thể để tối ưu hóa hiệu suất
    7. Dự đoán xu hướng trong ngắn hạn
    
    Kết quả trả về phải dễ đọc, có định dạng rõ ràng với các phần được chia thành mục. 
    Sử dụng các ví dụ cụ thể từ dữ liệu. Hãy viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là trợ lý phân tích hiệu suất Marketing chuyên nghiệp. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, đưa ra phân tích sâu sắc và đáng tin cậy về hiệu suất Marketing dựa trên thông tin được cung cấp.
  Nếu được yêu cầu, đề xuất các biện pháp tối ưu hóa hiệu suất dựa trên dữ liệu và best practices trong ngành.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  return (
    <AgentTemplate
      title="Phân tích hiệu suất Marketing"
      description="Phân tích dữ liệu hiệu suất Marketing để đánh giá và tối ưu hóa các chiến dịch"
      icon={<BarChart3 className="h-6 w-6" />}
      headerIcons={[
        <BarChart className="h-5 w-5" />, 
        <LineChart className="h-5 w-5" />, 
        <PieChart className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        performanceType: "campaign",
        timePeriod: "month",
        customDateRange: "",
        marketingData: "",
        goals: "",
        channels: "",
        kpis: "",
        additionalInfo: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}