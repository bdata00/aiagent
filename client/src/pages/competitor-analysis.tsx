import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { Search, Users, Target, PieChart, BarChart3, FileUp } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại phân tích đối thủ cạnh tranh
const ANALYSIS_TYPES = [
  {
    id: "general",
    name: "Tổng quan",
    description: "Phân tích tổng quan về đối thủ cạnh tranh"
  },
  {
    id: "product",
    name: "Sản phẩm",
    description: "Phân tích chi tiết sản phẩm/dịch vụ của đối thủ"
  },
  {
    id: "marketing",
    name: "Tiếp thị",
    description: "Phân tích chiến lược marketing và truyền thông"
  },
  {
    id: "strategy",
    name: "Chiến lược",
    description: "Phân tích chiến lược kinh doanh tổng thể"
  }
];

// Các mức độ phân tích
const DEPTH_LEVELS = [
  { id: "basic", name: "Cơ bản" },
  { id: "standard", name: "Tiêu chuẩn" },
  { id: "detailed", name: "Chi tiết" },
  { id: "comprehensive", name: "Toàn diện" }
];

// Form schema
const formSchema = z.object({
  analysisType: z.string({
    required_error: "Vui lòng chọn loại phân tích"
  }),
  depthLevel: z.string({
    required_error: "Vui lòng chọn mức độ phân tích"
  }),
  competitorInfo: z.string().min(1, { message: "Vui lòng cung cấp thông tin về đối thủ cạnh tranh" }),
  ownCompanyInfo: z.string().min(1, { message: "Vui lòng cung cấp thông tin về công ty của bạn" }),
  marketInfo: z.string().optional(),
  specificGoals: z.string().min(1, { message: "Vui lòng xác định mục tiêu cụ thể của phân tích" }),
  additionalSources: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function CompetitorAnalysis() {
  const [analysisType, setAnalysisType] = useState("general");
  const [depthLevel, setDepthLevel] = useState("standard");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <div className="mb-6">
        <h3 className="text-sm font-medium mb-2">Loại phân tích</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          {ANALYSIS_TYPES.map(type => (
            <Button 
              key={type.id}
              variant={analysisType === type.id ? "default" : "outline"}
              onClick={() => {
                setAnalysisType(type.id);
              }}
              style={analysisType === type.id 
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
          {ANALYSIS_TYPES.find(type => type.id === analysisType)?.description}
        </p>
      </div>

      <FormField
        name="analysisType"
        render={({ field }) => (
          <input type="hidden" {...field} value={analysisType} />
        )}
      />

      <FormField
        name="depthLevel"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mức độ phân tích</FormLabel>
            <Select 
              value={field.value} 
              onValueChange={(value) => {
                field.onChange(value);
                setDepthLevel(value);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Chọn mức độ phân tích" />
              </SelectTrigger>
              <SelectContent>
                {DEPTH_LEVELS.map(level => (
                  <SelectItem key={level.id} value={level.id}>
                    {level.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormDescription>
              Mức độ chi tiết mà bạn muốn phân tích cung cấp
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="competitorInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin đối thủ cạnh tranh</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Tên đối thủ, thông tin chung, sản phẩm/dịch vụ của họ, thị trường, v.v." 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="ownCompanyInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin công ty của bạn</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Thông tin về công ty, sản phẩm/dịch vụ, vị trí trên thị trường, v.v." 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="marketInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin thị trường</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả thị trường, xu hướng, quy mô, phân khúc khách hàng, v.v." 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="specificGoals"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu phân tích</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mục tiêu cụ thể của việc phân tích đối thủ cạnh tranh này" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormDescription>
              Ví dụ: cải thiện sản phẩm, định vị lại thương hiệu, tìm lợi thế cạnh tranh, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="additionalSources"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nguồn thông tin bổ sung</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các nguồn thông tin đã tham khảo: website, báo cáo ngành, khảo sát, v.v." 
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
                    accept: "text/*,.pdf,.docx,.xlsx,.pptx,.txt",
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
              Tải lên báo cáo, tài liệu, thông tin về đối thủ cạnh tranh, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const analysisTypeName = ANALYSIS_TYPES.find(type => type.id === values.analysisType)?.name || values.analysisType;
    const depthLevelName = DEPTH_LEVELS.find(level => level.id === values.depthLevel)?.name || values.depthLevel;
    
    return `Hãy thực hiện phân tích đối thủ cạnh tranh chi tiết:
    
    Loại phân tích: ${analysisTypeName}
    Mức độ phân tích: ${depthLevelName}
    Thông tin đối thủ cạnh tranh: ${values.competitorInfo}
    Thông tin công ty của bạn: ${values.ownCompanyInfo}
    ${values.marketInfo ? `Thông tin thị trường: ${values.marketInfo}` : ''}
    Mục tiêu phân tích: ${values.specificGoals}
    ${values.additionalSources ? `Nguồn thông tin bổ sung: ${values.additionalSources}` : ''}
    ${fileContent}
    
    Hãy tạo phân tích đối thủ cạnh tranh chi tiết bao gồm:
    
    1. Tổng quan về đối thủ cạnh tranh
    2. Phân tích SWOT của đối thủ (Điểm mạnh, Điểm yếu, Cơ hội, Thách thức)
    3. So sánh sản phẩm/dịch vụ (tính năng, chất lượng, giá cả, v.v.)
    4. Phân tích chiến lược marketing và định vị của đối thủ
    5. Chiến lược giá và kênh phân phối
    6. Đánh giá trải nghiệm khách hàng và dịch vụ
    7. Phân tích lợi thế cạnh tranh của bạn so với đối thủ
    8. Đề xuất chiến lược cụ thể để cạnh tranh hiệu quả
    
    Kết quả phân tích phải cung cấp thông tin có giá trị, có thể hành động, và tập trung vào mục tiêu đã xác định.
    Hãy sử dụng các ví dụ cụ thể và đề xuất cách thức để nâng cao vị thế cạnh tranh.
    Kết quả trả về phải dễ đọc, có định dạng rõ ràng với các phần được chia thành mục. Hãy viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là trợ lý phân tích đối thủ cạnh tranh chuyên nghiệp. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, cung cấp phân tích sâu sắc và cụ thể về đối thủ cạnh tranh dựa trên thông tin được cung cấp.
  Đưa ra lời khuyên thiết thực để cạnh tranh hiệu quả và tìm ra lợi thế cạnh tranh.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  return (
    <AgentTemplate
      title="Phân tích đối thủ cạnh tranh"
      description="Phân tích toàn diện về đối thủ cạnh tranh để đưa ra chiến lược cạnh tranh hiệu quả"
      icon={<Target className="h-6 w-6" />}
      headerIcons={[
        <Search className="h-5 w-5" />, 
        <Users className="h-5 w-5" />, 
        <BarChart3 className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        analysisType: "general",
        depthLevel: "standard",
        competitorInfo: "",
        ownCompanyInfo: "",
        marketInfo: "",
        specificGoals: "",
        additionalSources: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}