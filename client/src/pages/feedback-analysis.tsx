import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { MessageSquare, BarChart2, PieChart, LineChart, ThumbsUp, ThumbsDown, FileUp } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại phân tích phản hồi
const ANALYSIS_TYPES = [
  {
    id: "sentiment",
    name: "Phân tích cảm xúc",
    description: "Phân tích cảm xúc từ phản hồi của khách hàng"
  },
  {
    id: "topic",
    name: "Phân tích chủ đề",
    description: "Phân tích các chủ đề chính từ phản hồi của khách hàng"
  },
  {
    id: "feature",
    name: "Phân tích tính năng",
    description: "Phân tích phản hồi liên quan đến các tính năng"
  },
  {
    id: "satisfaction", 
    name: "Mức độ hài lòng",
    description: "Phân tích mức độ hài lòng tổng thể của khách hàng"
  }
];

// Form schema
const formSchema = z.object({
  analysisType: z.string({
    required_error: "Vui lòng chọn loại phân tích"
  }),
  projectName: z.string().min(1, { message: "Vui lòng nhập tên dự án hoặc sản phẩm" }),
  feedbackData: z.string().min(1, { message: "Vui lòng nhập dữ liệu phản hồi" }),
  feedbackSource: z.string().min(1, { message: "Vui lòng nhập nguồn phản hồi" }),
  feedbackPeriod: z.string().min(1, { message: "Vui lòng nhập khoảng thời gian của phản hồi" }),
  productInfo: z.string().optional(),
  analyticsGoal: z.string().min(1, { message: "Vui lòng nhập mục tiêu phân tích" }),
  additionalInfo: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function FeedbackAnalysis() {
  const [activeTab, setActiveTab] = useState("sentiment");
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
              defaultValue="sentiment" 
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
        name="projectName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tên dự án/sản phẩm</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập tên dự án hoặc sản phẩm cần phân tích phản hồi" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="feedbackData"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Dữ liệu phản hồi</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Nhập phản hồi của khách hàng (mỗi phản hồi trên một dòng hoặc phân tách bằng dấu chấm phẩy)" 
                {...field} 
                rows={5}
              />
            </FormControl>
            <FormDescription>
              Nhập càng nhiều phản hồi càng tốt để có kết quả phân tích chính xác
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="feedbackSource"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nguồn phản hồi</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nguồn thu thập phản hồi (ví dụ: khảo sát, email, social media, v.v.)" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="feedbackPeriod"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Khoảng thời gian</FormLabel>
            <FormControl>
              <Input 
                placeholder="Khoảng thời gian thu thập phản hồi (ví dụ: Q2 2024, tháng 5-6/2024, v.v.)" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="productInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin sản phẩm</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả ngắn về sản phẩm/dịch vụ được phản hồi" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="analyticsGoal"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu phân tích</FormLabel>
            <FormControl>
              <Input 
                placeholder="Mục tiêu cụ thể của việc phân tích phản hồi" 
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
            <FormLabel>Thông tin bổ sung</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Bất kỳ thông tin bổ sung nào khác có thể hữu ích" 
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
                    accept: "text/*,.csv,.xlsx,.pdf,.docx,.txt",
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
              Tải lên dữ liệu phản hồi từ file CSV, Excel hoặc văn bản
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
    
    return `Hãy phân tích phản hồi của khách hàng sau đây theo phương pháp ${analysisTypeName.toLowerCase()}:
    
    Tên dự án/sản phẩm: ${values.projectName}
    
    Dữ liệu phản hồi:
    ${values.feedbackData}
    
    Nguồn phản hồi: ${values.feedbackSource}
    Khoảng thời gian: ${values.feedbackPeriod}
    
    ${values.productInfo ? `Thông tin sản phẩm: ${values.productInfo}` : ''}
    
    Mục tiêu phân tích: ${values.analyticsGoal}
    
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${fileContent ? `Dữ liệu phản hồi từ tập tin: ${fileContent}` : ''}
    
    ${getAnalysisPromptByType(values.analysisType)}
    
    Hãy trình bày phân tích một cách trực quan với các số liệu cụ thể, biểu đồ (mô tả bằng text), và các insights quan trọng.
    Đưa ra các đề xuất cụ thể dựa trên kết quả phân tích.
    Viết bằng tiếng Việt, chuyên nghiệp và có cấu trúc rõ ràng.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia phân tích phản hồi khách hàng. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, đưa ra phân tích dựa trên kiến thức chuyên môn về phân tích dữ liệu khách hàng, nghiên cứu thị trường, và trải nghiệm người dùng.
  Tổ chức phân tích thành các phần rõ ràng, bao gồm xu hướng, mẫu, và thông tin chi tiết.
  Kết luận với các đề xuất thực tế và có thể thực hiện được dựa trên phân tích.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại phân tích
  const getAnalysisTypeName = (id: string): string => {
    return ANALYSIS_TYPES.find(type => type.id === id)?.name || id;
  };

  // Hàm lấy phần prompt riêng cho từng loại phân tích
  const getAnalysisPromptByType = (type: string): string => {
    switch (type) {
      case 'sentiment':
        return `Hãy thực hiện phân tích cảm xúc từ phản hồi, bao gồm:
        1. Tỷ lệ phần trăm phản hồi tích cực, tiêu cực và trung tính
        2. Phân tích xu hướng cảm xúc qua thời gian (nếu có dữ liệu)
        3. Các từ khóa và cụm từ cảm xúc xuất hiện nhiều nhất
        4. Phân tích cảm xúc theo các khía cạnh khác nhau của sản phẩm/dịch vụ
        5. Đề xuất cải thiện dựa trên phản hồi tiêu cực`;
      case 'topic':
        return `Hãy thực hiện phân tích chủ đề từ phản hồi, bao gồm:
        1. Các chủ đề chính được đề cập trong phản hồi
        2. Tần suất và mức độ quan trọng của từng chủ đề
        3. Mối tương quan giữa các chủ đề
        4. Sự thay đổi của các chủ đề theo thời gian (nếu có dữ liệu)
        5. Đề xuất ưu tiên giải quyết các chủ đề quan trọng`;
      case 'feature':
        return `Hãy thực hiện phân tích phản hồi liên quan đến các tính năng, bao gồm:
        1. Các tính năng được đề cập trong phản hồi
        2. Tỷ lệ phản hồi tích cực/tiêu cực cho từng tính năng
        3. Các tính năng được yêu thích nhất và ít được ưa chuộng nhất
        4. Đề xuất tính năng mới dựa trên phản hồi
        5. Khuyến nghị cải thiện cho các tính năng hiện có`;
      case 'satisfaction':
        return `Hãy thực hiện phân tích mức độ hài lòng tổng thể, bao gồm:
        1. Điểm hài lòng trung bình (nếu có dữ liệu số)
        2. Phân bố mức độ hài lòng (rất hài lòng, hài lòng, trung bình, không hài lòng, rất không hài lòng)
        3. Các yếu tố chính ảnh hưởng đến sự hài lòng
        4. So sánh mức độ hài lòng theo thời gian (nếu có dữ liệu)
        5. Đề xuất chiến lược để cải thiện mức độ hài lòng tổng thể`;
      default:
        return '';
    }
  };

  return (
    <AgentTemplate
      title="Phân tích phản hồi khách hàng"
      description="Phân tích chuyên sâu từ phản hồi của khách hàng để cải thiện sản phẩm và dịch vụ"
      icon={<MessageSquare className="h-6 w-6" />}
      headerIcons={[
        <ThumbsUp className="h-5 w-5" />, 
        <BarChart2 className="h-5 w-5" />, 
        <PieChart className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        analysisType: "sentiment",
        projectName: "",
        feedbackData: "",
        feedbackSource: "",
        feedbackPeriod: "",
        productInfo: "",
        analyticsGoal: "",
        additionalInfo: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}