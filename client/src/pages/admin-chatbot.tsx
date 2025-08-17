import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { createMarketingContent } from "@/lib/marketing-helpers";
import { THEME } from "@/lib/constants";
import { Bot, User, Send, Settings, FileBox, Info, HelpCircle, Building, Lock } from "lucide-react";

// Các loại hỗ trợ
const ADMIN_SUPPORT_TYPES = [
  {
    id: "general",
    name: "Hỗ trợ chung",
    description: "Thông tin chung, quy trình hành chính"
  },
  {
    id: "facilities",
    name: "Cơ sở vật chất",
    description: "Yêu cầu, báo cáo sự cố cơ sở vật chất"
  },
  {
    id: "security",
    name: "Bảo mật",
    description: "Các vấn đề về bảo mật, quyền truy cập"
  },
  {
    id: "corporate",
    name: "Doanh nghiệp",
    description: "Thông tin, quy định doanh nghiệp"
  }
];

// Mẫu tin nhắn
interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

// Form schema cho phần settings
const settingsSchema = z.object({
  botName: z.string().min(1, { message: "Vui lòng nhập tên chatbot" }),
  companyName: z.string().min(1, { message: "Vui lòng nhập tên công ty" }),
  companyInfo: z.string().min(1, { message: "Vui lòng nhập thông tin công ty" }),
  supportType: z.string({
    required_error: "Vui lòng chọn loại hỗ trợ"
  }),
  botPersonality: z.string().min(1, { message: "Vui lòng nhập tính cách của chatbot" }),
});

export default function AdminChatbot() {
  const [location] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<string>("general");
  const [chatTab, setChatTab] = useState<string>("chat");
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      sender: "bot",
      content: "Xin chào! Tôi là trợ lý hành chính. Tôi có thể hỗ trợ bạn về các vấn đề hành chính, cơ sở vật chất, bảo mật hoặc thông tin doanh nghiệp. Bạn cần hỗ trợ gì?",
      timestamp: new Date()
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Form settings
  const settingsForm = useForm<z.infer<typeof settingsSchema>>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      botName: "Trợ lý Hành chính",
      companyName: "BlueBolt Software",
      companyInfo: "Công ty phát triển phần mềm với các văn phòng tại Hà Nội, TP.HCM và Đà Nẵng",
      supportType: "general",
      botPersonality: "Chuyên nghiệp, hữu ích, thân thiện và cung cấp thông tin chính xác",
    }
  });

  // Form chat
  const chatForm = useForm({
    defaultValues: {
      message: ""
    }
  });

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle chat form submission
  const onSendMessage = (data: { message: string }) => {
    if (!data.message.trim()) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      content: data.message,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    chatForm.reset();
    
    // Bot response with typing indicator
    setIsTyping(true);
    
    setTimeout(() => {
      generateBotResponse(data.message);
    }, 500);
  };

  // Handle settings form submission
  const onSaveSettings = (data: z.infer<typeof settingsSchema>) => {
    setActiveTab(data.supportType);
    setChatTab("chat");
    
    // Add system message after settings change
    const systemMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'bot',
      content: `Cài đặt đã được cập nhật. Tôi là ${data.botName}, hỗ trợ ${getSupportTypeName(data.supportType)} cho ${data.companyName}.`,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, systemMessage]);
    
    toast({
      title: "Đã cập nhật cài đặt",
      description: "Cài đặt của Chatbot hỗ trợ nội bộ Admin đã được cập nhật.",
    });
  };

  // Generate bot response based on user input and settings
  const generateBotResponse = async (userMessage: string) => {
    try {
      const settings = settingsForm.getValues();
      
      const prompt = `Hãy trả lời với vai trò là chatbot hỗ trợ nội bộ admin dựa trên thông tin sau:
      
      Tên chatbot: ${settings.botName}
      
      Tên công ty: ${settings.companyName}
      
      Thông tin công ty:
      ${settings.companyInfo}
      
      Loại hỗ trợ: ${getSupportTypeName(settings.supportType)}
      
      Tính cách chatbot:
      ${settings.botPersonality}
      
      Câu hỏi của người dùng:
      "${userMessage}"
      
      ${settings.supportType === 'general' ? `
      Hãy trả lời như một chatbot hỗ trợ hành chính, giúp người dùng với các vấn đề như:
      - Thông tin về quy trình hành chính của công ty
      - Hướng dẫn về các biểu mẫu và tài liệu
      - Thông tin về các quy định, chính sách công ty
      - Hỗ trợ giải đáp thắc mắc về quy trình làm việc
      - Hỗ trợ cách liên hệ với các bộ phận trong công ty
      
      Cung cấp thông tin chính xác, rõ ràng và hữu ích. Nếu không có thông tin cụ thể, hãy gợi ý liên hệ với phòng hành chính nhân sự.
      ` : ''}
      
      ${settings.supportType === 'facilities' ? `
      Hãy trả lời như một chatbot hỗ trợ cơ sở vật chất, giúp người dùng với các vấn đề như:
      - Báo cáo sự cố cơ sở vật chất (điện, nước, internet, máy lạnh,...)
      - Yêu cầu sửa chữa, bảo trì thiết bị
      - Đặt phòng họp, không gian làm việc
      - Yêu cầu vật tư, thiết bị văn phòng
      - Thông tin về quy trình sử dụng tài sản công ty
      
      Cung cấp hướng dẫn chi tiết về quy trình báo cáo, yêu cầu. Đề xuất ghi nhận thông tin cụ thể và chuyển đến bộ phận quản lý cơ sở vật chất.
      ` : ''}
      
      ${settings.supportType === 'security' ? `
      Hãy trả lời như một chatbot hỗ trợ bảo mật, giúp người dùng với các vấn đề như:
      - Vấn đề đăng nhập, quyền truy cập hệ thống
      - Báo cáo sự cố bảo mật
      - Hướng dẫn về chính sách bảo mật
      - Quy trình xử lý dữ liệu nhạy cảm
      - Yêu cầu cấp phép truy cập
      
      Nhấn mạnh về tầm quan trọng của bảo mật thông tin. Hướng dẫn quy trình chuẩn và đề xuất liên hệ với bộ phận IT/bảo mật cho các vấn đề phức tạp.
      ` : ''}
      
      ${settings.supportType === 'corporate' ? `
      Hãy trả lời như một chatbot hỗ trợ thông tin doanh nghiệp, giúp người dùng với các vấn đề như:
      - Thông tin về cấu trúc tổ chức công ty
      - Giá trị cốt lõi, tầm nhìn, sứ mệnh
      - Chính sách và quy định công ty
      - Thông tin về sự kiện nội bộ
      - Thông tin về các dự án, sáng kiến đang triển khai
      
      Cung cấp thông tin chính thức, chuyên nghiệp về doanh nghiệp. Nếu không có thông tin cụ thể, đề xuất liên hệ với bộ phận truyền thông nội bộ.
      ` : ''}
      
      Trả lời một cách tự nhiên, hữu ích và thân thiện. Giữ câu trả lời ngắn gọn, rõ ràng và dễ hiểu.
      Viết bằng tiếng Việt.
      Trả lời không quá 4 đoạn văn ngắn.`;

      // Gọi API OpenAI
      const result = await createMarketingContent(prompt);
      
      // Thêm tin nhắn bot
      const botMessage: ChatMessage = {
        id: Date.now().toString(),
        sender: 'bot',
        content: result,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Error generating bot response:", error);
      // Thêm tin nhắn lỗi
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        sender: 'bot',
        content: "Xin lỗi, tôi gặp sự cố khi xử lý câu hỏi của bạn. Vui lòng thử lại sau.",
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  // Lấy tên đầy đủ của loại hỗ trợ
  const getSupportTypeName = (id: string): string => {
    return ADMIN_SUPPORT_TYPES.find(type => type.id === id)?.name || id;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" style={{ color: THEME.secondary }}>
          Chatbot hỗ trợ nội bộ Admin
        </h1>
        <p className="text-gray-500 mt-1">
          Hỗ trợ thông tin và giải đáp các vấn đề hành chính nội bộ
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar */}
        <div>
          <Card className="h-full">
            <CardHeader>
              <CardTitle style={{ color: THEME.secondary }}>Lĩnh vực hỗ trợ</CardTitle>
              <CardDescription>
                Chọn lĩnh vực bạn cần hỗ trợ
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid grid-cols-1 h-auto space-y-1">
                    {ADMIN_SUPPORT_TYPES.map(type => (
                      <TabsTrigger 
                        key={type.id} 
                        value={type.id}
                        className="justify-start text-left py-3 h-auto flex items-start"
                        style={activeTab === type.id 
                          ? { backgroundColor: THEME.secondary + '20', color: THEME.secondary } 
                          : {}
                        }
                      >
                        <div className="flex items-center">
                          {type.id === 'general' && <Info className="h-5 w-5 mr-2" />}
                          {type.id === 'facilities' && <Building className="h-5 w-5 mr-2" />}
                          {type.id === 'security' && <Lock className="h-5 w-5 mr-2" />}
                          {type.id === 'corporate' && <FileBox className="h-5 w-5 mr-2" />}
                          <div>
                            <div className="font-medium">{type.name}</div>
                            <div className="text-xs text-gray-500">{type.description}</div>
                          </div>
                        </div>
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
              </div>

              <div className="mt-6">
                <Tabs value={chatTab} onValueChange={setChatTab}>
                  <TabsList className="grid grid-cols-2 mb-4">
                    <TabsTrigger value="chat">
                      <Bot className="h-4 w-4 mr-2" />
                      Chat
                    </TabsTrigger>
                    <TabsTrigger value="settings">
                      <Settings className="h-4 w-4 mr-2" />
                      Cài đặt
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="settings">
                    <Form {...settingsForm}>
                      <form onSubmit={settingsForm.handleSubmit(onSaveSettings)} className="space-y-4">
                        <FormField
                          control={settingsForm.control}
                          name="botName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tên chatbot</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={settingsForm.control}
                          name="companyName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tên công ty</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={settingsForm.control}
                          name="companyInfo"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Thông tin công ty</FormLabel>
                              <FormControl>
                                <Textarea 
                                  {...field} 
                                  rows={2}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={settingsForm.control}
                          name="supportType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Loại hỗ trợ</FormLabel>
                              <FormControl>
                                <Select 
                                  onValueChange={field.onChange} 
                                  defaultValue={field.value}
                                >
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Chọn loại hỗ trợ" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {ADMIN_SUPPORT_TYPES.map(type => (
                                      <SelectItem key={type.id} value={type.id}>
                                        {type.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={settingsForm.control}
                          name="botPersonality"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tính cách chatbot</FormLabel>
                              <FormControl>
                                <Textarea 
                                  {...field} 
                                  rows={2}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <Button 
                          type="submit"
                          className="w-full"
                          style={{ 
                            backgroundColor: THEME.secondary,
                            color: "white"
                          }}
                        >
                          <Settings className="h-4 w-4 mr-2" />
                          Lưu cài đặt
                        </Button>
                      </form>
                    </Form>
                  </TabsContent>
                </Tabs>
              </div>

              <div className="mt-6 p-4 bg-gray-100 rounded-lg">
                <div className="flex items-start space-x-2">
                  <HelpCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-sm">Cần trợ giúp?</h4>
                    <p className="text-xs text-gray-600 mt-1">
                      Liên hệ với phòng Hành chính qua email: admin@company.com hoặc số nội bộ: 111
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Chat */}
        <div className="md:col-span-2">
          <Card className="h-full flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-center">
                <Avatar className="h-8 w-8 mr-2">
                  <AvatarImage src="" />
                  <AvatarFallback style={{ backgroundColor: THEME.secondary + '20', color: THEME.secondary }}>
                    <Bot className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-lg" style={{ color: THEME.secondary }}>
                    {settingsForm.watch("botName")}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {getSupportTypeName(activeTab)}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="flex-grow overflow-hidden flex flex-col">
              <ScrollArea className="flex-grow pr-4">
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div 
                      key={message.id} 
                      className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div 
                        className={`
                          max-w-[80%] rounded-lg p-3 
                          ${message.sender === 'user' 
                            ? 'bg-blue-500 text-white' 
                            : 'bg-gray-100 text-gray-800'
                          }
                        `}
                      >
                        <div className="flex items-start mb-1">
                          {message.sender === 'bot' && (
                            <Avatar className="h-6 w-6 mr-2">
                              <AvatarImage src="" />
                              <AvatarFallback style={{ backgroundColor: THEME.secondary + '20', color: THEME.secondary }}>
                                <Bot className="h-3 w-3" />
                              </AvatarFallback>
                            </Avatar>
                          )}
                          <div>
                            <div className="text-xs font-medium mb-1">
                              {message.sender === 'user' ? 'Bạn' : settingsForm.watch("botName")}
                            </div>
                            <div className="text-sm whitespace-pre-wrap">
                              {message.content}
                            </div>
                            <div className="text-xs opacity-70 mt-1 text-right">
                              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                          {message.sender === 'user' && (
                            <Avatar className="h-6 w-6 ml-2">
                              <AvatarImage src="" />
                              <AvatarFallback style={{ backgroundColor: THEME.primary + '20', color: THEME.primary }}>
                                <User className="h-3 w-3" />
                              </AvatarFallback>
                            </Avatar>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 text-gray-800 rounded-lg p-3 max-w-[80%]">
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
              
              <div className="pt-4 mt-auto">
                <form onSubmit={chatForm.handleSubmit(onSendMessage)}>
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Nhập tin nhắn..."
                      {...chatForm.register("message")}
                      className="flex-grow"
                    />
                    <Button 
                      type="submit"
                      disabled={isTyping}
                      style={{ 
                        backgroundColor: THEME.secondary,
                        color: "white"
                      }}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </form>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}