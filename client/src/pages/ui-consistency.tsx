import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { CheckCircle, Scan, Layers, ComponentIcon } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại kiểm tra tính nhất quán
const CONSISTENCY_CHECK_TYPES = [
  {
    id: "visual",
    name: "Nhất quán hình ảnh",
    description: "Kiểm tra tính nhất quán về màu sắc, typography, khoảng cách"
  },
  {
    id: "interaction",
    name: "Nhất quán tương tác",
    description: "Kiểm tra tính nhất quán trong tương tác và phản hồi"
  },
  {
    id: "language",
    name: "Nhất quán ngôn ngữ",
    description: "Kiểm tra tính nhất quán trong nội dung, giọng điệu, từ ngữ"
  },
  {
    id: "components",
    name: "Nhất quán component",
    description: "Kiểm tra tính nhất quán trong hệ thống component"
  }
];

// Form schema
const formSchema = z.object({
  checkType: z.string({
    required_error: "Vui lòng chọn loại kiểm tra"
  }),
  productName: z.string().min(1, { message: "Vui lòng nhập tên sản phẩm" }),
  productDescription: z.string().min(1, { message: "Vui lòng nhập mô tả sản phẩm" }),
  designGuidelines: z.string().min(1, { message: "Vui lòng nhập thông tin về hướng dẫn thiết kế" }),
  platformsToCheck: z.string().min(1, { message: "Vui lòng nhập các nền tảng cần kiểm tra" }),
  keyPages: z.string().min(1, { message: "Vui lòng nhập các trang/màn hình chính" }),
  userFlows: z.string().min(1, { message: "Vui lòng nhập các luồng người dùng chính" }),
  knownIssues: z.string().optional(),
  additionalInfo: z.string().optional(),
});

export default function UIConsistency() {
  const [activeTab, setActiveTab] = useState("visual");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="checkType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại kiểm tra</FormLabel>
            <Tabs 
              defaultValue="visual" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {CONSISTENCY_CHECK_TYPES.map(type => (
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
              {CONSISTENCY_CHECK_TYPES.find(type => type.id === activeTab)?.description}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="productName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tên sản phẩm</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập tên sản phẩm hoặc ứng dụng" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="productDescription"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mô tả sản phẩm</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết về sản phẩm hoặc ứng dụng" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="designGuidelines"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Hướng dẫn thiết kế</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả style guide, design system hoặc các hướng dẫn thiết kế hiện có" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="platformsToCheck"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nền tảng kiểm tra</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các nền tảng cần kiểm tra (ví dụ: web, iOS, Android, desktop)" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="keyPages"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Các trang/màn hình chính</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê các trang hoặc màn hình chính cần kiểm tra" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="userFlows"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Luồng người dùng chính</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả các luồng người dùng chính trong sản phẩm" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="knownIssues"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Vấn đề đã biết (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả các vấn đề nhất quán đã biết hoặc đang nghi ngờ" 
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
    const checkTypeName = getCheckTypeName(values.checkType);
    
    return `Hãy thực hiện kiểm tra tính nhất quán UI/UX (${checkTypeName}) cho:
    
    Tên sản phẩm: ${values.productName}
    
    Mô tả sản phẩm:
    ${values.productDescription}
    
    Hướng dẫn thiết kế:
    ${values.designGuidelines}
    
    Nền tảng kiểm tra:
    ${values.platformsToCheck}
    
    Các trang/màn hình chính:
    ${values.keyPages}
    
    Luồng người dùng chính:
    ${values.userFlows}
    
    ${values.knownIssues ? `Vấn đề đã biết: ${values.knownIssues}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    
    ${values.checkType === 'visual' ? `
    Hãy thực hiện kiểm tra tính nhất quán hình ảnh, bao gồm:
    1. Đánh giá tính nhất quán của màu sắc (primary, secondary, accent colors)
    2. Đánh giá tính nhất quán của typography (font families, sizes, weights)
    3. Đánh giá tính nhất quán của spacing và layout
    4. Đánh giá tính nhất quán của icons và illustrations
    5. Đánh giá tính nhất quán của shadows và elevations
    6. Đánh giá tính nhất quán của UI qua các trang/màn hình
    7. Đánh giá tính nhất quán trong responsive design
    8. Đề xuất cải thiện tính nhất quán hình ảnh cụ thể
    ` : ''}
    
    ${values.checkType === 'interaction' ? `
    Hãy thực hiện kiểm tra tính nhất quán tương tác, bao gồm:
    1. Đánh giá tính nhất quán của hành vi điều hướng
    2. Đánh giá tính nhất quán của phản hồi tương tác (hover, click, tap)
    3. Đánh giá tính nhất quán của animations và transitions
    4. Đánh giá tính nhất quán của form interactions (validations, errors)
    5. Đánh giá tính nhất quán của loading states và feedback
    6. Đánh giá tính nhất quán của các cử chỉ (gestures) trên mobile
    7. Đánh giá tính nhất quán của keyboard navigation
    8. Đề xuất cải thiện tính nhất quán tương tác cụ thể
    ` : ''}
    
    ${values.checkType === 'language' ? `
    Hãy thực hiện kiểm tra tính nhất quán ngôn ngữ, bao gồm:
    1. Đánh giá tính nhất quán của giọng điệu và phong cách viết
    2. Đánh giá tính nhất quán của từ vựng và thuật ngữ
    3. Đánh giá tính nhất quán của labels và microcopy
    4. Đánh giá tính nhất quán của thông báo lỗi
    5. Đánh giá tính nhất quán của hướng dẫn và tooltips
    6. Đánh giá tính nhất quán của button text và CTAs
    7. Đánh giá tính nhất quán của nội dung qua các ngôn ngữ (nếu sản phẩm đa ngôn ngữ)
    8. Đề xuất cải thiện tính nhất quán ngôn ngữ cụ thể
    ` : ''}
    
    ${values.checkType === 'components' ? `
    Hãy thực hiện kiểm tra tính nhất quán component, bao gồm:
    1. Đánh giá tính nhất quán của các UI components chung
    2. Đánh giá tính nhất quán của các button variations
    3. Đánh giá tính nhất quán của form elements
    4. Đánh giá tính nhất quán của modals và dialogs
    5. Đánh giá tính nhất quán của cards và content containers
    6. Đánh giá tính nhất quán của navigation elements
    7. Đánh giá tính nhất quán của status indicators
    8. Đề xuất cải thiện hệ thống component cụ thể
    ` : ''}
    
    Vui lòng đưa ra đánh giá chi tiết, chỉ ra cả điểm mạnh và điểm yếu.
    Đề xuất các cải tiến cụ thể để tăng tính nhất quán.
    Đưa ra ví dụ về các "best practices" để đạt được tính nhất quán tốt hơn.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia UI/UX với chuyên môn về đánh giá tính nhất quán trong thiết kế giao diện và trải nghiệm người dùng. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Tính nhất quán hình ảnh (Visual consistency)
  - Tính nhất quán tương tác (Interaction consistency)
  - Tính nhất quán ngôn ngữ (Language consistency)
  - Tính nhất quán thành phần (Component consistency)
  
  Khi thích hợp, hãy cung cấp:
  - Các phương pháp kiểm tra tính nhất quán
  - Các công cụ hỗ trợ đánh giá tính nhất quán
  - Các nguyên tắc thiết kế để đảm bảo tính nhất quán
  - Ví dụ về best practices từ các sản phẩm nổi tiếng
  - Đề xuất cụ thể để cải thiện tính nhất quán
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại kiểm tra
  const getCheckTypeName = (id: string): string => {
    return CONSISTENCY_CHECK_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Kiểm tra tính nhất quán UI/UX"
      description="Đánh giá và cải thiện tính nhất quán trong thiết kế giao diện và trải nghiệm người dùng"
      icon={<CheckCircle className="h-6 w-6" />}
      headerIcons={[
        <Scan className="h-5 w-5" key="scan-icon" />, 
        <Layers className="h-5 w-5" key="layers-icon" />, 
        <ComponentIcon className="h-5 w-5" key="component-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        checkType: "visual",
        productName: "",
        productDescription: "",
        designGuidelines: "",
        platformsToCheck: "",
        keyPages: "",
        userFlows: "",
        knownIssues: "",
        additionalInfo: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}