import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { Layout, Smartphone, Monitor, Tablet, PenTool, Layers, MousePointer, FileUp } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại giao diện cần tạo
const MOCKUP_TYPES = [
  {
    id: "web",
    name: "Website",
    description: "Mockup giao diện web"
  },
  {
    id: "mobile",
    name: "Mobile",
    description: "Mockup giao diện mobile app"
  },
  {
    id: "dashboard",
    name: "Dashboard",
    description: "Mockup giao diện admin dashboard"
  },
  {
    id: "ecommerce", 
    name: "E-commerce",
    description: "Mockup giao diện thương mại điện tử"
  }
];

// Form schema
const formSchema = z.object({
  mockupType: z.string({
    required_error: "Vui lòng chọn loại giao diện"
  }),
  projectName: z.string().min(1, { message: "Vui lòng nhập tên dự án" }),
  requirements: z.string().min(1, { message: "Vui lòng mô tả yêu cầu của giao diện" }),
  targetUsers: z.string().min(1, { message: "Vui lòng mô tả đối tượng người dùng" }),
  features: z.string().min(1, { message: "Vui lòng liệt kê các tính năng chính" }),
  stylePreferences: z.string().optional(),
  references: z.string().optional(),
  additionalInfo: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function UIMockup() {
  const [activeTab, setActiveTab] = useState("web");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <FormField
        name="mockupType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại giao diện</FormLabel>
            <Tabs 
              defaultValue="web" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {MOCKUP_TYPES.map(type => (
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
              {MOCKUP_TYPES.find(type => type.id === activeTab)?.description}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="projectName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tên dự án</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập tên dự án hoặc sản phẩm" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="requirements"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Yêu cầu giao diện</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả yêu cầu chi tiết cho giao diện" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormDescription>
              Cung cấp yêu cầu càng chi tiết càng tốt
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="targetUsers"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Đối tượng người dùng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả đối tượng người dùng mục tiêu (độ tuổi, trình độ công nghệ, nhu cầu, v.v.)" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="features"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tính năng chính</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê các tính năng chính cần có trong giao diện" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="stylePreferences"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Phong cách thiết kế ưa thích</FormLabel>
            <FormControl>
              <Input 
                placeholder="Phong cách thiết kế ưa thích (ví dụ: minimalist, colorful, corporate, etc.)" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="references"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tham khảo</FormLabel>
            <FormControl>
              <Input 
                placeholder="Các website/app tham khảo (nếu có)" 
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
                    accept: "text/*,.pdf,.docx,.txt,.jpg,.jpeg,.png",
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
              Tải lên tham khảo thiết kế, wireframe hoặc mô tả dự án
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const mockupTypeName = getMockupTypeName(values.mockupType);
    
    return `Hãy tạo mô tả chi tiết về giao diện (wireframe/mockup) ${mockupTypeName.toLowerCase()} cho dự án sau:
    
    Tên dự án: ${values.projectName}
    
    Yêu cầu giao diện:
    ${values.requirements}
    
    Đối tượng người dùng:
    ${values.targetUsers}
    
    Các tính năng chính:
    ${values.features}
    
    ${values.stylePreferences ? `Phong cách thiết kế ưa thích: ${values.stylePreferences}` : ''}
    ${values.references ? `Tham khảo từ: ${values.references}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${fileContent ? `Thông tin từ tài liệu đính kèm: ${fileContent}` : ''}
    
    ${getMockupPromptByType(values.mockupType)}
    
    Hãy mô tả từng trang/màn hình chi tiết, bao gồm các phần tử UI, bố cục, và flow của người dùng. Đảm bảo mockup tuân thủ các nguyên tắc UX/UI hiện đại và phù hợp với đối tượng người dùng.
    
    Sử dụng cấu trúc mô tả rõ ràng với các tiêu đề và mục nhỏ để dễ đọc.
    Viết bằng tiếng Việt, chuyên nghiệp và chi tiết, nhưng có thể giữ các thuật ngữ kỹ thuật UI/UX bằng tiếng Anh.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia thiết kế giao diện UI/UX. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên sâu về thiết kế giao diện người dùng và nguyên tắc UX hiện đại.
  Nếu được yêu cầu tạo mô tả giao diện, hãy cung cấp chi tiết về bố cục, màu sắc, thành phần UI và luồng người dùng.
  Kết hợp các nguyên tắc thiết kế như sự đơn giản, tính nhất quán, và khả năng truy cập.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại giao diện
  const getMockupTypeName = (id: string): string => {
    return MOCKUP_TYPES.find(type => type.id === id)?.name || id;
  };

  // Hàm lấy phần prompt riêng cho từng loại giao diện
  const getMockupPromptByType = (type: string): string => {
    switch (type) {
      case 'web':
        return `Hãy mô tả chi tiết giao diện website, bao gồm:
        1. Header và navigation
        2. Homepage layout
        3. Các trang chính và bố cục của chúng
        4. Footer
        5. Responsive design cho desktop, tablet và mobile
        6. Các thành phần UI chính (buttons, forms, cards, v.v.)
        7. Màu sắc, font chữ và hình ảnh đề xuất
        8. Các tương tác người dùng (interactions và animations)`;
      case 'mobile':
        return `Hãy mô tả chi tiết giao diện mobile app, bao gồm:
        1. Splash screen và onboarding screens
        2. Navigation (bottom tabs, hamburger menu, v.v.)
        3. Màn hình chính và các màn hình phụ
        4. UI components chính (buttons, forms, cards, v.v.)
        5. Gestures và animations đề xuất
        6. Màu sắc, font chữ và icon style
        7. Responsive layout cho các kích thước màn hình khác nhau`;
      case 'dashboard':
        return `Hãy mô tả chi tiết giao diện dashboard, bao gồm:
        1. Sidebar navigation và top navigation
        2. Overview dashboard với các data visualizations
        3. Các màn hình chính (users, settings, analytics, v.v.)
        4. Tables, charts, và các UI components khác
        5. Filters và search functionality
        6. Responsive layout cho desktop, tablet, và mobile view
        7. Các tương tác người dùng và animations`;
      case 'ecommerce':
        return `Hãy mô tả chi tiết giao diện thương mại điện tử, bao gồm:
        1. Homepage với featured products và categories
        2. Product listing page với filters và sorting
        3. Product detail page
        4. Shopping cart và checkout process
        5. User account và order history
        6. Search functionality và navigation
        7. Mobile responsive design
        8. Các thành phần UI chủ đạo (product cards, reviews, v.v.)`;
      default:
        return '';
    }
  };

  return (
    <AgentTemplate
      title="Tạo mẫu giao diện"
      description="Tạo mô tả chi tiết về giao diện (wireframe/mockup) dựa trên yêu cầu"
      icon={<Layout className="h-6 w-6" />}
      headerIcons={[
        <PenTool className="h-5 w-5" />, 
        <Layers className="h-5 w-5" />, 
        <MousePointer className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        mockupType: "web",
        projectName: "",
        requirements: "",
        targetUsers: "",
        features: "",
        stylePreferences: "",
        references: "",
        additionalInfo: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}