import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { BarChart3, Target, LineChart, FileUp, Megaphone, Zap, DollarSign } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại quảng cáo hỗ trợ
const AD_TYPES = [
  {
    id: "google",
    name: "Google Ads",
    description: "Tối ưu hóa quảng cáo Google Ads"
  },
  {
    id: "facebook",
    name: "Facebook Ads",
    description: "Tối ưu hóa quảng cáo Facebook"
  },
  {
    id: "youtube",
    name: "YouTube Ads",
    description: "Tối ưu hóa quảng cáo YouTube"
  },
  {
    id: "tiktok", 
    name: "TikTok Ads",
    description: "Tối ưu hóa quảng cáo TikTok"
  }
];

// Schema form
const formSchema = z.object({
  adType: z.string({
    required_error: "Vui lòng chọn loại quảng cáo"
  }),
  product: z.string().min(1, { message: "Vui lòng nhập tên sản phẩm hoặc dịch vụ" }),
  target: z.string().min(1, { message: "Vui lòng mô tả đối tượng mục tiêu" }),
  budget: z.string().optional(),
  currentStats: z.string().optional(),
  goals: z.string().min(1, { message: "Vui lòng nhập mục tiêu của chiến dịch" }),
  additionalInfo: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function AdOptimizer() {
  const [activeTab, setActiveTab] = useState("google");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <FormField
        name="adType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại quảng cáo</FormLabel>
            <Tabs 
              defaultValue="google" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {AD_TYPES.map(type => (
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
              {AD_TYPES.find(type => type.id === activeTab)?.description}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="product"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Sản phẩm / Dịch vụ</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập tên và mô tả ngắn về sản phẩm hoặc dịch vụ đang quảng cáo" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="target"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Đối tượng mục tiêu</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết về đối tượng mục tiêu của quảng cáo (độ tuổi, giới tính, sở thích, v.v.)" 
                {...field} 
                rows={2}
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
            <FormLabel>Ngân sách</FormLabel>
            <FormControl>
              <Input 
                placeholder="Ngân sách dự kiến (Ví dụ: 10tr/tháng, 500k/ngày)" 
                {...field} 
              />
            </FormControl>
            <FormDescription>
              Thông tin ngân sách sẽ giúp đưa ra đề xuất phù hợp
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="currentStats"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thống kê hiện tại (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Dữ liệu hiệu suất hiện tại nếu có (CTR, CPC, Conversion Rate, v.v.)" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormDescription>
              Thống kê hiện tại sẽ giúp cá nhân hóa đề xuất tối ưu
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="goals"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu chiến dịch</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mục tiêu chính của chiến dịch quảng cáo (Ví dụ: tăng lượt chuyển đổi, tăng nhận diện thương hiệu)" 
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
                placeholder="Bất kỳ thông tin bổ sung nào khác về chiến dịch hoặc ngành nghề" 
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
              Tải lên báo cáo hiệu suất, kế hoạch quảng cáo, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const adTypeName = getAdTypeName(values.adType);
    
    return `Hãy đề xuất cách tối ưu hóa chiến dịch quảng cáo ${adTypeName} dựa trên thông tin sau:
    
    Sản phẩm/dịch vụ: ${values.product}
    Đối tượng mục tiêu: ${values.target}
    ${values.budget ? `Ngân sách: ${values.budget}` : ''}
    ${values.currentStats ? `Thống kê hiện tại: ${values.currentStats}` : ''}
    Mục tiêu chiến dịch: ${values.goals}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${fileContent ? `Thông tin từ tài liệu đính kèm: ${fileContent}` : ''}
    
    Hãy đưa ra các đề xuất cụ thể để tối ưu hóa chiến dịch quảng cáo ${adTypeName}, bao gồm:
    
    1. Cấu trúc chiến dịch: Đề xuất cấu trúc tối ưu cho chiến dịch quảng cáo
    2. Từ khóa và targeting: Đề xuất từ khóa, phân khúc đối tượng và chiến lược nhắm mục tiêu
    3. Nội dung quảng cáo: Đề xuất cách tối ưu nội dung quảng cáo để cải thiện tỷ lệ click (CTR)
    4. Chiến lược đấu giá và ngân sách: Đề xuất chiến lược đấu giá và phân bổ ngân sách
    5. Đo lường và KPIs: Đề xuất các chỉ số KPI cần theo dõi và mục tiêu cần đạt được
    6. Lịch trình và tối ưu hóa liên tục: Đề xuất lịch trình để thực hiện và điều chỉnh chiến dịch
    
    Hãy viết bằng tiếng Việt và cung cấp đề xuất cụ thể, chi tiết và có thể thực hiện được.
    Định dạng kết quả rõ ràng với các phần được đánh số và có tiêu đề.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia tối ưu hóa quảng cáo kỹ thuật số. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, đưa ra đề xuất cụ thể để tối ưu hóa hiệu suất quảng cáo.
  Sử dụng kiến thức chuyên môn về quảng cáo kỹ thuật số, bao gồm cấu trúc chiến dịch, targeting, nội dung quảng cáo và chiến lược ngân sách.
  Tập trung vào các yếu tố có thể đo lường được và cung cấp đề xuất thực tế.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại quảng cáo
  const getAdTypeName = (id: string): string => {
    return AD_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Tối ưu hóa quảng cáo"
      description="Công cụ tối ưu hóa chiến dịch quảng cáo trên các nền tảng số để tăng ROI"
      icon={<Megaphone className="h-6 w-6" />}
      headerIcons={[
        <BarChart3 className="h-5 w-5" />, 
        <Target className="h-5 w-5" />, 
        <DollarSign className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        adType: "google",
        product: "",
        target: "",
        budget: "",
        currentStats: "",
        goals: "",
        additionalInfo: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}