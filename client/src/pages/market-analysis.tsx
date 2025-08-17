import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { BarChart2, PieChart, Users, Target, TrendingUp, Search, FileUp, ChevronRight } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại phân tích thị trường
const ANALYSIS_TYPES = [
  {
    id: "market",
    name: "Thị trường",
    description: "Phân tích thị trường tổng thể"
  },
  {
    id: "audience",
    name: "Khách hàng",
    description: "Phân tích đối tượng khách hàng mục tiêu"
  },
  {
    id: "segment",
    name: "Phân khúc",
    description: "Phân tích phân khúc thị trường"
  },
  {
    id: "trend", 
    name: "Xu hướng",
    description: "Phân tích xu hướng thị trường"
  }
];

// Form schema
const formSchema = z.object({
  analysisType: z.string({
    required_error: "Vui lòng chọn loại phân tích"
  }),
  industry: z.string().min(1, { message: "Vui lòng nhập ngành nghề/lĩnh vực" }),
  product: z.string().min(1, { message: "Vui lòng mô tả sản phẩm/dịch vụ" }),
  targetAudience: z.string().min(1, { message: "Vui lòng mô tả đối tượng khách hàng mục tiêu" }),
  competitors: z.string().optional(),
  marketData: z.string().optional(),
  analysisGoal: z.string().min(1, { message: "Vui lòng nêu mục tiêu của việc phân tích này" }),
  additionalContext: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function MarketAnalysis() {
  const [activeTab, setActiveTab] = useState("market");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <FormField
        name="analysisType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại phân tích</FormLabel>
            <Tabs 
              defaultValue="market" 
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
              {getAnalysisTypeDescription(activeTab)}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="industry"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Ngành nghề/Lĩnh vực</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập ngành nghề hoặc lĩnh vực của bạn (ví dụ: công nghệ, thời trang, giáo dục...)" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="product"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Sản phẩm/Dịch vụ</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết về sản phẩm/dịch vụ của bạn" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="targetAudience"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Đối tượng khách hàng mục tiêu</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết về đối tượng khách hàng mục tiêu (độ tuổi, giới tính, thu nhập, sở thích, v.v.)" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="competitors"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Đối thủ cạnh tranh (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê các đối thủ cạnh tranh chính và mô tả ngắn gọn về họ" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="marketData"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Dữ liệu thị trường (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Cung cấp bất kỳ dữ liệu thị trường nào bạn có (quy mô thị trường, tốc độ tăng trưởng, xu hướng, v.v.)" 
                {...field} 
                rows={2}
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
              <Input 
                placeholder="Mục tiêu cụ thể của việc phân tích này (ví dụ: xác định cơ hội thị trường mới, hiểu rõ hơn về khách hàng...)" 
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
            <FormLabel>Thông tin bổ sung</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Bất kỳ thông tin bổ sung nào khác có thể hữu ích cho phân tích" 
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
              Tải lên dữ liệu thị trường, báo cáo, thông tin khách hàng, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const analysisTypeName = getAnalysisTypeName(values.analysisType);
    
    return `Hãy thực hiện phân tích ${analysisTypeName.toLowerCase()} dựa trên thông tin sau:
    
    Ngành nghề/lĩnh vực: ${values.industry}
    
    Sản phẩm/dịch vụ:
    ${values.product}
    
    Đối tượng khách hàng mục tiêu:
    ${values.targetAudience}
    
    Mục tiêu phân tích:
    ${values.analysisGoal}
    
    ${values.competitors ? `Đối thủ cạnh tranh: ${values.competitors}` : ''}
    ${values.marketData ? `Dữ liệu thị trường: ${values.marketData}` : ''}
    ${values.additionalContext ? `Thông tin bổ sung: ${values.additionalContext}` : ''}
    ${fileContent ? `Thông tin từ tài liệu đính kèm: ${fileContent}` : ''}
    
    ${getAnalysisPromptByType(values.analysisType, values.industry)}
    
    Định dạng kết quả phân tích theo từng phần rõ ràng, với tiêu đề và điểm chính.
    Hãy viết bằng tiếng Việt, thực tế và có thể hành động được.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia phân tích thị trường và khách hàng. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, đưa ra phân tích sâu sắc và đáng tin cậy về thị trường và/hoặc khách hàng dựa trên thông tin được cung cấp.
  Sử dụng kiến thức chuyên môn về nghiên cứu thị trường, hành vi người tiêu dùng và xu hướng ngành.
  Cung cấp thông tin có cấu trúc rõ ràng với các điểm chính và kiến nghị thực tế.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại phân tích
  const getAnalysisTypeName = (id: string): string => {
    return ANALYSIS_TYPES.find(type => type.id === id)?.name || id;
  };

  // Hàm lấy mô tả của loại phân tích
  const getAnalysisTypeDescription = (id: string): string => {
    switch (id) {
      case "market":
        return "Phân tích tổng thể thị trường, quy mô, tốc độ tăng trưởng và cơ hội";
      case "audience":
        return "Phân tích chi tiết về đối tượng khách hàng mục tiêu, nhu cầu và hành vi";
      case "segment":
        return "Phân tích các phân khúc thị trường tiềm năng và độ hấp dẫn của từng phân khúc";
      case "trend":
        return "Phân tích các xu hướng hiện tại và tương lai trong thị trường";
      default:
        return "Phân tích tổng hợp thị trường và khách hàng";
    }
  };

  // Hàm lấy phần prompt riêng cho từng loại phân tích
  const getAnalysisPromptByType = (type: string, industry: string): string => {
    switch (type) {
      case 'market':
        return `Hãy thực hiện phân tích thị trường chi tiết bao gồm:
        1. Tổng quan về thị trường trong ngành ${industry}
        2. Phân tích quy mô thị trường và tốc độ tăng trưởng
        3. Xác định các yếu tố chính ảnh hưởng đến thị trường
        4. Phân tích cơ hội và thách thức trên thị trường
        5. Đề xuất chiến lược thâm nhập hoặc mở rộng thị trường`;
      case 'audience':
        return `Hãy thực hiện phân tích khách hàng chi tiết bao gồm:
        1. Mô tả chi tiết về đối tượng khách hàng mục tiêu
        2. Phân tích nhu cầu, sở thích và hành vi mua hàng của khách hàng
        3. Xác định các điểm đau và vấn đề của khách hàng mà sản phẩm/dịch vụ có thể giải quyết
        4. Phân tích quá trình ra quyết định mua hàng của khách hàng
        5. Đề xuất cách tiếp cận và thu hút khách hàng mục tiêu`;
      case 'segment':
        return `Hãy thực hiện phân tích phân khúc thị trường chi tiết bao gồm:
        1. Xác định các phân khúc thị trường tiềm năng
        2. Đánh giá sự hấp dẫn của từng phân khúc
        3. Phân tích nhu cầu cụ thể của từng phân khúc
        4. Đề xuất phân khúc thị trường tối ưu để tập trung
        5. Chiến lược tiếp thị cho các phân khúc thị trường được chọn`;
      case 'trend':
        return `Hãy thực hiện phân tích xu hướng thị trường chi tiết bao gồm:
        1. Xác định các xu hướng chính trong ngành ${industry}
        2. Phân tích các yếu tố thúc đẩy xu hướng này
        3. Dự đoán sự phát triển của xu hướng trong tương lai
        4. Tác động của xu hướng đến sản phẩm/dịch vụ
        5. Đề xuất cách tận dụng xu hướng để phát triển kinh doanh`;
      default:
        return `Hãy thực hiện phân tích thị trường và khách hàng toàn diện bao gồm:
        1. Tổng quan về thị trường
        2. Phân tích khách hàng mục tiêu
        3. Đánh giá cơ hội và thách thức
        4. Đề xuất chiến lược phù hợp`;
    }
  };

  return (
    <AgentTemplate
      title="Phân tích thị trường và khách hàng"
      description="Công cụ phân tích thị trường và khách hàng toàn diện cho chiến lược marketing hiệu quả"
      icon={<BarChart2 className="h-6 w-6" />}
      headerIcons={[
        <PieChart className="h-5 w-5" />, 
        <Target className="h-5 w-5" />, 
        <Users className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        analysisType: "market",
        industry: "",
        product: "",
        targetAudience: "",
        competitors: "",
        marketData: "",
        analysisGoal: "",
        additionalContext: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}