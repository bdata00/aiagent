import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { FileText, MessageSquare, Users, Wand2, FileUp, PencilLine } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Định nghĩa các loại nội dung Marketing
const CONTENT_TYPES = [
  {
    id: "email",
    name: "Email Marketing",
    description: "Tạo nội dung email quảng bá sản phẩm hoặc dịch vụ"
  },
  {
    id: "social",
    name: "Mạng xã hội",
    description: "Tạo bài đăng trên mạng xã hội"
  },
  {
    id: "blog",
    name: "Bài viết Blog",
    description: "Tạo nội dung blog cho website"
  },
  {
    id: "landing",
    name: "Landing Page",
    description: "Tạo nội dung cho trang đích"
  },
  {
    id: "ad",
    name: "Quảng cáo",
    description: "Tạo nội dung quảng cáo ngắn gọn"
  }
];

// Form schema
const formSchema = z.object({
  contentType: z.string({
    required_error: "Vui lòng chọn loại nội dung"
  }),
  product: z.string().min(1, { message: "Vui lòng nhập tên sản phẩm hoặc dịch vụ" }),
  audience: z.string().min(1, { message: "Vui lòng mô tả đối tượng mục tiêu" }),
  tone: z.string().default("professional"),
  additionalInfo: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function ContentCreator() {
  const [contentType, setContentType] = useState("email");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <div className="mb-6">
        <h3 className="text-sm font-medium mb-2">Loại nội dung</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          {CONTENT_TYPES.map(type => (
            <Button 
              key={type.id}
              variant={contentType === type.id ? "default" : "outline"}
              onClick={() => {
                setContentType(type.id);
              }}
              style={contentType === type.id 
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
          {CONTENT_TYPES.find(type => type.id === contentType)?.description}
        </p>
      </div>

      <FormField
        name="contentType"
        render={({ field }) => (
          <input type="hidden" {...field} value={contentType} />
        )}
      />

      <FormField
        name="product"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Sản phẩm / Dịch vụ</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập tên sản phẩm hoặc dịch vụ của bạn" 
                {...field} 
              />
            </FormControl>
            <FormDescription>
              Tên và mô tả ngắn về sản phẩm hoặc dịch vụ
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="audience"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Đối tượng mục tiêu</FormLabel>
            <FormControl>
              <Input 
                placeholder="Mô tả đối tượng mục tiêu của bạn" 
                {...field} 
              />
            </FormControl>
            <FormDescription>
              Ví dụ: nhân viên văn phòng 25-35 tuổi, các doanh nghiệp vừa và nhỏ
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="tone"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Giọng điệu</FormLabel>
            <Select 
              onValueChange={field.onChange} 
              defaultValue={field.value}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn giọng điệu" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="professional">Chuyên nghiệp</SelectItem>
                <SelectItem value="friendly">Thân thiện</SelectItem>
                <SelectItem value="casual">Thoải mái</SelectItem>
                <SelectItem value="enthusiastic">Hào hứng</SelectItem>
                <SelectItem value="urgent">Khẩn cấp</SelectItem>
              </SelectContent>
            </Select>
            <FormDescription>
              Giọng điệu của nội dung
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
                placeholder="Thêm thông tin chi tiết để cải thiện kết quả" 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormDescription>
              Tính năng, lợi ích, hoặc thông điệp cụ thể bạn muốn nhấn mạnh
            </FormDescription>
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
              Tải lên thông tin về sản phẩm, hồ sơ công ty, ý tưởng nội dung, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const contentTypeName = CONTENT_TYPES.find(type => type.id === values.contentType)?.name || values.contentType;
    const toneDescription = getToneDescription(values.tone);
    
    return `Hãy tạo nội dung Marketing chất lượng cao:
    
    Loại nội dung: ${contentTypeName}
    Sản phẩm/Dịch vụ: ${values.product}
    Đối tượng mục tiêu: ${values.audience}
    Giọng điệu: ${toneDescription}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${fileContent}
    
    Hãy tạo nội dung đáp ứng các tiêu chí sau:
    1. Phù hợp với loại nội dung yêu cầu (email, mạng xã hội, blog, etc.)
    2. Tập trung vào đối tượng mục tiêu đã xác định
    3. Nhấn mạnh giá trị và lợi ích cho khách hàng
    4. Sử dụng giọng điệu phù hợp với yêu cầu
    5. Có cấu trúc rõ ràng, dễ đọc và thu hút
    6. Kết thúc với lời kêu gọi hành động mạnh mẽ (nếu phù hợp)
    
    Hãy trả về nội dung hoàn chỉnh, đã định dạng và sẵn sàng sử dụng.
    Kết quả cần viết bằng tiếng Việt và phù hợp với thị trường Việt Nam.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là trợ lý tạo nội dung Marketing chuyên nghiệp. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, cung cấp nội dung marketing chất lượng cao, phù hợp với yêu cầu cụ thể.
  Đảm bảo nội dung hướng tới đối tượng mục tiêu, nhấn mạnh giá trị và có cấu trúc rõ ràng.
  Nếu được yêu cầu, hãy cung cấp nội dung hoàn chỉnh, đã định dạng và sẵn sàng sử dụng.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy mô tả về giọng điệu
  const getToneDescription = (tone: string): string => {
    switch (tone) {
      case "professional":
        return "Chuyên nghiệp, trang trọng";
      case "friendly":
        return "Thân thiện, gần gũi";
      case "casual":
        return "Thoải mái, hàng ngày";
      case "enthusiastic":
        return "Hào hứng, năng động";
      case "urgent":
        return "Khẩn cấp, tạo cảm giác cần hành động ngay";
      default:
        return tone;
    }
  };

  return (
    <AgentTemplate
      title="Tạo nội dung Marketing"
      description="Công cụ tạo nội dung Marketing tự động cho email, blog, và các kênh truyền thông xã hội"
      icon={<FileText className="h-6 w-6" />}
      headerIcons={[
        <PencilLine className="h-5 w-5" />, 
        <Users className="h-5 w-5" />, 
        <Wand2 className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        contentType: "email",
        product: "",
        audience: "",
        tone: "professional",
        additionalInfo: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}