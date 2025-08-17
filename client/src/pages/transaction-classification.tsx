import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { BarChart3, Tags, CircleDollarSign, PiggyBank, ActivitySquare } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại phân loại giao dịch
const CLASSIFICATION_TYPES = [
  {
    id: "expenses",
    name: "Chi phí",
    description: "Phân loại các giao dịch chi phí"
  },
  {
    id: "revenue",
    name: "Doanh thu",
    description: "Phân loại các giao dịch doanh thu"
  },
  {
    id: "accounts",
    name: "Tài khoản",
    description: "Phân loại giao dịch theo tài khoản kế toán"
  },
  {
    id: "tax",
    name: "Thuế",
    description: "Phân loại giao dịch theo mục đích thuế"
  }
];

// Form schema
const formSchema = z.object({
  classificationType: z.string({
    required_error: "Vui lòng chọn loại phân loại"
  }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  companyInfo: z.string().min(1, { message: "Vui lòng nhập thông tin công ty" }),
  currentSystem: z.string().min(1, { message: "Vui lòng mô tả hệ thống hiện tại" }),
  transactionData: z.string().min(1, { message: "Vui lòng cung cấp mẫu dữ liệu giao dịch" }),
  classificationGoals: z.string().min(1, { message: "Vui lòng mô tả mục tiêu phân loại" }),
  accountingSoftware: z.string().min(1, { message: "Vui lòng nhập phần mềm kế toán đang sử dụng" }),
  additionalRequirements: z.string().optional(),
  attachedFile: z.string().optional(),
});

export default function TransactionClassification() {
  const [activeTab, setActiveTab] = useState("expenses");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="classificationType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại phân loại</FormLabel>
            <Tabs 
              defaultValue="expenses" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {CLASSIFICATION_TYPES.map(type => (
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
              {CLASSIFICATION_TYPES.find(type => type.id === activeTab)?.description}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="companyName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tên công ty</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập tên công ty" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="companyInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin công ty</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả ngành nghề, quy mô và đặc điểm công ty" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="currentSystem"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Hệ thống hiện tại</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả cách thức phân loại giao dịch hiện tại của công ty" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="transactionData"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mẫu dữ liệu giao dịch</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Cung cấp một số mẫu giao dịch cần phân loại" 
                {...field} 
                rows={4}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="classificationGoals"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu phân loại</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả mục tiêu cần đạt được với hệ thống phân loại mới" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="accountingSoftware"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Phần mềm kế toán</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập phần mềm kế toán công ty đang sử dụng" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="additionalRequirements"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Yêu cầu bổ sung (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Các yêu cầu hoặc đặc điểm bổ sung cho hệ thống phân loại" 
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
  const generatePrompt = (values: any, fileContent?: string) => {
    const classificationTypeName = getClassificationTypeName(values.classificationType);
    
    return `Hãy thiết kế hệ thống phân loại giao dịch ${classificationTypeName} dựa trên thông tin sau:
    
    Tên công ty: ${values.companyName}
    
    Thông tin công ty:
    ${values.companyInfo}
    
    Hệ thống hiện tại:
    ${values.currentSystem}
    
    Mẫu dữ liệu giao dịch:
    ${values.transactionData}
    
    Mục tiêu phân loại:
    ${values.classificationGoals}
    
    Phần mềm kế toán đang sử dụng:
    ${values.accountingSoftware}
    
    ${values.additionalRequirements ? `Yêu cầu bổ sung: ${values.additionalRequirements}` : ''}

    ${fileContent ? `Dữ liệu từ tài liệu đính kèm:
    ${fileContent}` : ''}
    
    ${values.classificationType === 'expenses' ? `
    Hãy thiết kế hệ thống phân loại chi phí, bao gồm:
    1. Mô tả tổng quan về hệ thống phân loại chi phí
    2. Cấu trúc phân loại chi phí chi tiết:
       - Danh mục chi phí cấp 1
       - Danh mục chi phí cấp 2
       - Danh mục chi phí cấp 3 (nếu cần)
    3. Quy tắc phân loại và phương pháp áp dụng:
       - Các tiêu chí phân loại
       - Quy trình phân loại tự động
       - Xử lý các trường hợp ngoại lệ
    4. Ví dụ áp dụng cụ thể với dữ liệu mẫu đã cung cấp
    5. Các báo cáo và phân tích có thể thực hiện:
       - Phân tích chi phí theo thời gian
       - Phân tích chi phí theo bộ phận
       - So sánh với ngân sách
    6. Giải pháp tích hợp với phần mềm kế toán đang sử dụng
    7. Cách thức triển khai và đào tạo
    8. Lợi ích và đánh giá ROI
    
    Cung cấp giải pháp thực tế, chi tiết và khả thi, phù hợp với môi trường doanh nghiệp Việt Nam.
    ` : ''}
    
    ${values.classificationType === 'revenue' ? `
    Hãy thiết kế hệ thống phân loại doanh thu, bao gồm:
    1. Mô tả tổng quan về hệ thống phân loại doanh thu
    2. Cấu trúc phân loại doanh thu chi tiết:
       - Phân loại theo sản phẩm/dịch vụ
       - Phân loại theo kênh bán hàng
       - Phân loại theo khu vực địa lý
       - Phân loại theo phân khúc khách hàng
    3. Quy tắc phân loại và phương pháp áp dụng:
       - Các tiêu chí phân loại
       - Quy trình phân loại tự động
       - Xử lý các trường hợp đặc biệt
    4. Ví dụ áp dụng cụ thể với dữ liệu mẫu đã cung cấp
    5. Các báo cáo và phân tích có thể thực hiện:
       - Phân tích xu hướng doanh thu
       - Phân tích hiệu quả kênh bán hàng
       - Phân tích đóng góp theo sản phẩm/dịch vụ
    6. Giải pháp tích hợp với phần mềm kế toán đang sử dụng
    7. Cách thức triển khai và đào tạo
    8. Lợi ích và đánh giá ROI
    
    Cung cấp giải pháp thực tế, chi tiết và khả thi, phù hợp với môi trường doanh nghiệp Việt Nam.
    ` : ''}
    
    ${values.classificationType === 'accounts' ? `
    Hãy thiết kế hệ thống phân loại giao dịch theo tài khoản kế toán, bao gồm:
    1. Mô tả tổng quan về hệ thống phân loại theo tài khoản
    2. Cấu trúc hệ thống tài khoản kế toán chi tiết:
       - Các tài khoản cấp 1 (theo hệ thống kế toán Việt Nam)
       - Các tài khoản cấp 2
       - Các tài khoản cấp 3 và cấp 4 (nếu cần)
    3. Quy tắc phân loại và phương pháp áp dụng:
       - Các tiêu chí định khoản
       - Quy trình phân loại tự động
       - Xử lý các trường hợp phức tạp
    4. Ví dụ áp dụng cụ thể với dữ liệu mẫu đã cung cấp
    5. Các báo cáo và phân tích có thể thực hiện:
       - Sổ cái và sổ chi tiết
       - Báo cáo tài chính
       - Báo cáo quản trị
    6. Giải pháp tích hợp với phần mềm kế toán đang sử dụng
    7. Cách thức triển khai và đào tạo
    8. Lợi ích và đánh giá ROI
    
    Cung cấp giải pháp thực tế, chi tiết và khả thi, phù hợp với môi trường doanh nghiệp Việt Nam.
    ` : ''}
    
    ${values.classificationType === 'tax' ? `
    Hãy thiết kế hệ thống phân loại giao dịch theo mục đích thuế, bao gồm:
    1. Mô tả tổng quan về hệ thống phân loại thuế
    2. Cấu trúc phân loại thuế chi tiết:
       - Phân loại cho thuế GTGT (thuế đầu vào, đầu ra, không chịu thuế)
       - Phân loại cho thuế TNDN (chi phí được trừ, không được trừ)
       - Phân loại cho các loại thuế khác
    3. Quy tắc phân loại và phương pháp áp dụng:
       - Các tiêu chí phân loại
       - Quy trình phân loại tự động
       - Xử lý các trường hợp đặc biệt
    4. Ví dụ áp dụng cụ thể với dữ liệu mẫu đã cung cấp
    5. Các báo cáo và phân tích có thể thực hiện:
       - Báo cáo thuế GTGT
       - Tính toán thuế TNDN
       - Dự báo nghĩa vụ thuế
    6. Giải pháp tích hợp với phần mềm kế toán đang sử dụng
    7. Cách thức triển khai và đào tạo
    8. Lợi ích và đánh giá ROI
    
    Cung cấp giải pháp thực tế, chi tiết và khả thi, phù hợp với môi trường doanh nghiệp Việt Nam.
    ` : ''}
    
    Vui lòng thiết kế hệ thống phân loại giao dịch chi tiết, tuân thủ chuẩn mực kế toán Việt Nam.
    Đưa ra các giải pháp thực tế và khả thi, có thể triển khai ngay.
    Tập trung vào việc tự động hóa quy trình phân loại và giảm thiểu sai sót.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia kế toán với kiến thức chuyên sâu về phân loại giao dịch kế toán, hệ thống tài khoản và quy trình kế toán. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Phân loại giao dịch kế toán theo mục đích sử dụng
  - Hệ thống tài khoản kế toán Việt Nam
  - Quy tắc định khoản và phân loại giao dịch
  - Phân loại giao dịch cho mục đích thuế
  - Tự động hóa và số hóa quy trình kế toán
  
  Khi thích hợp, hãy cung cấp:
  - Cấu trúc phân loại kế toán phù hợp
  - Quy tắc phân loại cụ thể
  - Ví dụ về cách phân loại các giao dịch phức tạp
  - Lưu ý về tuân thủ các quy định kế toán
  - Giải pháp tự động hóa quy trình phân loại
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại phân loại
  const getClassificationTypeName = (id: string): string => {
    return CLASSIFICATION_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Phân loại giao dịch"
      description="Thiết kế hệ thống phân loại giao dịch kế toán phù hợp với doanh nghiệp"
      icon={<BarChart3 className="h-6 w-6" />}
      headerIcons={[
        <Tags className="h-5 w-5" key="tags-icon" />, 
        <CircleDollarSign className="h-5 w-5" key="dollar-icon" />, 
        <PiggyBank className="h-5 w-5" key="piggy-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        classificationType: "expenses",
        companyName: "",
        companyInfo: "",
        currentSystem: "",
        transactionData: "",
        classificationGoals: "",
        accountingSoftware: "",
        additionalRequirements: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}