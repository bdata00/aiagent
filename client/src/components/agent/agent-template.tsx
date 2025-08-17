import { useState, useRef, useEffect, ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { createMarketingContent } from "@/lib/marketing-helpers";
import { THEME } from "@/lib/constants";
import { Send, MessageSquare, Paperclip, MailCheck, Inbox, Calendar } from "lucide-react";
import { universalFileUpload } from "@/lib/file-utils";

interface AgentTemplateProps {
  title: string;
  description: string;
  icon: ReactNode;
  headerIcons?: ReactNode[];
  headerIconHandlers?: ((content?: string) => void)[];
  scheduleHandler?: ((content?: string) => void);
  formContent: ReactNode;
  formSchema: z.ZodType<any, any, any>;
  initialFormValues: any;
  generatePrompt: (values: any, fileContent?: string) => string;
  chatPromptTemplate: string;
}

export default function AgentTemplate({
  title,
  description,
  icon,
  headerIcons = [],
  headerIconHandlers = [],
  scheduleHandler,
  formContent,
  formSchema,
  initialFormValues,
  generatePrompt,
  chatPromptTemplate
}: AgentTemplateProps) {
  const { toast } = useToast();
  const [mainTab, setMainTab] = useState("form"); // "form" or "chat"
  const [generatedContent, setGeneratedContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<{text: string, isUser: boolean, attachedFile?: string}[]>([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [uploadedFormFile, setUploadedFormFile] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [formFileName, setFormFileName] = useState<string>("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Form configuration
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: initialFormValues,
  });
  
  // Tự động cuộn xuống tin nhắn mới nhất
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);
  
  // Xử lý tải file cho form
  const handleFormFileUpload = async () => {
    await universalFileUpload({
      title: "Chọn tập tin đính kèm",
      accept: "text/*,.pdf,.docx,.xlsx,.pptx,.txt,.csv",
      onSuccess: (content, name) => {
        // Cập nhật state và form
        setUploadedFormFile(content);
        setFormFileName(name);
        form.setValue("attachedFile", content);
        
        toast({
          title: "Tải lên thành công",
          description: `Đã tải lên tập tin: ${name}`,
        });
      },
      onError: (error) => {
        console.error("Error uploading file:", error);
        toast({
          title: "Lỗi tải lên",
          description: "Không thể tải lên tập tin. Vui lòng thử lại sau.",
          variant: "destructive",
        });
      }
    });
  };
  
  // Xử lý tải file cho chat
  const handleChatFileUpload = async () => {
    await universalFileUpload({
      title: "Chọn tập tin đính kèm",
      accept: "text/*,.pdf,.docx,.xlsx,.pptx,.txt,.csv",
      onSuccess: (content, name) => {
        // Cập nhật state
        setUploadedFile(content);
        setFileName(name);
        
        toast({
          title: "Tải lên thành công",
          description: `Đã tải lên tập tin: ${name}`,
        });
      },
      onError: (error) => {
        console.error("Error uploading file:", error);
        toast({
          title: "Lỗi tải lên",
          description: "Không thể tải lên tập tin. Vui lòng thử lại sau.",
          variant: "destructive",
        });
      }
    });
  };
  
  // Gửi tin nhắn mới và nhận phản hồi từ AI
  const sendMessage = async () => {
    if (!currentMessage.trim() && !uploadedFile) return;
    
    try {
      setIsSendingMessage(true);
      
      // Thêm tin nhắn của người dùng vào danh sách
      const userMessage = currentMessage.trim();
      const fileInfo = uploadedFile ? `\n[Đính kèm: ${fileName}]` : '';
      const messageText = userMessage + fileInfo;
      
      setMessages(prevMessages => [...prevMessages, { 
        text: messageText, 
        isUser: true,
        attachedFile: uploadedFile || undefined
      }]);
      
      setCurrentMessage("");
      setUploadedFile(null);
      setFileName("");
      
      // Chuẩn bị nội dung file nếu có
      let fileContent = '';
      if (uploadedFile) {
        fileContent = `\n\nNội dung tệp đính kèm "${fileName}":\n${uploadedFile.substring(0, 5000)}${uploadedFile.length > 5000 ? '...[nội dung quá dài đã được cắt bớt]' : ''}`;
      }
      
      // Tạo prompt cho AI dựa trên tin nhắn
      let prompt;
      
      if (generatedContent) {
        // Nếu đã có nội dung được tạo trước đó, tham khảo chúng trong câu hỏi
        prompt = `Dựa trên phân tích đã thực hiện:
        
        ${generatedContent}
        
        Hãy trả lời câu hỏi này: "${userMessage}"${fileContent}
        
        Hãy trả lời chi tiết, chính xác và hữu ích. Trả lời bằng tiếng Việt và định dạng nội dung để dễ đọc.`;
      } else {
        // Nếu chưa có nội dung nào được tạo, xử lý câu hỏi trực tiếp
        prompt = chatPromptTemplate.replace("{userMessage}", userMessage).replace("{fileContent}", fileContent);
      }
      
      // Gọi API OpenAI
      const result = await createMarketingContent(prompt);
      
      // Thêm phản hồi của AI vào danh sách tin nhắn
      setMessages(prevMessages => [...prevMessages, { text: result, isUser: false }]);
      
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        title: "Lỗi",
        description: "Không thể gửi tin nhắn. Vui lòng thử lại sau.",
        variant: "destructive",
      });
    } finally {
      setIsSendingMessage(false);
    }
  };

  // Xử lý nộp form 
  const onSubmit = async (values: any) => {
    try {
      setIsGenerating(true);
      setGeneratedContent("");
      setMessages([]);

      // Chuẩn bị nội dung file nếu có
      let fileContent = '';
      if (values.attachedFile) {
        fileContent = `\n\nNội dung tệp đính kèm "${formFileName}":\n${(values.attachedFile as string).substring(0, 5000)}${(values.attachedFile as string).length > 5000 ? '...[nội dung quá dài đã được cắt bớt]' : ''}`;
      }
      
      // Tạo prompt cho AI dựa trên form values
      const prompt = generatePrompt(values, fileContent);

      // Gọi API OpenAI
      const result = await createMarketingContent(prompt);
      setGeneratedContent(result);

      toast({
        title: "Thành công",
        description: `Đã tạo ${title.toLowerCase()} thành công`,
      });
    } catch (error) {
      console.error(`Error generating ${title.toLowerCase()}:`, error);
      toast({
        title: "Lỗi",
        description: `Không thể tạo ${title.toLowerCase()}: ${error}`,
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2" style={{ color: THEME.secondary }}>
          {icon}
          {title}
        </h1>
        <p className="text-gray-500 mt-1">
          {description}
        </p>
      </div>
      
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-6">
              <Tabs value={mainTab} onValueChange={setMainTab} className="mb-6">
                <TabsList className="w-full">
                  <TabsTrigger value="form" className="flex-1">
                    {icon}
                    Điền thông tin
                  </TabsTrigger>
                  <TabsTrigger value="chat" className="flex-1">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Chat trực tiếp
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="form" className="space-y-4">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      {formContent}



                      <Button 
                        type="submit"
                        className="flex items-center gap-2 mt-4" 
                        disabled={isGenerating}
                        style={{
                          backgroundColor: THEME.secondary,
                          color: "white"
                        }}
                      >
                        <Send className="h-4 w-4" />
                        {isGenerating ? "Đang xử lý..." : `Tạo ${title.toLowerCase()}`}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>
                
                <TabsContent value="chat" className="min-h-[60vh] max-h-[65vh] flex flex-col">
                  <div className="flex-1 overflow-y-auto mb-4">
                    {messages.length > 0 ? (
                      <div className="space-y-4">
                        {messages.map((message, i) => (
                          <div 
                            key={i} 
                            className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                          >
                            <div 
                              className={`max-w-[80%] rounded-lg p-3 ${
                                message.isUser 
                                  ? 'bg-blue-500 text-white' 
                                  : 'bg-gray-100 dark:bg-gray-800'
                              }`}
                            >
                              <p style={{ whiteSpace: 'pre-line' }}>{message.text}</p>
                            </div>
                          </div>
                        ))}
                        <div ref={chatEndRef} />
                      </div>
                    ) : (
                      <div className="text-center py-12 text-gray-500">
                        <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-20" />
                        <p>Hãy đặt câu hỏi về {title.toLowerCase()} để bắt đầu cuộc trò chuyện</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-auto">
                    <div className="flex items-end gap-2">
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        onClick={handleChatFileUpload}
                        disabled={isSendingMessage}
                      >
                        <Paperclip className="h-4 w-4" />
                      </Button>
                      <Textarea
                        value={currentMessage}
                        onChange={(e) => setCurrentMessage(e.target.value)}
                        placeholder={`Nhập câu hỏi về ${title.toLowerCase()}...`}
                        className="flex-1 min-h-[60px] resize-none"
                        disabled={isSendingMessage}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage();
                          }
                        }}
                      />
                      <Button
                        type="button"
                        size="icon"
                        onClick={sendMessage}
                        disabled={(!currentMessage.trim() && !uploadedFile) || isSendingMessage}
                        style={{
                          backgroundColor: THEME.secondary,
                          color: "white"
                        }}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {fileName && (
                      <div className="mt-2 text-sm text-gray-500 flex items-center">
                        <Paperclip className="h-3 w-3 mr-1" />
                        <span className="truncate">{fileName}</span>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            <div className="space-y-4">
              <Card className="h-full">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle style={{ color: THEME.primary }}>
                      {generatedContent ? `Kết quả ${title.toLowerCase()}` : "Kết quả"}
                    </CardTitle>
                    <div className="flex gap-2">
                      {headerIcons?.map((icon, index) => (
                        <button
                          key={index}
                          onClick={() => headerIconHandlers[index]?.(generatedContent)}
                          className="text-gray-400 hover:text-blue-600 p-2 rounded-md hover:bg-gray-100 transition-colors duration-200"
                          disabled={!headerIconHandlers[index]}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="min-h-[60vh] max-h-[65vh] overflow-y-auto">
                  {isGenerating ? (
                    <div className="space-y-4">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-20 w-full" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-4/5" />
                      <Skeleton className="h-20 w-full" />
                    </div>
                  ) : (
                    <div>
                      {generatedContent ? (
                        <div className="space-y-4">
                          <div 
                            className="prose prose-blue max-w-none"
                            style={{ whiteSpace: 'pre-line' }}
                          >
                            {generatedContent}
                          </div>
                          {title === "Tự động hóa Email" && (
                            <div className="flex gap-2 pt-4 border-t">
                              <Button
                                onClick={() => headerIconHandlers[0]?.(generatedContent)}
                                className="flex items-center gap-2"
                                variant="outline"
                              >
                                <MailCheck className="h-4 w-4" />
                                Lưu Draft
                              </Button>
                              <Button
                                onClick={() => scheduleHandler?.(generatedContent)}
                                className="flex items-center gap-2"
                                variant="outline"
                              >
                                <Calendar className="h-4 w-4" />
                                Lên lịch gửi
                              </Button>
                              <Button
                                onClick={() => headerIconHandlers[1]?.()}
                                className="flex items-center gap-2"
                                variant="outline"
                              >
                                <Inbox className="h-4 w-4" />
                                Xem Drafts
                              </Button>
                            </div>
                          )}
                        </div>
                      ) : mainTab === "chat" && messages.length > 0 ? (
                        <div className="space-y-4">
                          {messages.map((message, i) => (
                            <div key={i} className="border rounded-lg p-3 mb-2">
                              <p className="font-semibold mb-1">{message.isUser ? "Bạn:" : "Trợ lý:"}</p>
                              <p style={{ whiteSpace: 'pre-line' }}>{message.text}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12 text-gray-500">
                          <div className="h-12 w-12 mx-auto mb-4 opacity-20">
                            {icon}
                          </div>
                          <p>Điền thông tin và gửi hoặc đặt câu hỏi trực tiếp để nhận kết quả</p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}