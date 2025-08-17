import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { Scroll, MessageSquare, Users, PenSquare, FileUp, ArrowRightCircle } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại kịch bản bán hàng
const SCRIPT_TYPES = [
  {
    id: "cold_call",
    name: "Gọi điện mới",
    description: "Kịch bản gọi điện lần đầu cho khách hàng mới"
  },
  {
    id: "follow_up",
    name: "Theo dõi",
    description: "Kịch bản theo dõi sau cuộc gọi/email đầu tiên"
  },
  {
    id: "demo",
    name: "Demo sản phẩm",
    description: "Kịch bản trình bày/demo sản phẩm"
  },
  {
    id: "closing",
    name: "Chốt đơn",
    description: "Kịch bản đàm phán và chốt đơn hàng"
  }
];

// Các cấp độ khách hàng
const CUSTOMER_LEVELS = [
  { id: "decision_maker", name: "Người quyết định" },
  { id: "influencer", name: "Người ảnh hưởng" },
  { id: "user", name: "Người dùng" },
  { id: "mixed", name: "Hỗn hợp" }
];

// Form schema
const formSchema = z.object({
  scriptType: z.string({
    required_error: "Vui lòng chọn loại kịch bản"
  }),
  customerLevel: z.string({
    required_error: "Vui lòng chọn cấp độ khách hàng"
  }),
  productInfo: z.string().min(1, { message: "Vui lòng cung cấp thông tin sản phẩm/dịch vụ" }),
  customerInfo: z.string().min(1, { message: "Vui lòng cung cấp thông tin khách hàng" }),
  painPoints: z.string().min(1, { message: "Vui lòng mô tả điểm đau của khách hàng" }),
  valueProposition: z.string().min(1, { message: "Vui lòng nêu giá trị cốt lõi của sản phẩm/dịch vụ" }),
  objections: z.string().optional(),
  additionalInfo: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function SalesScript() {
  const [scriptType, setScriptType] = useState("cold_call");
  const [customerLevel, setCustomerLevel] = useState("decision_maker");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <div className="mb-6">
        <h3 className="text-sm font-medium mb-2">Loại kịch bản</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          {SCRIPT_TYPES.map(type => (
            <Button 
              key={type.id}
              variant={scriptType === type.id ? "default" : "outline"}
              onClick={() => {
                setScriptType(type.id);
              }}
              style={scriptType === type.id 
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
          {SCRIPT_TYPES.find(type => type.id === scriptType)?.description}
        </p>
      </div>

      <FormField
        name="scriptType"
        render={({ field }) => (
          <input type="hidden" {...field} value={scriptType} />
        )}
      />

      <FormField
        name="customerLevel"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Cấp độ khách hàng</FormLabel>
            <Select 
              value={field.value} 
              onValueChange={(value) => {
                field.onChange(value);
                setCustomerLevel(value);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Chọn cấp độ khách hàng" />
              </SelectTrigger>
              <SelectContent>
                {CUSTOMER_LEVELS.map(level => (
                  <SelectItem key={level.id} value={level.id}>
                    {level.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormDescription>
              Cấp độ khách hàng sẽ ảnh hưởng đến cách tiếp cận và nội dung kịch bản
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="productInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin sản phẩm/dịch vụ</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả chi tiết sản phẩm/dịch vụ, đặc điểm nổi bật, giá cả, v.v." 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="customerInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin khách hàng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Thông tin về khách hàng mục tiêu, nhu cầu, vị trí trong công ty, v.v." 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="painPoints"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Điểm đau của khách hàng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các vấn đề, thách thức hoặc đau đớn mà khách hàng đang gặp phải" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="valueProposition"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Đề xuất giá trị</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Giá trị cốt lõi mà sản phẩm/dịch vụ của bạn cung cấp, lợi ích chính" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="objections"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Phản đối thường gặp</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các phản đối thường gặp từ khách hàng và cách bạn muốn xử lý" 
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
                placeholder="Bất kỳ thông tin bổ sung nào có thể giúp tạo kịch bản tốt hơn" 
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
              Tải lên hồ sơ sản phẩm, thông tin khách hàng, thông tin cạnh tranh, kịch bản hiện tại, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const scriptTypeName = SCRIPT_TYPES.find(type => type.id === values.scriptType)?.name || values.scriptType;
    const customerLevelName = CUSTOMER_LEVELS.find(level => level.id === values.customerLevel)?.name || values.customerLevel;
    
    return `Hãy tạo kịch bản bán hàng chi tiết:
    
    Loại kịch bản: ${scriptTypeName}
    Cấp độ khách hàng: ${customerLevelName}
    Thông tin sản phẩm/dịch vụ: ${values.productInfo}
    Thông tin khách hàng: ${values.customerInfo}
    Điểm đau của khách hàng: ${values.painPoints}
    Đề xuất giá trị: ${values.valueProposition}
    ${values.objections ? `Phản đối thường gặp: ${values.objections}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${fileContent}
    
    Hãy tạo kịch bản bán hàng chi tiết bao gồm:
    1. Lời mở đầu gây ấn tượng và tạo sự quan tâm
    2. Các câu hỏi khám phá nhu cầu khách hàng
    3. Phần trình bày giá trị và lợi ích tương ứng với nhu cầu
    4. Cách xử lý các phản đối phổ biến
    5. Các chiến thuật chốt đơn phù hợp
    6. Các câu hỏi theo dõi và bước tiếp theo
    
    Kết quả trả về phải trình bày như một kịch bản đối thoại thực tế với cả phần nói của người bán và phản ứng có thể có của khách hàng.
    Hãy đảm bảo kịch bản tuân thủ mô hình bán hàng hiện đại, tập trung vào giá trị và giải quyết vấn đề chứ không áp đặt.
    Kịch bản phải dễ đọc, có cấu trúc rõ ràng. Hãy viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là trợ lý tạo kịch bản bán hàng chuyên nghiệp. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, đưa ra lời khuyên cụ thể về cách xây dựng kịch bản bán hàng hiệu quả.
  Nếu được yêu cầu, hãy tạo kịch bản đối thoại mẫu để minh họa các kỹ thuật bán hàng hiệu quả.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  return (
    <AgentTemplate
      title="Kịch bản bán hàng"
      description="Tạo kịch bản bán hàng được cá nhân hóa dựa trên sản phẩm và đối tượng khách hàng"
      icon={<Scroll className="h-6 w-6" />}
      headerIcons={[
        <MessageSquare className="h-5 w-5" />, 
        <Users className="h-5 w-5" />, 
        <ArrowRightCircle className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        scriptType: "cold_call",
        customerLevel: "decision_maker",
        productInfo: "",
        customerInfo: "",
        painPoints: "",
        valueProposition: "",
        objections: "",
        additionalInfo: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}