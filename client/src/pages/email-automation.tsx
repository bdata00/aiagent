import { useState } from "react";
import { z } from "zod";
import { useLocation } from "wouter";
import { THEME } from "@/lib/constants";
import { Mail, Clock, CalendarClock, LineChart, Send, FileUp, Inbox, MailCheck, Bell, ArrowLeft } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { universalFileUpload } from "@/lib/file-utils";
import { createEmailDraft, createEmailSchedule } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import AgentTemplate from "@/components/agent/agent-template";

// Form schema
const formSchema = z.object({
  campaignType: z.string({
    required_error: "Vui lòng chọn loại chiến dịch"
  }),
  emailType: z.string({
    required_error: "Vui lòng chọn loại email"
  }),
  audience: z.string().min(1, { message: "Vui lòng mô tả đối tượng mục tiêu" }),
  product: z.string().min(1, { message: "Vui lòng nhập sản phẩm/dịch vụ" }),
  goal: z.string().min(1, { message: "Vui lòng mô tả mục tiêu của email" }),
  tone: z.string().default("professional"),
  callToAction: z.string().optional(),
  additionalInfo: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function EmailAutomation() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("nurture");
  const [activeEmailType, setActiveEmailType] = useState("welcome");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");
  const [isDraftDialogOpen, setIsDraftDialogOpen] = useState(false);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [recipients, setRecipients] = useState("");
  const [generatedContent, setGeneratedContent] = useState("");

  // Handler functions cho các icon
  const handleSaveDraft = (content?: string) => {
    if (!content) {
      toast({
        title: "Lỗi",
        description: "Không có nội dung email để lưu",
        variant: "destructive",
      });
      return;
    }
    setGeneratedContent(content);
    setIsDraftDialogOpen(true);
  };

  const handleScheduleEmail = (content?: string) => {
    if (!content) {
      toast({
        title: "Lỗi", 
        description: "Không có nội dung email để lên lịch",
        variant: "destructive",
      });
      return;
    }
    setGeneratedContent(content);
    setIsScheduleDialogOpen(true);
  };

  const handleViewDrafts = () => {
    setLocation('/email-drafts');
  };

  const saveDraft = async () => {
    try {
      await createEmailDraft({
        name: draftName,
        subject: "Email Marketing",
        content: generatedContent,
        agentId: 1, // Email automation agent ID
        htmlContent: null
      });

      toast({
        title: "Thành công",
        description: "Đã lưu draft email thành công",
      });

      setIsDraftDialogOpen(false);
      setDraftName("");
    } catch (error) {
      toast({
        title: "Lỗi",
        description: "Không thể lưu draft email",
        variant: "destructive",
      });
    }
  };

  const scheduleEmail = async () => {
    try {
      const dateTimeString = `${scheduleDate}T${scheduleTime}`;
      console.log("Sending schedule data:", {
        scheduledFor: dateTimeString,
        recipients: recipients,
        status: "scheduled",
        draftId: null
      });
      
      await createEmailSchedule({
        scheduledFor: dateTimeString,
        recipients: recipients,
        status: "scheduled",
        draftId: null
      });

      toast({
        title: "Thành công", 
        description: "Đã lên lịch gửi email thành công",
      });

      setIsScheduleDialogOpen(false);
      setScheduleDate("");
      setScheduleTime("");
      setRecipients("");
    } catch (error) {
      console.error("Schedule email error:", error);
      toast({
        title: "Lỗi",
        description: `Không thể lên lịch gửi email: ${error}`,
        variant: "destructive",
      });
    }
  };

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <FormField
        name="campaignType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại chiến dịch</FormLabel>
            <Tabs 
              defaultValue="nurture" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-3 mb-2">
                <TabsTrigger 
                  value="nurture"
                  style={activeTab === "nurture" 
                    ? { backgroundColor: THEME.secondary, color: "white" } 
                    : {}
                  }
                >
                  Nuôi dưỡng
                </TabsTrigger>
                <TabsTrigger 
                  value="promotional"
                  style={activeTab === "promotional" 
                    ? { backgroundColor: THEME.secondary, color: "white" } 
                    : {}
                  }
                >
                  Quảng bá
                </TabsTrigger>
                <TabsTrigger 
                  value="transactional"
                  style={activeTab === "transactional" 
                    ? { backgroundColor: THEME.secondary, color: "white" } 
                    : {}
                  }
                >
                  Giao dịch
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <FormDescription>
              {activeTab === "nurture" && "Email nuôi dưỡng khách hàng tiềm năng theo thời gian"}
              {activeTab === "promotional" && "Email quảng bá sản phẩm, dịch vụ hoặc ưu đãi"}
              {activeTab === "transactional" && "Email giao dịch tự động theo hành động của người dùng"}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="emailType"
        render={({ field }) => (
          <FormItem className="mb-4">
            <FormLabel>Loại email</FormLabel>
            <div className="flex flex-wrap gap-2 mt-2 mb-2">
              {getEmailTypesByTab(activeTab).map(type => (
                <Button 
                  key={type.id}
                  variant={activeEmailType === type.id ? "default" : "outline"}
                  onClick={() => {
                    setActiveEmailType(type.id);
                    field.onChange(type.id);
                  }}
                  style={activeEmailType === type.id 
                    ? { backgroundColor: THEME.secondary, color: "white" } 
                    : {}
                  }
                  className="mb-2"
                >
                  {type.name}
                </Button>
              ))}
            </div>
            <FormDescription>
              {getEmailTypeDescription(activeEmailType)}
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
                placeholder="Mô tả đối tượng nhận email" 
                {...field} 
              />
            </FormControl>
            <FormDescription>
              Ví dụ: khách hàng tiềm năng, khách hàng hiện tại, khách hàng đã rời đi
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="product"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Sản phẩm/Dịch vụ</FormLabel>
            <FormControl>
              <Input 
                placeholder="Sản phẩm hoặc dịch vụ được đề cập" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="goal"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mục tiêu của email</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mục tiêu chính của email này" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormDescription>
              Ví dụ: đăng ký dùng thử, nâng cấp gói, cung cấp thông tin, v.v.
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
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="callToAction"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Lời kêu gọi hành động</FormLabel>
            <FormControl>
              <Input 
                placeholder="Hành động mong muốn từ người đọc" 
                {...field} 
              />
            </FormControl>
            <FormDescription>
              Ví dụ: "Đăng ký ngay", "Tìm hiểu thêm", "Mua ngay"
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
                placeholder="Thông tin thêm về chiến dịch hoặc sản phẩm" 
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
                    accept: "text/*,.pdf,.docx,.txt",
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
              Tài liệu về sản phẩm, mẫu email, giọng điệu thương hiệu, v.v.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const campaignType = getCampaignTypeName(values.campaignType);
    const emailType = getEmailTypeName(values.emailType);
    const toneDescription = getToneDescription(values.tone);
    
    return `Hãy tạo email tự động chất lượng cao cho mục đích Marketing:
    
    Loại chiến dịch email: ${campaignType}
    Loại email cụ thể: ${emailType}
    Đối tượng mục tiêu: ${values.audience}
    Sản phẩm/Dịch vụ: ${values.product}
    Mục tiêu: ${values.goal}
    Giọng điệu: ${toneDescription}
    ${values.callToAction ? `Lời kêu gọi hành động: ${values.callToAction}` : ''}
    ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
    ${fileContent}
    
    Hãy tạo nội dung email đáp ứng các tiêu chí sau:
    1. Tiêu đề email thu hút sự chú ý
    2. Phù hợp với loại chiến dịch và loại email đã chọn
    3. Nội dung rõ ràng, có cấu trúc dễ đọc
    4. Tập trung vào giá trị và lợi ích cho người nhận
    5. Có lời kêu gọi hành động rõ ràng
    6. Tối ưu cho tỷ lệ mở email và tỷ lệ click
    7. Phù hợp với thương hiệu và giọng điệu yêu cầu
    
    Hãy trả về email hoàn chỉnh, bao gồm cả tiêu đề và nội dung, được định dạng đẹp và sẵn sàng sử dụng.
    Kết quả cần viết bằng tiếng Việt và phù hợp với thị trường Việt Nam.`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là trợ lý tạo email tự động Marketing chuyên nghiệp. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết, cung cấp nội dung email chất lượng cao phù hợp với yêu cầu.
  Nếu được yêu cầu tạo email, hãy cung cấp cả tiêu đề và nội dung, với định dạng rõ ràng và sẵn sàng sử dụng.
  Tối ưu hóa nội dung để tăng tỷ lệ mở email và tỷ lệ click.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy danh sách loại email dựa trên tab
  const getEmailTypesByTab = (tab: string) => {
    switch (tab) {
      case 'nurture':
        return [
          { id: "welcome", name: "Chào mừng" },
          { id: "educational", name: "Giáo dục" },
          { id: "follow-up", name: "Theo dõi" },
          { id: "onboarding", name: "Hướng dẫn" },
          { id: "re-engagement", name: "Tái tương tác" },
        ];
      case 'promotional':
        return [
          { id: "product-launch", name: "Ra mắt sản phẩm" },
          { id: "discount", name: "Khuyến mãi" },
          { id: "event", name: "Sự kiện" },
          { id: "newsletter", name: "Bản tin" },
          { id: "seasonal", name: "Theo mùa" },
        ];
      case 'transactional':
        return [
          { id: "order-confirmation", name: "Xác nhận đơn hàng" },
          { id: "shipping", name: "Thông tin vận chuyển" },
          { id: "account", name: "Tài khoản" },
          { id: "receipt", name: "Biên lai" },
          { id: "reminder", name: "Nhắc nhở" },
        ];
      default:
        return [
          { id: "welcome", name: "Chào mừng" },
          { id: "educational", name: "Giáo dục" },
          { id: "follow-up", name: "Theo dõi" },
        ];
    }
  };

  // Hàm lấy mô tả loại email
  const getEmailTypeDescription = (emailType: string): string => {
    const typeDescriptions: Record<string, string> = {
      // Nurture
      "welcome": "Email chào mừng khách hàng mới, giới thiệu thương hiệu/sản phẩm",
      "educational": "Email cung cấp thông tin, kiến thức có giá trị cho khách hàng",
      "follow-up": "Email theo dõi sau tương tác ban đầu",
      "onboarding": "Email hướng dẫn khách hàng sử dụng sản phẩm/dịch vụ",
      "re-engagement": "Email kích hoạt lại khách hàng không hoạt động",
      
      // Promotional
      "product-launch": "Email giới thiệu sản phẩm/dịch vụ mới",
      "discount": "Email thông báo khuyến mãi, giảm giá",
      "event": "Email mời tham dự sự kiện, hội thảo",
      "newsletter": "Email bản tin định kỳ",
      "seasonal": "Email theo mùa, dịp lễ hoặc sự kiện đặc biệt",
      
      // Transactional
      "order-confirmation": "Email xác nhận đơn hàng",
      "shipping": "Email thông báo vận chuyển",
      "account": "Email liên quan đến tài khoản (đăng ký, đặt lại mật khẩu)",
      "receipt": "Email hóa đơn, biên lai",
      "reminder": "Email nhắc nhở (hẹn gặp, thanh toán, gia hạn)",
    };
    
    return typeDescriptions[emailType] || "Mô tả loại email";
  };

  // Hàm lấy tên loại chiến dịch
  const getCampaignTypeName = (campaignType: string): string => {
    switch (campaignType) {
      case "nurture":
        return "Nuôi dưỡng khách hàng tiềm năng";
      case "promotional":
        return "Quảng bá sản phẩm hoặc dịch vụ";
      case "transactional":
        return "Giao dịch tự động";
      default:
        return campaignType;
    }
  };

  // Hàm lấy tên loại email
  const getEmailTypeName = (emailType: string): string => {
    const emailTypes: Record<string, string> = {
      // Nurture
      "welcome": "Email chào mừng",
      "educational": "Email giáo dục/cung cấp thông tin",
      "follow-up": "Email theo dõi",
      "onboarding": "Email hướng dẫn sử dụng",
      "re-engagement": "Email tái tương tác",
      
      // Promotional
      "product-launch": "Email ra mắt sản phẩm",
      "discount": "Email khuyến mãi/giảm giá",
      "event": "Email thông báo sự kiện",
      "newsletter": "Email bản tin",
      "seasonal": "Email theo mùa/lễ hội",
      
      // Transactional
      "order-confirmation": "Email xác nhận đơn hàng",
      "shipping": "Email thông tin vận chuyển",
      "account": "Email liên quan đến tài khoản",
      "receipt": "Email biên lai/hóa đơn",
      "reminder": "Email nhắc nhở",
    };
    
    return emailTypes[emailType] || emailType;
  };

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
    <>
      <div className="mb-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setLocation('/department/sales')}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại Sales
        </Button>
      </div>
      <AgentTemplate
        title="Tự động hóa Email"
        description="Tạo nội dung email chuyên nghiệp cho doanh nghiệp"
        icon={<Mail className="h-6 w-6" />}
        headerIcons={[
          <MailCheck className="h-5 w-5" />, 
          <Inbox className="h-5 w-5" />
        ]}
        headerIconHandlers={[
          handleSaveDraft,
          handleViewDrafts
        ]}
        scheduleHandler={handleScheduleEmail}
        formContent={customFormContent}
        formSchema={formSchema}
        initialFormValues={{
          campaignType: "nurture",
          emailType: "welcome",
          audience: "",
          product: "",
          goal: "",
          tone: "professional",
          callToAction: "",
          additionalInfo: "",
          attachedFile: null,
        }}
        generatePrompt={generatePrompt}
        chatPromptTemplate={chatPromptTemplate}
      />

      {/* Dialog for saving draft */}
      <Dialog open={isDraftDialogOpen} onOpenChange={setIsDraftDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Lưu Draft Email</DialogTitle>
            <DialogDescription>
              Nhập tên cho draft email để lưu vào hệ thống
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Tên draft</label>
              <Input
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Nhập tên cho draft email..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDraftDialogOpen(false)}>
              Hủy
            </Button>
            <Button onClick={saveDraft} disabled={!draftName.trim()}>
              Lưu Draft
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog for scheduling email */}
      <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Lên lịch gửi Email</DialogTitle>
            <DialogDescription>
              Chọn thời gian và người nhận để lên lịch gửi email
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Ngày gửi</label>
              <Input
                type="date"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Giờ gửi</label>
              <Input
                type="time"
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Người nhận</label>
              <Textarea
                value={recipients}
                onChange={(e) => setRecipients(e.target.value)}
                placeholder="Nhập email người nhận, phân tách bằng dấu phẩy..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsScheduleDialogOpen(false)}>
              Hủy
            </Button>
            <Button 
              onClick={scheduleEmail} 
              disabled={!scheduleDate || !scheduleTime || !recipients.trim()}
            >
              Lên lịch gửi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}