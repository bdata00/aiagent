import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { createMarketingContent } from "@/lib/marketing-helpers";
import { THEME } from "@/lib/constants";
import { FileCheck, FileWarning, Braces, Scroll, Globe, Calendar } from "lucide-react";

// Các loại kịch bản kiểm thử
const STRATEGY_TYPES = [
  {
    id: "comprehensive",
    name: "Chiến lược toàn diện",
    description: "Kịch bản kiểm thử toàn diện cho dự án"
  },
  {
    id: "risk-based",
    name: "Kiểm thử theo rủi ro",
    description: "Kịch bản kiểm thử dựa trên phân tích rủi ro"
  },
  {
    id: "agile",
    name: "Kiểm thử Agile",
    description: "Kịch bản kiểm thử cho dự án Agile"
  },
  {
    id: "release",
    name: "Kế hoạch phát hành",
    description: "Kịch bản kiểm thử trước khi phát hành"
  }
];

// Form schema
const formSchema = z.object({
  strategyType: z.string({
    required_error: "Vui lòng chọn loại kịch bản kiểm thử"
  }),
  projectName: z.string().min(1, { message: "Vui lòng nhập tên dự án" }),
  projectDescription: z.string().min(1, { message: "Vui lòng nhập mô tả dự án" }),
  testObjectives: z.string().min(1, { message: "Vui lòng nhập mục tiêu kiểm thử" }),
  projectScope: z.string().min(1, { message: "Vui lòng nhập phạm vi dự án" }),
  testEnvironment: z.string().min(1, { message: "Vui lòng nhập môi trường kiểm thử" }),
  timeline: z.string().min(1, { message: "Vui lòng nhập khung thời gian" }),
  resources: z.string().min(1, { message: "Vui lòng nhập nguồn lực hiện có" }),
  constraints: z.string().optional(),
  risks: z.string().optional(),
  additionalInfo: z.string().optional(),
});

export default function TestStrategy() {
  const [location] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("comprehensive");
  const [strategyResult, setStrategyResult] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Form configuration
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      strategyType: "comprehensive",
      projectName: "",
      projectDescription: "",
      testObjectives: "",
      projectScope: "",
      testEnvironment: "",
      timeline: "",
      resources: "",
      constraints: "",
      risks: "",
      additionalInfo: "",
    },
  });

  // Handle form submission
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setIsGenerating(true);
      setStrategyResult("");

      // Tạo prompt cho AI dựa trên form
      const prompt = `Hãy tạo ${getStrategyTypeName(values.strategyType)} dựa trên thông tin sau:
      
      Tên dự án: ${values.projectName}
      
      Mô tả dự án:
      ${values.projectDescription}
      
      Mục tiêu kiểm thử:
      ${values.testObjectives}
      
      Phạm vi dự án:
      ${values.projectScope}
      
      Môi trường kiểm thử:
      ${values.testEnvironment}
      
      Khung thời gian:
      ${values.timeline}
      
      Nguồn lực hiện có:
      ${values.resources}
      
      ${values.constraints ? `Các ràng buộc: ${values.constraints}` : ''}
      ${values.risks ? `Các rủi ro: ${values.risks}` : ''}
      ${values.additionalInfo ? `Thông tin bổ sung: ${values.additionalInfo}` : ''}
      
      ${values.strategyType === 'comprehensive' ? `
      Hãy tạo kịch bản kiểm thử toàn diện cho dự án, bao gồm:
      1. Tóm tắt dự án
      2. Mục tiêu và phạm vi kiểm thử
      3. Các loại kiểm thử cần thực hiện
      4. Phương pháp kiểm thử đề xuất
      5. Kỹ thuật kiểm thử
      6. Tiêu chí vào/ra cho mỗi giai đoạn kiểm thử
      7. Môi trường kiểm thử
      8. Kế hoạch quản lý lỗi
      9. Báo cáo và tài liệu kiểm thử
      10. Kế hoạch đảm bảo chất lượng
      11. Quy trình kiểm soát thay đổi
      12. Lịch trình kiểm thử
      13. Phân bổ nguồn lực
      14. Quy trình theo dõi và báo cáo tiến độ
      15. Tiêu chí chấp nhận
      16. Các rủi ro và kế hoạch giảm thiểu
      ` : ''}
      
      ${values.strategyType === 'risk-based' ? `
      Hãy tạo kịch bản kiểm thử dựa trên phân tích rủi ro, bao gồm:
      1. Tóm tắt dự án
      2. Phương pháp đánh giá rủi ro
      3. Phân tích rủi ro chi tiết (phân loại tính năng theo mức độ rủi ro)
      4. Phân bổ nỗ lực kiểm thử dựa trên rủi ro
      5. Kế hoạch kiểm thử cho các tính năng có rủi ro cao
      6. Kế hoạch kiểm thử cho các tính năng có rủi ro trung bình
      7. Kiểm thử tối thiểu cho các tính năng có rủi ro thấp
      8. Ma trận rủi ro theo tính năng
      9. Chiến lược giảm thiểu rủi ro
      10. Quy trình xem xét và điều chỉnh đánh giá rủi ro
      11. Tiêu chí chấp nhận rủi ro
      12. Kế hoạch dự phòng
      ` : ''}
      
      ${values.strategyType === 'agile' ? `
      Hãy tạo kịch bản kiểm thử cho dự án Agile, bao gồm:
      1. Tóm tắt dự án
      2. Phương pháp kiểm thử Agile
      3. Quy trình kiểm thử cho mỗi Sprint
      4. Kiểm thử tự động (chiến lược và phạm vi)
      5. Kiểm thử liên tục
      6. Quy trình nghiệm thu User Story
      7. Quy trình xử lý lỗi trong Sprint
      8. Kiểm thử hồi quy
      9. Việc tích hợp QA trong quy trình Agile
      10. Các buổi demo và review
      11. Đo lường và báo cáo chất lượng
      12. Cải tiến liên tục quy trình kiểm thử
      13. Definition of Done (DoD) liên quan đến kiểm thử
      ` : ''}
      
      ${values.strategyType === 'release' ? `
      Hãy tạo kịch bản kiểm thử trước khi phát hành, bao gồm:
      1. Tóm tắt dự án và phiên bản phát hành
      2. Quy trình phát hành
      3. Kiểm thử hồi quy toàn diện
      4. Kiểm thử chấp nhận người dùng (UAT)
      5. Kiểm thử hiệu năng và tải
      6. Kiểm thử bảo mật
      7. Kiểm thử phục hồi và dự phòng
      8. Go/No-Go tiêu chí
      9. Danh sách kiểm tra trước khi phát hành
      10. Kế hoạch khắc phục sự cố sau phát hành
      11. Quy trình triển khai
      12. Quy trình rollback
      13. Kế hoạch theo dõi sau phát hành
      14. Lịch trình phát hành
      ` : ''}
      
      Vui lòng cung cấp một kịch bản kiểm thử chi tiết, chuyên nghiệp và thực tế.
      Viết bằng tiếng Việt, định dạng rõ ràng với các mục và phần có đánh số.
      Đề xuất thông tin cụ thể và có thể thực hiện được.`;

      // Gọi API OpenAI
      const result = await createMarketingContent(prompt);
      setStrategyResult(result);

      toast({
        title: "Thành công",
        description: "Đã tạo kịch bản kiểm thử thành công",
      });
    } catch (error) {
      console.error("Error generating test strategy:", error);
      toast({
        title: "Lỗi",
        description: `Không thể tạo kịch bản kiểm thử: ${error}`,
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Lấy tên đầy đủ của loại kịch bản
  const getStrategyTypeName = (id: string): string => {
    return STRATEGY_TYPES.find(type => type.id === id)?.name || id;
  };

  // Xử lý khi chọn tab
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    form.setValue("strategyType", value);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" style={{ color: THEME.secondary }}>
          Đề xuất kịch bản kiểm thử
        </h1>
        <p className="text-gray-500 mt-1">
          Tạo kịch bản kiểm thử chi tiết cho dự án phần mềm
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle style={{ color: THEME.secondary }}>Đề xuất kịch bản kiểm thử</CardTitle>
          <CardDescription>
            Nhập thông tin dự án để nhận đề xuất kịch bản kiểm thử phù hợp
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-6">
              <Tabs value={activeTab} onValueChange={handleTabChange}>
                <TabsList className="grid grid-cols-4 mb-6">
                  {STRATEGY_TYPES.map(type => (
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
                        name="projectName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tên dự án</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Nhập tên dự án" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="projectDescription"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mô tả dự án</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Mô tả chi tiết về dự án" 
                                {...field} 
                                rows={3}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="testObjectives"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mục tiêu kiểm thử</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Mục tiêu kiểm thử của dự án" 
                                {...field} 
                                rows={2}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="projectScope"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phạm vi dự án</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Phạm vi của dự án, bao gồm và không bao gồm những gì" 
                                {...field} 
                                rows={2}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="testEnvironment"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Môi trường kiểm thử</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Mô tả môi trường kiểm thử hiện có hoặc cần thiết" 
                                {...field} 
                                rows={2}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="timeline"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Khung thời gian</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Khung thời gian cho dự án và kiểm thử" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="resources"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nguồn lực hiện có</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Nguồn lực hiện có cho kiểm thử (nhân sự, công cụ, v.v.)" 
                                {...field} 
                                rows={2}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="constraints"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Ràng buộc (nếu có)</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Các ràng buộc về thời gian, ngân sách, nguồn lực, kỹ thuật, v.v." 
                                {...field} 
                                rows={2}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="risks"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Rủi ro (nếu có)</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Các rủi ro đã biết trong dự án" 
                                {...field} 
                                rows={2}
                              />
                            </FormControl>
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
                                placeholder="Thông tin bổ sung nào khác" 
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
                        disabled={isGenerating}
                        className="flex items-center gap-2"
                        style={{ 
                          backgroundColor: THEME.secondary,
                          color: "white"
                        }}
                      >
                        <FileCheck className="h-4 w-4" />
                        {isGenerating ? "Đang tạo kịch bản..." : `Tạo ${getStrategyTypeName(activeTab)}`}
                      </Button>
                    </TabsContent>
                  </form>
                </Form>
              </Tabs>
            </div>

            <div className="space-y-4">
              <Card className="h-full">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle style={{ color: THEME.primary }}>Kịch bản kiểm thử</CardTitle>
                    <div className="flex gap-2">
                      {activeTab === 'comprehensive' && <Scroll className="h-5 w-5 text-gray-400" />}
                      {activeTab === 'risk-based' && <FileWarning className="h-5 w-5 text-gray-400" />}
                      {activeTab === 'agile' && <Braces className="h-5 w-5 text-gray-400" />}
                      {activeTab === 'release' && <Globe className="h-5 w-5 text-gray-400" />}
                    </div>
                  </div>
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
                    strategyResult ? (
                      <div className="whitespace-pre-wrap border p-4 rounded-md bg-gray-50 min-h-[60vh] max-h-[65vh] overflow-y-auto">
                        {strategyResult}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center p-12 text-gray-500 h-[60vh]">
                        <FileCheck className="h-12 w-12 mb-4 opacity-20" />
                        <p>Nhập thông tin và nhấn "Tạo {getStrategyTypeName(activeTab)}" để nhận kịch bản kiểm thử</p>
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