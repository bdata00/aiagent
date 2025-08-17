import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { LayoutGrid, Layout, Smartphone, Square, Monitor, Blocks } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại wireframe
const WIREFRAME_TYPES = [
  {
    id: "web",
    name: "Website",
    description: "Thiết kế wireframe cho website"
  },
  {
    id: "mobile",
    name: "Mobile App",
    description: "Thiết kế wireframe cho ứng dụng di động"
  },
  {
    id: "dashboard",
    name: "Dashboard",
    description: "Thiết kế wireframe cho bảng điều khiển"
  },
  {
    id: "ecommerce",
    name: "E-commerce",
    description: "Thiết kế wireframe cho cửa hàng trực tuyến"
  }
];

// Form schema
const formSchema = z.object({
  wireframeType: z.string({
    required_error: "Vui lòng chọn loại wireframe"
  }),
  projectName: z.string().min(1, { message: "Vui lòng nhập tên dự án" }),
  projectDescription: z.string().min(1, { message: "Vui lòng nhập mô tả dự án" }),
  targetAudience: z.string().min(1, { message: "Vui lòng nhập đối tượng người dùng" }),
  mainFeatures: z.string().min(1, { message: "Vui lòng nhập tính năng chính" }),
  designPreferences: z.string().min(1, { message: "Vui lòng nhập yêu cầu thiết kế" }),
  layoutComplex: z.string().min(1, { message: "Vui lòng chọn độ phức tạp của layout" }),
  referenceLinks: z.string().optional(),
  additionalInfo: z.string().optional(),
});

export default function WireframeDesign() {
  const [activeTab, setActiveTab] = useState("web");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="wireframeType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại wireframe</FormLabel>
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
                {WIREFRAME_TYPES.map(type => (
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
              {WIREFRAME_TYPES.find(type => type.id === activeTab)?.description}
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
                placeholder="Nhập tên dự án" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="projectDescription"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mô tả dự án</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết về dự án" 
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
            <FormLabel>Đối tượng người dùng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả đối tượng người dùng mục tiêu" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="mainFeatures"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tính năng chính</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê các tính năng chính của dự án" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="designPreferences"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Yêu cầu thiết kế</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả yêu cầu thiết kế và phong cách" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="layoutComplex"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Độ phức tạp của layout</FormLabel>
            <Select 
              onValueChange={field.onChange} 
              defaultValue={field.value}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn độ phức tạp" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="simple">Đơn giản</SelectItem>
                <SelectItem value="medium">Trung bình</SelectItem>
                <SelectItem value="complex">Phức tạp</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="referenceLinks"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Links tham khảo (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Nhập links đến các website tham khảo" 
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
                placeholder="Thông tin bổ sung hoặc yêu cầu đặc biệt" 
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
  const generatePrompt = (values: any) => {
    const wireframeTypeName = getWireframeTypeName(values.wireframeType);
    
    return `Hãy thiết kế wireframe cho ${wireframeTypeName} dựa trên thông tin sau:
    
    Tên dự án: ${values.projectName}
    
    Mô tả dự án:
    ${values.projectDescription}
    
    Đối tượng người dùng:
    ${values.targetAudience}
    
    Tính năng chính:
    ${values.mainFeatures}
    
    Yêu cầu thiết kế:
    ${values.designPreferences}
    
    Độ phức tạp layout: ${values.layoutComplex}
    
    ${values.referenceLinks ? `Links tham khảo: ${values.referenceLinks}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    
    ${values.wireframeType === 'web' ? `
    Hãy thiết kế wireframe cho website, bao gồm:
    1. Layout tổng thể website
    2. Header với navigation và search
    3. Mô tả chi tiết các trang chính
    4. Footer với thông tin liên hệ và links
    5. Main content areas
    6. Layout thân thiện với mobile
    7. Responsive breakpoints
    8. Gợi ý về bố cục và thứ tự các thành phần
    ` : ''}
    
    ${values.wireframeType === 'mobile' ? `
    Hãy thiết kế wireframe cho ứng dụng di động, bao gồm:
    1. Cấu trúc tổng thể ứng dụng
    2. Luồng điều hướng chính
    3. Mô tả chi tiết màn hình chính và các màn hình quan trọng
    4. Các thành phần UI chính:
       - Navigation bar
       - Tab bar
       - Content areas
       - Cards và lists
       - Forms và inputs
       - Buttons và controls
    5. Tương tác và cử chỉ điều khiển
    6. Lưu ý về thiết kế cho Android và iOS
    7. Gợi ý về bố cục và thứ tự các thành phần
    8. Lưu ý về UX cho mobile
    ` : ''}
    
    ${values.wireframeType === 'dashboard' ? `
    Hãy thiết kế wireframe cho dashboard, bao gồm:
    1. Layout tổng thể dashboard
    2. Cấu trúc navigation và menu
    3. Mô tả chi tiết các khu vực hiển thị dữ liệu:
       - KPIs và metrics
       - Charts và graphs
       - Tables và lists
       - Cards và widgets
    4. Data visualization components
    5. Filtering và time period controls
    6. User settings và preferences
    7. Notifications và alerts
    8. Responsive considerations
    ` : ''}
    
    ${values.wireframeType === 'ecommerce' ? `
    Hãy thiết kế wireframe cho website thương mại điện tử, bao gồm:
    1. Layout tổng thể website
    2. Mô tả chi tiết các trang chính:
       - Trang chủ
       - Danh mục sản phẩm
       - Trang chi tiết sản phẩm
       - Giỏ hàng
       - Thanh toán
       - Tài khoản người dùng
    3. Navigation và search functionality
    4. Product filtering và sorting
    5. Product cards và lists
    6. Product recommendations
    7. Cart và checkout flow
    8. Responsive considerations
    ` : ''}
    
    Vui lòng mô tả wireframe với sự chi tiết cao. Sử dụng cú pháp ASCII để mô tả layout nếu phù hợp.
    Tập trung vào cấu trúc và bố cục, không cần mô tả màu sắc hay hình ảnh cụ thể.
    Đề xuất các best practices và nguyên tắc thiết kế UX phù hợp.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia thiết kế UX/UI với chuyên môn về thiết kế wireframe và mockup. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, đưa ra phân tích dựa trên kiến thức chuyên môn về thiết kế UX/UI, wireframing, và nguyên tắc thiết kế giao diện người dùng.
  Hãy tư vấn về cấu trúc, bố cục, và các thành phần giao diện phù hợp dựa trên loại dự án, đối tượng người dùng, và các yêu cầu chức năng.
  Khi thích hợp, hãy cung cấp mô tả chi tiết về wireframe hoặc sử dụng cú pháp ASCII để minh họa khu vực giao diện.
  Đề xuất các nguyên tắc thiết kế UX/UI, các thực tiễn tốt nhất, và giải pháp cho các vấn đề thiết kế cụ thể.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại wireframe
  const getWireframeTypeName = (id: string): string => {
    return WIREFRAME_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Hỗ trợ thiết kế wireframe"
      description="Thiết kế wireframe cho website, ứng dụng di động và giao diện người dùng"
      icon={<LayoutGrid className="h-6 w-6" />}
      headerIcons={[
        <Monitor className="h-5 w-5" key="monitor-icon" />, 
        <Smartphone className="h-5 w-5" key="smartphone-icon" />, 
        <Layout className="h-5 w-5" key="layout-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        wireframeType: "web",
        projectName: "",
        projectDescription: "",
        targetAudience: "",
        mainFeatures: "",
        designPreferences: "",
        layoutComplex: "medium",
        referenceLinks: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}