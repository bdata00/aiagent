import { useState } from "react";
import { z } from "zod";
import { THEME } from "@/lib/constants";
import { FileText, Users, ClipboardList, MessageSquare, Mic, FileCheck, FileUp } from "lucide-react";
import { FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { universalFileUpload } from "@/lib/file-utils";
import AgentTemplate from "@/components/agent/agent-template";

// Các loại tài liệu cần tạo
const DOCUMENT_TYPES = [
  {
    id: "brd",
    name: "BRD",
    description: "Business Requirements Document"
  },
  {
    id: "srs",
    name: "SRS",
    description: "Software Requirements Specification"
  },
  {
    id: "meeting-notes",
    name: "Ghi chú cuộc họp",
    description: "Ghi chú chi tiết từ cuộc họp"
  },
  {
    id: "user-stories", 
    name: "User Stories",
    description: "Danh sách User Stories từ cuộc họp"
  }
];

// Form schema
const formSchema = z.object({
  documentType: z.string({
    required_error: "Vui lòng chọn loại tài liệu"
  }),
  meetingTitle: z.string().min(1, { message: "Vui lòng nhập tiêu đề cuộc họp" }),
  meetingParticipants: z.string().min(1, { message: "Vui lòng nhập danh sách người tham gia" }),
  meetingTranscript: z.string().min(1, { message: "Vui lòng nhập nội dung cuộc họp" }),
  projectInfo: z.string().min(1, { message: "Vui lòng nhập thông tin dự án" }),
  additionalContext: z.string().optional(),
  formatPreference: z.string().optional(),
  attachedFile: z.any().optional(),
});

export default function MeetingToDocs() {
  const [activeTab, setActiveTab] = useState("brd");
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string>("");

  // Tạo nội dung form tùy chỉnh
  const customFormContent = (
    <>
      <FormField
        name="documentType"
        render={({ field }) => (
          <FormItem className="mb-6">
            <FormLabel>Loại tài liệu</FormLabel>
            <Tabs 
              defaultValue="brd" 
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                field.onChange(value);
              }}
              className="w-full"
            >
              <TabsList className="grid grid-cols-4 mb-2">
                {DOCUMENT_TYPES.map(type => (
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
              {DOCUMENT_TYPES.find(type => type.id === activeTab)?.description}
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="meetingTitle"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tiêu đề cuộc họp</FormLabel>
            <FormControl>
              <Input 
                placeholder="Nhập tiêu đề cuộc họp" 
                {...field} 
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="meetingParticipants"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Người tham gia</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Liệt kê tên và vai trò của những người tham gia cuộc họp" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="projectInfo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin dự án</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Mô tả ngắn gọn về dự án: tên, mục tiêu, bối cảnh, v.v." 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="meetingTranscript"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nội dung cuộc họp</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Nhập bản ghi cuộc họp (transcript) hoặc ghi chú chi tiết của cuộc họp" 
                {...field} 
                rows={5}
              />
            </FormControl>
            <FormDescription>
              Cung cấp càng nhiều chi tiết càng tốt để tài liệu tạo ra đầy đủ thông tin
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="additionalContext"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thông tin bổ sung</FormLabel>
            <FormControl>
              <Textarea 
                placeholder="Bất kỳ thông tin bổ sung nào có thể hữu ích cho việc tạo tài liệu" 
                {...field} 
                rows={2}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        name="formatPreference"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Định dạng ưa thích</FormLabel>
            <FormControl>
              <Input 
                placeholder="Điều chỉnh định dạng tài liệu theo mong muốn của bạn (nếu có)" 
                {...field} 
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
              Tải lên bản ghi cuộc họp, ghi chú, hoặc tài liệu liên quan
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );

  // Hàm tạo prompt từ dữ liệu form
  const generatePrompt = (values: any, fileContent: string = '') => {
    const documentTypeName = getDocumentTypeName(values.documentType);
    
    return `Hãy chuyển đổi bản ghi cuộc họp này thành ${documentTypeName} chuyên nghiệp.
    
    Tiêu đề cuộc họp: ${values.meetingTitle}
    
    Người tham gia:
    ${values.meetingParticipants}
    
    Thông tin dự án:
    ${values.projectInfo}
    
    Nội dung cuộc họp (transcript):
    ${values.meetingTranscript}
    
    ${values.additionalContext ? `Thông tin thêm: ${values.additionalContext}` : ''}
    ${values.formatPreference ? `Định dạng ưa thích: ${values.formatPreference}` : ''}
    ${fileContent ? `Thông tin từ tài liệu đính kèm: ${fileContent}` : ''}
    
    ${getDocumentPromptByType(values.documentType)}
    
    Hãy trình bày tài liệu theo định dạng rõ ràng, có cấu trúc, và chuyên nghiệp.
    Viết bằng tiếng Việt (có thể giữ các thuật ngữ kỹ thuật bằng tiếng Anh khi cần thiết).`;
  };

  // Template cho prompt chat
  const chatPromptTemplate = `Bạn là chuyên gia tạo tài liệu từ nội dung cuộc họp. Hãy trả lời câu hỏi sau:
  
  "{userMessage}"{fileContent}
  
  Hãy trả lời chi tiết và chuyên nghiệp, sử dụng kiến thức chuyên môn về quy trình quản lý dự án, phát triển phần mềm và tài liệu kỹ thuật.
  Nếu được yêu cầu tạo tài liệu cụ thể, hãy đảm bảo nó đầy đủ, có cấu trúc rõ ràng và đáp ứng các tiêu chuẩn ngành.
  Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;

  // Hàm lấy tên đầy đủ của loại tài liệu
  const getDocumentTypeName = (id: string): string => {
    return DOCUMENT_TYPES.find(type => type.id === id)?.name || id;
  };

  // Hàm lấy phần prompt riêng cho từng loại tài liệu
  const getDocumentPromptByType = (type: string): string => {
    switch (type) {
      case 'brd':
        return `Hãy tạo một Business Requirements Document (BRD) đầy đủ và chuyên nghiệp từ cuộc họp này, bao gồm:
        1. Tổng quan dự án
        2. Mục tiêu kinh doanh
        3. Phạm vi dự án
        4. Các yêu cầu chức năng chính
        5. Các yêu cầu phi chức năng
        6. Các bên liên quan
        7. Ràng buộc và giả định
        8. Rủi ro và chiến lược giảm thiểu
        9. Tiêu chí nghiệm thu
        10. Lịch trình dự kiến`;
      case 'srs':
        return `Hãy tạo một Software Requirements Specification (SRS) đầy đủ và chuyên nghiệp từ cuộc họp này, bao gồm:
        1. Giới thiệu
        2. Mô tả tổng quan
        3. Các yêu cầu hệ thống
           a. Các yêu cầu chức năng (chi tiết từng chức năng)
           b. Các yêu cầu phi chức năng (hiệu suất, bảo mật, khả năng mở rộng, v.v.)
        4. Mô tả giao diện người dùng
        5. Mô tả giao diện hệ thống
        6. Yêu cầu cơ sở dữ liệu
        7. Các ràng buộc
        8. Phụ lục`;
      case 'meeting-notes':
        return `Hãy tạo ghi chú cuộc họp chi tiết và có cấu trúc, bao gồm:
        1. Thông tin cuộc họp (ngày, giờ, địa điểm, người tham dự)
        2. Mục đích cuộc họp
        3. Các vấn đề đã thảo luận
        4. Quyết định đã đưa ra
        5. Các hành động cần thực hiện (kèm người chịu trách nhiệm và thời hạn nếu có)
        6. Các vấn đề cần theo dõi tiếp
        7. Thời gian dự kiến cho cuộc họp tiếp theo (nếu có)`;
      case 'user-stories':
        return `Hãy tạo danh sách User Stories từ cuộc họp này theo định dạng Agile, bao gồm:
        1. Danh sách User Stories theo mẫu: "Là một [vai trò], tôi muốn [hành động], để [lợi ích]"
        2. Mức độ ưu tiên cho mỗi User Story
        3. Độ phức tạp ước tính (story points)
        4. Các điều kiện nghiệm thu (acceptance criteria) cho mỗi User Story
        5. Epic hoặc nhóm chức năng mà User Story thuộc về`;
      default:
        return '';
    }
  };

  return (
    <AgentTemplate
      title="Chuyển đổi cuộc họp thành tài liệu"
      description="Tự động tạo tài liệu chuyên nghiệp từ nội dung cuộc họp"
      icon={<FileText className="h-6 w-6" />}
      headerIcons={[
        <ClipboardList className="h-5 w-5" />, 
        <FileCheck className="h-5 w-5" />, 
        <MessageSquare className="h-5 w-5" />
      ]}
      formContent={customFormContent}
      formSchema={formSchema}
      initialFormValues={{
        documentType: "brd",
        meetingTitle: "",
        meetingParticipants: "",
        meetingTranscript: "",
        projectInfo: "",
        additionalContext: "",
        formatPreference: "",
        attachedFile: null,
      }}
      generatePrompt={generatePrompt}
      chatPromptTemplate={chatPromptTemplate}
    />
  );
}