import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { Type, FileText, MenuSquare, Send, TextSelect, ScrollText, MessageSquare, FileUp } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại nội dung UX
const UX_CONTENT_TYPES = [
  {
    id: "microcopy",
    name: "Microcopy",
    description: "Văn bản ngắn gọn được hiển thị trong giao diện"
  },
  {
    id: "error-message",
    name: "Thông báo lỗi",
    description: "Các thông báo lỗi và cảnh báo"
  },
  {
    id: "onboarding",
    name: "Onboarding",
    description: "Hướng dẫn người dùng mới"
  },
  {
    id: "help-text",
    name: "Văn bản trợ giúp",
    description: "Nội dung giải thích, tooltip, v.v."
  },
  {
    id: "cta",
    name: "Call to Action",
    description: "Nút bấm, liên kết và lời kêu gọi hành động"
  }
];

// Form schema
const formSchema = z.object({
  contentType: z.string({
    required_error: "Vui lòng chọn loại nội dung"
  }),
  context: z.string().min(1, { message: "Vui lòng mô tả bối cảnh/vị trí trong giao diện" }),
  purpose: z.string().min(1, { message: "Vui lòng mô tả mục đích của nội dung" }),
  styleGuide: z.string().optional(),
  characterLimit: z.string().optional(),
  additionalInfo: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function UXContent() {
  const [contentType, setContentType] = useState("microcopy");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <div className="mb-6">
        <h3 className="text-sm font-medium mb-2">Loại nội dung UX</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          {UX_CONTENT_TYPES.map(type => (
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
          {UX_CONTENT_TYPES.find(type => type.id === contentType)?.description}
        </p>
      </div>

      <FormField
        name="contentType"
        render={({ field }) => (
          <input type="hidden" {...field} value={contentType} />
        )}
      />

      <FormField
        name="context"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Bối cảnh/Vị trí trong giao diện</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết nơi nội dung sẽ xuất hiện và bối cảnh người dùng" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormDescription>
              Ví dụ: form đăng ký, trang lỗi 404, form liên hệ, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="purpose"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục đích của nội dung</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả mục đích và mục tiêu của nội dung này" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormDescription>
              Ví dụ: hướng dẫn người dùng, cảnh báo lỗi, khuyến khích hành động, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="styleGuide"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nguyên tắc style hoặc tone</FormLabel>
            <FormControl>
              <Input 
                placeholder="Mô tả nguyên tắc style hoặc tone của thương hiệu" 
                {...field} 
              />
            </FormControl>
            <FormDescription>
              Ví dụ: thân thiện, ngắn gọn, chuyên nghiệp, vui vẻ, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="characterLimit"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Giới hạn ký tự (nếu có)</FormLabel>
            <FormControl>
              <Input 
                placeholder="Số ký tự tối đa nếu có giới hạn" 
                {...field} 
              />
            </FormControl>
            <FormDescription>
              Để trống nếu không có giới hạn cụ thể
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
                placeholder="Thông tin bổ sung về người dùng, sản phẩm, hoặc yêu cầu đặc biệt" 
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
              Tải lên style guide, mẫu giao diện, wireframe, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const contentTypeName = UX_CONTENT_TYPES.find(type => type.id === values.contentType)?.name || values.contentType;
    
    return `Hãy tạo nội dung UX chất lượng cao:
    
    Loại nội dung UX: ${contentTypeName}
    Bối cảnh/Vị trí trong giao diện: ${values.context}
    Mục đích của nội dung: ${values.purpose}
    ${values.styleGuide ? `Nguyên tắc style hoặc tone: ${values.styleGuide}` : ''}
    ${values.characterLimit ? `Giới hạn ký tự: ${values.characterLimit}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${fileContent}
    
    Hãy tạo nội dung UX đáp ứng các tiêu chí sau:
    1. Phù hợp với loại nội dung UX yêu cầu (microcopy, thông báo lỗi, v.v.)
    2. Rõ ràng, ngắn gọn và dễ hiểu cho người dùng
    3. Giúp người dùng hiểu chính xác họ đang ở đâu, cần làm gì
    4. Nhất quán với nguyên tắc style/tone đã cung cấp
    5. Thân thiện với người dùng và tránh thuật ngữ kỹ thuật
    6. Tôn trọng giới hạn ký tự nếu có
    
    Hãy cung cấp ít nhất 3 phiên bản cho mỗi nội dung yêu cầu, từ ngắn gọn đến chi tiết.
    Đánh dấu rõ các phiên bản khác nhau.
    Kết quả cần viết bằng tiếng Việt và phù hợp với người dùng Việt Nam.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là trợ lý tạo nội dung UX chuyên nghiệp. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, cung cấp nội dung UX chất lượng cao theo yêu cầu.
  Đảm bảo nội dung rõ ràng, ngắn gọn, dễ hiểu và thân thiện với người dùng.
  Đưa ra nhiều phiên bản với các mức độ chi tiết khác nhau khi có thể.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  return (
    <AgentTemplate
      title="Nội dung UX"
      description="Tạo nội dung UX cho giao diện người dùng: microcopy, thông báo, hướng dẫn và nhiều hơn nữa"
      icon={<TextSelect className="h-6 w-6" />}
      headerIcons={[
        <Type className="h-5 w-5" />, 
        <ScrollText className="h-5 w-5" />, 
        <MenuSquare className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        contentType: "microcopy",
        context: "",
        purpose: "",
        styleGuide: "",
        characterLimit: "",
        additionalInfo: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}