import { useState } from "react";
import { z } from "zod";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { THEME } from "@/lib/constants";
import { AlertTriangle, ShieldAlert, FileWarning, Scale, CheckCircle2 } from "lucide-react";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại kiểm tra lỗi kế toán
const ERROR_CHECK_TYPES = [
  {
    id: "data-integrity",
    name: "Tính nhất quán dữ liệu",
    description: "Kiểm tra tính nhất quán và hợp lệ của dữ liệu kế toán"
  },
  {
    id: "compliance",
    name: "Tuân thủ chuẩn mực",
    description: "Kiểm tra việc tuân thủ chuẩn mực kế toán"
  },
  {
    id: "internal-controls",
    name: "Kiểm soát nội bộ",
    description: "Kiểm tra hiệu quả của hệ thống kiểm soát nội bộ"
  },
  {
    id: "audit-readiness",
    name: "Sẵn sàng kiểm toán",
    description: "Kiểm tra sẵn sàng cho quy trình kiểm toán"
  }
];

// Form schema
const formSchema = z.object({
  checkType: z.string({
    required_error: "Vui lòng chọn loại kiểm tra"
  }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  companyInfo: z.string().min(1, { message: "Vui lòng nhập thông tin công ty" }),
  accountingData: z.string().min(1, { message: "Vui lòng cung cấp dữ liệu kế toán" }),
  accountingStandard: z.string().min(1, { message: "Vui lòng chọn chuẩn mực kế toán" }),
  accountingPeriod: z.string().min(1, { message: "Vui lòng nhập kỳ kế toán" }),
  specificConcerns: z.string().optional(),
  attachedFile: z.string().optional(),
});

export default function AccountingErrorCheck() {
  const [activeTab, setActiveTab] = useState("data-integrity");
  
  // Custom form content cho Agent Template
  const customFormContent = (
    <>
      <FormField
        name="checkType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại kiểm tra</FormLabel>
            <Tabs 
              defaultValue="data-integrity" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {ERROR_CHECK_TYPES.map(type => (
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
              {ERROR_CHECK_TYPES.find(type => type.id === activeTab)?.description}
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
                placeholder="Mô tả chi tiết về công ty, ngành nghề, quy mô" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="accountingData"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Dữ liệu kế toán</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Cung cấp dữ liệu kế toán cần kiểm tra" 
                {...field} 
                rows={4}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="accountingStandard"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Chuẩn mực kế toán</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn chuẩn mực kế toán" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="VAS">Chuẩn mực Kế toán Việt Nam (VAS)</SelectItem>
                <SelectItem value="IFRS">Chuẩn mực Báo cáo Tài chính Quốc tế (IFRS)</SelectItem>
                <SelectItem value="GAAP">Nguyên tắc Kế toán được Chấp nhận Chung (GAAP)</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="accountingPeriod"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Kỳ kế toán</FormLabel>
            <FormControl>
              <Input 
                placeholder="Ví dụ: Quý 3/2023, Năm tài chính 2022..." 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="specificConcerns"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Vấn đề cần lưu ý (nếu có)</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Những vấn đề cụ thể cần kiểm tra hoặc lưu ý" 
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
    const checkTypeName = getCheckTypeName(values.checkType);
    
    return `Hãy thực hiện kiểm tra lỗi kế toán (${checkTypeName}) dựa trên thông tin sau:
    
    Tên công ty: ${values.companyName}
    
    Thông tin công ty:
    ${values.companyInfo}
    
    Dữ liệu kế toán:
    ${values.cashFlowData || values.accountingData}
    
    Chuẩn mực kế toán: ${values.accountingStandard}
    
    Kỳ kế toán: ${values.accountingPeriod}
    
    ${values.specificConcerns ? `Vấn đề cần lưu ý:
    ${values.specificConcerns}` : ''}

    ${fileContent ? `Dữ liệu từ tài liệu đính kèm:
    ${fileContent}` : ''}
    
    ${values.checkType === 'data-integrity' ? `
    Hãy kiểm tra tính nhất quán và hợp lệ của dữ liệu kế toán, bao gồm:
    1. Tổng quan về tình trạng dữ liệu kế toán
    2. Kiểm tra tính nhất quán:
       - Nhất quán trong hạch toán kế toán
       - Cân đối của các cặp số liệu có liên quan
       - Khớp đúng giữa sổ chi tiết và sổ tổng hợp
    3. Kiểm tra tính đầy đủ:
       - Đầy đủ của thông tin bắt buộc
       - Đầy đủ của các bút toán tài chính
       - Đầy đủ của tài liệu và chứng từ hỗ trợ
    4. Kiểm tra tính chính xác:
       - Chính xác của các phép tính
       - Chính xác của các khoản phân bổ và trích lập
       - Chính xác của việc áp dụng tỷ giá, thuế suất
    5. Phát hiện các loại lỗi dữ liệu phổ biến:
       - Lỗi nhập liệu
       - Lỗi phân loại
       - Lỗi tính toán
    6. Kết luận và khuyến nghị:
       - Tổng hợp lỗi đã phát hiện
       - Ưu tiên các lỗi cần xử lý
       - Đề xuất biện pháp khắc phục
    
    Cung cấp đánh giá chi tiết về tính nhất quán và chính xác của dữ liệu kế toán.
    ` : ''}
    
    ${values.checkType === 'compliance' ? `
    Hãy kiểm tra việc tuân thủ chuẩn mực kế toán, bao gồm:
    1. Tổng quan về yêu cầu tuân thủ theo ${values.accountingStandard}
    2. Kiểm tra tuân thủ các chuẩn mực cụ thể:
       - Đánh giá sự phù hợp với các chuẩn mực về ghi nhận
       - Đánh giá sự phù hợp với các chuẩn mực về đo lường
       - Đánh giá sự phù hợp với các chuẩn mực về trình bày và thuyết minh
    3. Đánh giá tuân thủ về:
       - Chính sách kế toán
       - Ước tính kế toán
       - Xử lý các giao dịch đặc biệt
    4. Kiểm tra tuân thủ các quy định pháp lý:
       - Tuân thủ luật kế toán
       - Tuân thủ luật thuế liên quan
       - Tuân thủ các quy định đặc thù ngành
    5. Phát hiện các lỗi tuân thủ:
       - Mức độ nghiêm trọng
       - Tác động đến báo cáo tài chính
       - Nguy cơ về mặt pháp lý và uy tín
    6. Kết luận và khuyến nghị:
       - Tổng hợp vấn đề tuân thủ
       - Các biện pháp khắc phục
       - Lưu ý cho việc tuân thủ tương lai
    
    Cung cấp đánh giá chi tiết về mức độ tuân thủ chuẩn mực kế toán và quy định pháp lý.
    ` : ''}
    
    ${values.checkType === 'internal-controls' ? `
    Hãy kiểm tra hiệu quả của hệ thống kiểm soát nội bộ, bao gồm:
    1. Đánh giá tổng thể môi trường kiểm soát
    2. Kiểm tra các quy trình kiểm soát chính:
       - Kiểm soát trong quy trình ghi nhận doanh thu
       - Kiểm soát trong quy trình mua hàng và thanh toán
       - Kiểm soát trong quy trình quản lý tài sản
       - Kiểm soát trong quy trình lương và nhân sự
       - Kiểm soát trong quy trình báo cáo tài chính
    3. Đánh giá phân công nhiệm vụ và phân quyền
    4. Kiểm tra việc lưu trữ và bảo vệ dữ liệu kế toán
    5. Đánh giá quy trình phát hiện và xử lý sai sót
    6. Kiểm tra quy trình đối chiếu và kiểm kê định kỳ
    7. Phát hiện các điểm yếu trong kiểm soát nội bộ:
       - Lỗ hổng trong phân quyền
       - Thiếu sót trong quy trình phê duyệt
       - Hạn chế trong việc giám sát
    8. Kết luận và khuyến nghị:
       - Tổng hợp điểm mạnh và điểm yếu
       - Đánh giá rủi ro
       - Đề xuất cải thiện hệ thống kiểm soát nội bộ
    
    Cung cấp đánh giá chi tiết về hiệu quả của hệ thống kiểm soát nội bộ.
    ` : ''}
    
    ${values.checkType === 'audit-readiness' ? `
    Hãy kiểm tra mức độ sẵn sàng cho quy trình kiểm toán, bao gồm:
    1. Đánh giá tổng thể về sự sẵn sàng
    2. Kiểm tra tài liệu và chứng từ:
       - Đầy đủ của tài liệu kế toán
       - Chất lượng của chứng từ hỗ trợ
       - Khả năng cung cấp thông tin kịp thời
    3. Đánh giá các quy trình và kiểm soát:
       - Mức độ hoàn thiện của quy trình kế toán
       - Hiệu quả của kiểm soát nội bộ
       - Quy trình lập và phê duyệt báo cáo
    4. Rà soát các vấn đề tiềm ẩn:
       - Các khoản mục phức tạp hoặc cần đánh giá
       - Các giao dịch bất thường hoặc một lần
       - Các thay đổi trong chính sách kế toán
    5. Đánh giá các lĩnh vực trọng yếu:
       - Xác định các khoản mục trọng yếu
       - Đánh giá rủi ro trọng yếu
       - Kiểm tra sâu các lĩnh vực trọng yếu
    6. Kết luận và khuyến nghị:
       - Tổng hợp các vấn đề tiềm ẩn
       - Đánh giá mức độ sẵn sàng tổng thể
       - Đề xuất các bước chuẩn bị cần thiết
    
    Cung cấp đánh giá chi tiết về mức độ sẵn sàng cho quy trình kiểm toán.
    ` : ''}
    
    Vui lòng cung cấp phân tích chi tiết, chuyên sâu và có tính thực tiễn.
    Nêu rõ các phát hiện và khuyến nghị cụ thể.
    Viết bằng tiếng Việt.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia kế toán và kiểm toán với kiến thức chuyên sâu về chuẩn mực kế toán, kiểm tra lỗi kế toán, và các quy trình kiểm soát nội bộ. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"
  
  Hãy trả lời chi tiết, sử dụng kiến thức chuyên môn về:
  - Các chuẩn mực kế toán (VAS, IFRS, GAAP) và quy định liên quan
  - Phát hiện và xử lý các lỗi trong dữ liệu kế toán
  - Các quy trình kiểm soát nội bộ và phòng ngừa rủi ro
  - Chuẩn bị hồ sơ và tài liệu cho kiểm toán
  - Tuân thủ các quy định về kế toán và thuế
  
  Khi thích hợp, hãy cung cấp:
  - Giải thích về các nguyên tắc kế toán liên quan
  - Quy trình kiểm tra và phát hiện lỗi phổ biến
  - Hướng dẫn xử lý các tình huống kế toán cụ thể
  - Các biện pháp khắc phục các lỗi và sai sót
  - Khuyến nghị về cải thiện quy trình kế toán
  
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại kiểm tra
  const getCheckTypeName = (id: string): string => {
    return ERROR_CHECK_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <AgentTemplate
      title="Kiểm tra lỗi kế toán"
      description="Kiểm tra và phát hiện lỗi trong dữ liệu và quy trình kế toán"
      icon={<AlertTriangle className="h-6 w-6" />}
      headerIcons={[
        <ShieldAlert className="h-5 w-5" key="shield-icon" />, 
        <FileWarning className="h-5 w-5" key="file-icon" />, 
        <CheckCircle2 className="h-5 w-5" key="check-icon" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        checkType: "data-integrity",
        companyName: "",
        companyInfo: "",
        accountingData: "",
        accountingStandard: "VAS",
        accountingPeriod: "",
        specificConcerns: "",
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}