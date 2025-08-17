import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { Calendar, Megaphone, Target, Globe, BarChart, LineChart, Clock, FileUp } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại chiến dịch marketing
const CAMPAIGN_TYPES = [
  {
    id: "social",
    name: "Mạng xã hội",
    description: "Chiến dịch trên các nền tảng mạng xã hội"
  },
  {
    id: "email",
    name: "Email",
    description: "Chiến dịch email marketing"
  },
  {
    id: "content",
    name: "Nội dung",
    description: "Chiến dịch marketing nội dung"
  },
  {
    id: "integrated", 
    name: "Tích hợp",
    description: "Chiến dịch tích hợp đa kênh"
  }
];

// Form schema
const formSchema = z.object({
  campaignType: z.string({
    required_error: "Vui lòng chọn loại chiến dịch"
  }),
  campaignName: z.string().min(1, { message: "Vui lòng nhập tên chiến dịch" }),
  campaignGoals: z.string().min(1, { message: "Vui lòng mô tả mục tiêu chiến dịch" }),
  targetAudience: z.string().min(1, { message: "Vui lòng mô tả đối tượng mục tiêu" }),
  budget: z.string().optional(),
  timeline: z.string().min(1, { message: "Vui lòng nhập thời gian dự kiến của chiến dịch" }),
  productInfo: z.string().min(1, { message: "Vui lòng mô tả sản phẩm/dịch vụ" }),
  channelInfo: z.string().optional(),
  additionalInfo: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function CampaignPlanner() {
  const [activeTab, setActiveTab] = useState("social");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <FormField
        name="campaignType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại chiến dịch</FormLabel>
            <Tabs 
              defaultValue="social" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {CAMPAIGN_TYPES.map(type => (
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
              {CAMPAIGN_TYPES.find(type => type.id === activeTab)?.description}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="campaignName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tên chiến dịch</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập tên chiến dịch marketing" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="campaignGoals"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu chiến dịch</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả mục tiêu chính của chiến dịch (tăng nhận diện thương hiệu, tăng chuyển đổi, ra mắt sản phẩm, v.v.)" 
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
            <FormLabel>Đối tượng mục tiêu</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết về đối tượng mục tiêu của chiến dịch (độ tuổi, giới tính, vị trí địa lý, sở thích, v.v.)" 
                {...field} 
                rows={2}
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
            <FormLabel>Sản phẩm/Dịch vụ</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả sản phẩm/dịch vụ chính trong chiến dịch marketing này" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="timeline"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thời gian dự kiến</FormLabel>
            <FormControl>
              <Input 
                placeholder="Thời gian dự kiến của chiến dịch (ví dụ: 3 tháng từ tháng 7-9/2024)" 
                {...field} 
              />
            </FormControl>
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
                placeholder="Ngân sách dự kiến cho chiến dịch" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="channelInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Kênh truyền thông</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê các kênh truyền thông dự kiến sử dụng trong chiến dịch" 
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
                placeholder="Bất kỳ thông tin bổ sung nào khác có thể hữu ích cho việc lập kế hoạch chiến dịch" 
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
              Tải lên tài liệu hỗ trợ hoặc thông tin liên quan đến chiến dịch
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const campaignTypeName = getCampaignTypeName(values.campaignType);
    
    return `Hãy tạo kế hoạch chi tiết cho chiến dịch marketing dựa trên thông tin sau:
    
    Loại chiến dịch: ${campaignTypeName}
    Tên chiến dịch: ${values.campaignName}
    
    Mục tiêu chiến dịch:
    ${values.campaignGoals}
    
    Đối tượng mục tiêu:
    ${values.targetAudience}
    
    Sản phẩm/dịch vụ:
    ${values.productInfo}
    
    Thời gian dự kiến:
    ${values.timeline}
    
    ${values.budget ? `Ngân sách: ${values.budget}` : ''}
    ${values.channelInfo ? `Thông tin kênh: ${values.channelInfo}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${fileContent ? `Thông tin từ tài liệu đính kèm: ${fileContent}` : ''}
    
    Hãy tạo một kế hoạch chiến dịch toàn diện bao gồm:
    1. Tổng quan chiến dịch và mục tiêu chính
    2. Phân tích đối tượng mục tiêu chi tiết
    3. Kế hoạch nội dung và thông điệp chính
    4. Lịch trình chiến dịch theo từng giai đoạn
    5. Kế hoạch triển khai trên các kênh truyền thông
    6. Ngân sách chi tiết (nếu có)
    7. KPI và phương pháp đo lường hiệu quả
    8. Rủi ro tiềm ẩn và kế hoạch dự phòng
    
    ${getCampaignTypeDetails(values.campaignType)}
    
    Hãy trình bày kế hoạch theo định dạng rõ ràng, có cấu trúc, với tiêu đề và điểm chính cho mỗi phần.
    Viết bằng tiếng Việt, chuyên nghiệp và chi tiết.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia lập kế hoạch chiến dịch marketing. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, cung cấp ý tưởng và kế hoạch marketing cụ thể, khả thi.
  Sử dụng kiến thức chuyên sâu về marketing, quảng cáo và truyền thông để đưa ra kế hoạch phù hợp với mục tiêu và đối tượng.
  Cung cấp các giai đoạn thực hiện rõ ràng, phương pháp đo lường hiệu quả (KPI) và chiến lược nội dung.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại chiến dịch
  const getCampaignTypeName = (id: string): string => {
    return CAMPAIGN_TYPES.find(type => type.id === id)?.name || id;
  };

  // Hàm lấy chi tiết phù hợp với loại chiến dịch
  const getCampaignTypeDetails = (type: string): string => {
    switch (type) {
      case 'social':
        return 'Tập trung vào chiến lược cho các nền tảng mạng xã hội chính như Facebook, Instagram, TikTok, LinkedIn, v.v. Đề xuất loại nội dung, tần suất đăng bài, và cách tiếp cận phù hợp với từng nền tảng.';
      case 'email':
        return 'Tập trung vào chiến lược email marketing bao gồm loại email, tần suất gửi, phân khúc đối tượng, A/B testing, và quy trình nurturing. Đề xuất các KPI email marketing cụ thể.';
      case 'content':
        return 'Tập trung vào chiến lược nội dung bao gồm blog, video, podcast, infographic, ebook, v.v. Đề xuất lịch xuất bản nội dung và cách phân phối trên các kênh.';
      case 'integrated':
        return 'Tập trung vào chiến lược tích hợp đa kênh bao gồm online và offline, với sự phối hợp giữa các kênh để tạo trải nghiệm nhất quán cho khách hàng.';
      default:
        return '';
    }
  };

  return (
    <AgentTemplate
      title="Lập kế hoạch chiến dịch"
      description="Tạo kế hoạch chiến dịch marketing toàn diện cho doanh nghiệp của bạn"
      icon={<Calendar className="h-6 w-6" />}
      headerIcons={[
        <Megaphone className="h-5 w-5" />, 
        <Target className="h-5 w-5" />, 
        <Globe className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        campaignType: "social",
        campaignName: "",
        campaignGoals: "",
        targetAudience: "",
        budget: "",
        timeline: "",
        productInfo: "",
        channelInfo: "",
        additionalInfo: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}