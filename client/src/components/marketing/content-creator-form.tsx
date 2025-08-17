import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { createMarketingContent } from "@/lib/marketing-helpers";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { THEME } from "@/lib/constants";
import { Wand2 } from "lucide-react";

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
});

export default function ContentCreatorForm() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("email");
  const [generatedContent, setGeneratedContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Form configuration
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      contentType: "email",
      product: "",
      audience: "",
      tone: "professional",
      additionalInfo: "",
    },
  });

  // Handle form submission
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setIsGenerating(true);
      setGeneratedContent("");

      // Tạo prompt cho AI dựa trên form
      const prompt = `Tạo nội dung ${getContentTypeName(values.contentType)} cho sản phẩm: ${values.product}. 
      Đối tượng mục tiêu: ${values.audience}. 
      Giọng điệu: ${values.tone}. 
      Thông tin bổ sung: ${values.additionalInfo || "Không có"}. 
      Hãy viết bằng tiếng Việt. 
      Hãy trả về định dạng đã được soạn thảo đầy đủ và sẵn sàng sử dụng.`;

      // Gọi API OpenAI
      const result = await createMarketingContent(prompt);
      setGeneratedContent(result);

      toast({
        title: "Thành công",
        description: "Đã tạo nội dung Marketing thành công",
      });
    } catch (error) {
      console.error("Error generating content:", error);
      toast({
        title: "Lỗi",
        description: `Không thể tạo nội dung: ${error}`,
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Lấy tên đầy đủ của loại nội dung
  const getContentTypeName = (id: string): string => {
    return CONTENT_TYPES.find(type => type.id === id)?.name || id;
  };

  // Xử lý khi chọn tab
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    form.setValue("contentType", value);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle style={{ color: THEME.secondary }}>Tạo nội dung Marketing</CardTitle>
          <CardDescription>
            Tạo nội dung chất lượng cao cho các chiến dịch Marketing của bạn
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-6">
              <Tabs value={activeTab} onValueChange={handleTabChange}>
                <TabsList className="grid grid-cols-5 mb-6">
                  {CONTENT_TYPES.map(type => (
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

                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <TabsContent value={activeTab} forceMount={true} className="space-y-4">
                      <FormField
                        control={form.control}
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
                        control={form.control}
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
                        control={form.control}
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
                        control={form.control}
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

                      <Button 
                        type="submit"
                        disabled={isGenerating}
                        className="flex items-center gap-2"
                        style={{ 
                          backgroundColor: THEME.secondary,
                          color: "white"
                        }}
                      >
                        <Wand2 className="h-4 w-4" />
                        {isGenerating ? "Đang tạo..." : "Tạo nội dung"}
                      </Button>
                    </TabsContent>
                  </form>
                </Form>
              </Tabs>
            </div>

            <div className="space-y-4">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle style={{ color: THEME.primary }}>Kết quả</CardTitle>
                </CardHeader>
                <CardContent>
                  {isGenerating ? (
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-[90%]" />
                      <Skeleton className="h-4 w-[80%]" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-[85%]" />
                      <Skeleton className="h-4 w-[90%]" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-[75%]" />
                    </div>
                  ) : (
                    generatedContent ? (
                      <div className="whitespace-pre-wrap border p-4 rounded-md bg-gray-50 min-h-[60vh] max-h-[65vh] overflow-y-auto">
                        {generatedContent}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center p-12 text-gray-500 h-[60vh]">
                        <Wand2 className="h-12 w-12 mb-4 opacity-20" />
                        <p>Điền thông tin bên trái và nhấn "Tạo nội dung" để tạo nội dung Marketing</p>
                      </div>
                    )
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