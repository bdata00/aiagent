import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { User, UserCheck, Users, BadgePercent, CalendarCheck, CheckCircle2, Divide } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại đánh giá khách hàng
const EVALUATION_TYPES = [
  {
    id: "b2b",
    name: "B2B",
    description: "Đánh giá khách hàng doanh nghiệp"
  },
  {
    id: "b2c",
    name: "B2C",
    description: "Đánh giá khách hàng cá nhân"
  },
  {
    id: "cold",
    name: "Cold Lead",
    description: "Đánh giá khách hàng tiềm năng mới"
  },
  {
    id: "warm",
    name: "Warm Lead",
    description: "Đánh giá khách hàng tiềm năng đã tương tác"
  }
];

// Form schema
const formSchema = z.object({
  evaluationType: z.string({
    required_error: "Vui lòng chọn loại đánh giá"
  }),
  leadInfo: z.string().min(1, { message: "Vui lòng cung cấp thông tin về khách hàng tiềm năng" }),
  companyInfo: z.string().optional(),
  history: z.string().optional(),
  budget: z.string().optional(),
  goals: z.string().min(1, { message: "Vui lòng xác định mục tiêu đánh giá" }),
  industry: z.string().optional(),
  additionalInfo: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function LeadEvaluation() {
  const [evaluationType, setEvaluationType] = useState("b2b");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <div className="mb-6">
        <h3 className="text-sm font-medium mb-2">Loại đánh giá</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          {EVALUATION_TYPES.map(type => (
            <Button 
              key={type.id}
              variant={evaluationType === type.id ? "default" : "outline"}
              onClick={() => setEvaluationType(type.id)}
              style={evaluationType === type.id 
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
          {EVALUATION_TYPES.find(type => type.id === evaluationType)?.description}
        </p>
      </div>

      <FormField
        name="evaluationType"
        render={({ field }) => (
          <input type="hidden" {...field} value={evaluationType} />
        )}
      />

      <FormField
        name="leadInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin khách hàng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Tên, thông tin liên hệ, vị trí, quyền quyết định, etc." 
                {...field} 
                rows={3}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {(evaluationType === "b2b" || evaluationType === "warm") && (
        <FormField
          name="companyInfo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Thông tin công ty</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Quy mô, ngành, thị trường, đối thủ cạnh tranh, website..." 
                  {...field} 
                  rows={2}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      <FormField
        name="history"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Lịch sử tương tác</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các tương tác trước đây, cuộc gọi, email, họp, feedback..." 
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
            <FormLabel>Ngân sách dự kiến</FormLabel>
            <FormControl>
              <Input 
                placeholder="Dự kiến ngân sách của khách hàng" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="goals"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu của khách hàng</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mục tiêu, vấn đề cần giải quyết, kết quả mong muốn..." 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="industry"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Ngành nghề / Lĩnh vực</FormLabel>
            <FormControl>
              <Input 
                placeholder="Ngành nghề hoặc lĩnh vực của khách hàng" 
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
                placeholder="Các thông tin khác có thể hữu ích cho việc đánh giá" 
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
                    accept: "text/*,.pdf,.docx,.xlsx,.pptx,.txt,.csv",
                    onSuccess: (content, name) => {
                      setUploadedFormFile(content);
                      setFormFileName(name);
                      field.onChange(content);
                    },
                  });
                }}
              >
                <User className="h-4 w-4 mr-1" />
                Tải tệp tin lên
              </Button>
              {formFileName && (
                <p className="text-sm text-gray-500">{formFileName}</p>
              )}
            </div>
            <FormDescription>
              Tải lên hồ sơ khách hàng, ghi chú cuộc gọi, email, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const evaluationTypeName = EVALUATION_TYPES.find(type => type.id === values.evaluationType)?.name || values.evaluationType;
    return `Hãy đánh giá chi tiết khách hàng tiềm năng sau (loại ${evaluationTypeName}):
    
    Thông tin khách hàng: ${values.leadInfo}
    ${values.companyInfo ? `Thông tin công ty: ${values.companyInfo}` : ''}
    ${values.history ? `Lịch sử tương tác: ${values.history}` : ''}
    ${values.budget ? `Ngân sách dự kiến: ${values.budget}` : ''}
    Mục tiêu của khách hàng: ${values.goals}
    ${values.industry ? `Ngành nghề / Lĩnh vực: ${values.industry}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${fileContent}
    
    Hãy đưa ra đánh giá chi tiết, bao gồm:
    1. Mức độ phù hợp với sản phẩm/dịch vụ của công ty (thang điểm 1-10)
    2. Khả năng chuyển đổi thành khách hàng (thang điểm 1-10)
    3. Chiến lược tiếp cận phù hợp nhất
    4. Các điểm cần lưu ý khi giao tiếp
    5. Dự đoán chu kỳ bán hàng
    6. Các câu hỏi tiếp theo cần hỏi
    7. Đề xuất giải pháp/sản phẩm phù hợp
    
    Kết quả trả về phải dễ đọc, có định dạng rõ ràng với các phần được chia thành mục. Hãy viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là trợ lý đánh giá khách hàng tiềm năng chuyên nghiệp. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, đưa ra lời khuyên cụ thể về cách đánh giá, phân loại và tiếp cận khách hàng tiềm năng.
  Nếu có thông tin về khách hàng cụ thể, hãy đưa ra đánh giá và chiến lược phù hợp.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  return (
    <AgentTemplate
      title="Đánh giá Khách hàng tiềm năng"
      description="Phân loại và đánh giá mức độ tiềm năng của khách hàng dựa trên thông tin cung cấp"
      icon={<UserCheck className="h-6 w-6" />}
      headerIcons={[
        <User className="h-5 w-5" />, 
        <BadgePercent className="h-5 w-5" />, 
        <CalendarCheck className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        evaluationType: "b2b",
        leadInfo: "",
        companyInfo: "",
        history: "",
        budget: "",
        goals: "",
        industry: "",
        additionalInfo: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}