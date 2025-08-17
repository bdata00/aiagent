import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAgents } from '@/lib/api';
import { DepartmentConfig, DEPARTMENTS } from '@/lib/constants';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from 'wouter';
import { 
  Heart, 
  Search, 
  TrendingUp, 
  Megaphone, 
  ClipboardList, 
  CheckSquare, 
  Layout, 
  Users, 
  DollarSign, 
  Briefcase, 
  Building, 
  Bot,
  Mail,
  LineChart,
  FileText,
  Target,
  BarChart3,
  FileCheck,
  PenTool,
  Layers,
  MessagesSquare,
  MousePointer2,
  Activity,
  FileEdit,
  Clock,
  FlaskConical,
  Bug,
  Code,
  Percent,
  Compass,
  UserRound,
  BarChart,
  FileSpreadsheet,
  Calculator,
  AlertCircle,
  Home,
  CalendarClock,
  Lightbulb
} from 'lucide-react';
import { Agent } from '@shared/schema';

// Map of Vietnamese translations for the department descriptions
const DEPARTMENT_DESCRIPTIONS: Record<string, string> = {
  "sales": "Tăng năng suất và hiệu quả bán hàng",
  "marketing": "Tăng hiệu quả chiến dịch marketing, cá nhân hoá trải nghiệm khách hàng",
  "business_analysis": "Hỗ trợ phân tích yêu cầu, tạo tài liệu và tương tác với khách hàng",
  "testing": "Tăng tốc độ và hiệu quả kiểm thử phần mềm",
  "ui_ux_design": "Nâng cao trải nghiệm người dùng và rút ngắn vòng đời thiết kế",
  "hr": "Tối ưu quy trình tuyển dụng, đào tạo và giữ chân nhân sự",
  "accounting": "Tự động hóa nghiệp vụ kế toán và dự báo tài chính",
  "administration": "Hỗ trợ vận hành trơn tru các hoạt động nội bộ"
};

// Chi tiết các AI agent cho từng phòng ban theo tài liệu (Đã dịch sang tiếng Việt)
const VIETNAMESE_AGENT_NAMES: Record<string, string[]> = {
  "sales": [
    "Đánh giá khách hàng tiềm năng", 
    "Tự động hóa Email & Theo dõi", 
    "Phân tích bán hàng", 
    "Tạo kịch bản bán hàng",
    "Dự báo doanh thu",
    "Phân tích đối thủ cạnh tranh"
  ],
  "marketing": [
    "Tạo nội dung Marketing", 
    "Phân tích thị trường và khách hàng", 
    "Tối ưu hóa quảng cáo",
    "Lập kế hoạch chiến dịch",
    "Theo dõi hiệu suất Marketing"
  ],
  "business_analysis": [
    "Chuyển đổi cuộc họp thành tài liệu", 
    "Tạo mẫu giao diện", 
    "Phân tích phản hồi khách hàng",
    "Tạo use case & user story",
    "Hỗ trợ tạo tài liệu nghiệp vụ"
  ],
  "testing": [
    "Tạo test case tự động", 
    "Đề xuất kịch bản kiểm thử", 
    "Phân tích lỗi hệ thống",
    "Kiểm thử tự động",
    "Phân tích độ bao phủ kiểm thử"
  ],
  "ui_ux_design": [
    "Hỗ trợ thiết kế wireframe", 
    "Phân tích hành vi người dùng", 
    "Tạo nội dung UX",
    "Kiểm tra tính nhất quán UI/UX",
    "Lập kế hoạch A/B Testing"
  ],
  "hr": [
    "Sàng lọc CV", 
    "Tạo tài liệu HR", 
    "Phân tích dữ liệu nhân sự",
    "Phân tích lương bổng",
    "Đề xuất chương trình đào tạo",
    "Chatbot hỗ trợ nội bộ HR"
  ],
  "accounting": [
    "Tự động hóa xử lý chứng từ", 
    "Phân loại giao dịch", 
    "Tạo báo cáo tài chính",
    "Phân tích dòng tiền",
    "Kiểm tra lỗi kế toán"
  ],
  "administration": [
    "Quản lý cơ sở vật chất", 
    "Tạo văn bản hành chính", 
    "Nhắc nhở công việc",
    "Phân tích sử dụng tài nguyên",
    "Chatbot hỗ trợ nội bộ Admin"
  ]
};

// Chi tiết mô tả các AI agent
const SAMPLE_DESCRIPTIONS: Record<string, string[]> = {
  "sales": [
    "Gợi ý và đánh giá khách hàng tiềm năng dựa trên dữ liệu, giúp sales tập trung vào các lead có khả năng chuyển đổi cao",
    "Tự động hóa quy trình gửi email và theo dõi, tạo mẫu email cá nhân hóa và lên lịch follow-up",
    "Phân tích lịch sử bán hàng để nhận diện xu hướng và đề xuất cách tối ưu quy trình sale",
    "Tạo và tối ưu script telesale hoặc đề xuất cuộc họp với nội dung thuyết phục",
    "Dự đoán doanh thu và hiệu suất bán hàng dựa trên dữ liệu lịch sử và xu hướng thị trường",
    "Tổng hợp và phân tích thông tin đối thủ cạnh tranh để hỗ trợ chiến lược bán hàng"
  ],
  "marketing": [
    "Tạo nội dung chất lượng cao cho truyền thông xã hội, email, blog và landing page phù hợp với đối tượng mục tiêu",
    "Phân tích xu hướng thị trường và hành vi khách hàng để đề xuất chiến lược marketing hiệu quả",
    "Tối ưu hóa chiến dịch quảng cáo trên các nền tảng như Google Ads và Facebook Ads để tăng ROI",
    "Đề xuất kế hoạch chiến dịch marketing đa kênh phù hợp với mục tiêu kinh doanh",
    "Theo dõi hiệu suất chiến dịch marketing và tạo báo cáo tự động với những insights có giá trị"
  ],
  "business_analysis": [
    "Chuyển đổi nội dung cuộc họp với khách hàng thành tài liệu yêu cầu chi tiết (BRD, SRS) một cách tự động",
    "Tạo mockup sơ bộ từ mô tả yêu cầu để trình bày với khách hàng và đội phát triển",
    "Tự động tổng hợp và phân tích phản hồi từ khách hàng để cải thiện sản phẩm",
    "Gợi ý use case và user stories chi tiết dựa trên yêu cầu đầu vào của khách hàng",
    "Hỗ trợ soạn thảo các tài liệu nghiệp vụ, báo cáo và trình bày một cách nhanh chóng và chuyên nghiệp"
  ],
  "testing": [
    "Tự động sinh test case đầy đủ từ yêu cầu người dùng và đặc tả kỹ thuật",
    "Đề xuất kịch bản kiểm thử toàn diện theo luồng người dùng để đảm bảo trải nghiệm tốt nhất",
    "Phân tích log hệ thống và báo cáo lỗi chi tiết với các đề xuất sửa chữa",
    "Hỗ trợ tự động hóa kiểm thử API, UI và tích hợp để tiết kiệm thời gian và nguồn lực",
    "Phân tích mức độ bao phủ kiểm thử và đề xuất các trường hợp cần bổ sung"
  ],
  "ui_ux_design": [
    "Gợi ý wireframe và UI mẫu dựa trên mô tả yêu cầu từ người dùng",
    "Phân tích hành vi người dùng từ dữ liệu để đề xuất cải thiện trải nghiệm người dùng",
    "Tạo nội dung UX writing chất lượng cao cho onboarding, hướng dẫn sử dụng và thông báo",
    "Kiểm tra tính nhất quán của UI/UX theo design guideline và đề xuất điều chỉnh",
    "Hỗ trợ lập kế hoạch A/B testing để đánh giá hiệu quả của các phương án thiết kế khác nhau"
  ],
  "hr": [
    "Lọc CV ứng viên và đề xuất những người phù hợp nhất với yêu cầu tuyển dụng",
    "Tạo JD, thư mời phỏng vấn, bài test kỹ năng và các tài liệu HR khác nhanh chóng",
    "Phân tích dữ liệu nhân sự như vắng mặt, hiệu suất, nghỉ việc để đề xuất chiến lược giữ chân nhân viên",
    "Đề xuất chương trình đào tạo cá nhân hóa cho từng nhân viên dựa trên kỹ năng và nhu cầu",
    "Chatbot hỗ trợ trả lời câu hỏi của nhân viên HR về chính sách, phúc lợi và quy trình nội bộ"
  ],
  "accounting": [
    "Tự động nhập liệu từ hóa đơn, chứng từ để giảm công việc thủ công và sai sót",
    "Phân loại giao dịch và đối soát ngân hàng một cách chính xác và hiệu quả",
    "Tạo báo cáo tài chính định kỳ với phân tích chi tiết về tình hình tài chính",
    "Phân tích dòng tiền, chi phí, lợi nhuận để đề xuất chiến lược tài chính",
    "Hỗ trợ kiểm tra sai sót trong dữ liệu kế toán và gợi ý điều chỉnh kịp thời"
  ],
  "administration": [
    "Quản lý đặt phòng họp, lịch làm việc, chấm công và sử dụng tài nguyên văn phòng",
    "Gợi ý và tạo mẫu văn bản hành chính như tờ trình, thông báo, biên bản họp",
    "Theo dõi và nhắc nhở các công việc định kỳ để đảm bảo hoạt động văn phòng hiệu quả",
    "Phân tích dữ liệu sử dụng văn phòng (điện, nước, tài nguyên) để tối ưu chi phí",
    "Trả lời câu hỏi nội bộ 24/7 thông qua chatbot về quy trình, chính sách và thông tin văn phòng Admin"
  ]
};

// Sample Vietnamese names
const VIETNAMESE_NAMES = [
  "Lan", "Hoa", "Mai", "Tuấn", "Minh", "Hùng", "Thảo", "Hương", "Tâm", "Trung",
  "Linh", "Hà", "Nga", "Quân", "Dũng", "Thắng", "Thúy", "Phương", "Tú", "Hải"
];

// Map of department icons
const departmentIconMap: Record<string, React.ComponentType<any>> = {
  'sales': TrendingUp,
  'marketing': Megaphone,
  'business_analysis': ClipboardList,
  'testing': CheckSquare,
  'ui_ux_design': Layout,
  'hr': Users,
  'accounting': DollarSign,
  'administration': Briefcase
};

// Map of department colors for icons
const departmentColorMap: Record<string, string> = {
  'sales': "#22c55e", // green-500
  'marketing': "#a855f7", // purple-500
  'business_analysis': "#3b82f6", // blue-500
  'testing': "#ef4444", // red-500
  'ui_ux_design': "#6366f1", // indigo-500
  'hr': "#eab308", // yellow-500 
  'accounting': "#14b8a6", // teal-500
  'administration': "#f97316" // orange-500
};

// Map các icon cho từng AI agent dựa trên tên
const agentIconMap: Record<string, React.ComponentType<any>> = {
  // Sales
  "Đánh giá khách hàng tiềm năng": Target,
  "Tự động hóa Email & Theo dõi": Mail,
  "Phân tích bán hàng": BarChart3,
  "Tạo kịch bản bán hàng": FileText,
  "Dự báo doanh thu": LineChart,
  "Phân tích đối thủ cạnh tranh": Compass,
  
  // Marketing
  "Tạo nội dung Marketing": FileEdit,
  "Phân tích thị trường và khách hàng": Compass,
  "Tối ưu hóa quảng cáo": Target,
  "Lập kế hoạch chiến dịch": Layers,
  "Theo dõi hiệu suất Marketing": Activity,
  
  // BA
  "Chuyển đổi cuộc họp thành tài liệu": FileText,
  "Tạo mẫu giao diện": Layers,
  "Phân tích phản hồi khách hàng": MessagesSquare,
  "Tạo use case & user story": ClipboardList,
  "Hỗ trợ tạo tài liệu nghiệp vụ": FileCheck,
  
  // Testing
  "Tạo test case tự động": FileCheck,
  "Đề xuất kịch bản kiểm thử": ClipboardList,
  "Phân tích lỗi hệ thống": Bug,
  "Kiểm thử tự động": Code,
  "Phân tích độ bao phủ kiểm thử": Percent,
  
  // UI/UX
  "Hỗ trợ thiết kế wireframe": PenTool,
  "Phân tích hành vi người dùng": MousePointer2,
  "Tạo nội dung UX": FileEdit,
  "Kiểm tra tính nhất quán UI/UX": Layout,
  "Lập kế hoạch A/B Testing": FlaskConical,
  
  // HR
  "Sàng lọc CV": FileCheck,
  "Tạo tài liệu HR": FileText,
  "Phân tích dữ liệu nhân sự": UserRound,
  "Đề xuất chương trình đào tạo": Lightbulb,
  "Chatbot hỗ trợ nội bộ HR": Bot,
  
  // Accounting
  "Tự động hóa xử lý chứng từ": FileSpreadsheet,
  "Phân loại giao dịch": DollarSign,
  "Tạo báo cáo tài chính": FileText,
  "Phân tích dòng tiền": Calculator,
  "Kiểm tra lỗi kế toán": AlertCircle,
  
  // Admin
  "Quản lý cơ sở vật chất": Home,
  "Tạo văn bản hành chính": FileText,
  "Nhắc nhở công việc": CalendarClock,
  "Phân tích sử dụng tài nguyên": BarChart,
  "Chatbot hỗ trợ nội bộ Admin": Bot
};

interface DepartmentAgentsProps {
  departmentId: Department['id'];
}

type Department = {
  id: string;
};

const DepartmentAgents = ({ departmentId }: DepartmentAgentsProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('last-used');
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  
  // Get department data
  const department = DEPARTMENTS.find(d => d.id === departmentId);
  
  // Get agents data
  const { data: fetchedAgents, isLoading } = useQuery({
    queryKey: ['agents'],
    queryFn: getAgents
  });
  
  // Generate sample agents for this department if none exist
  const generateSampleAgents = () => {
    const sampleAgents: Agent[] = [];
    if (departmentId && VIETNAMESE_AGENT_NAMES[departmentId]) {
      const names = VIETNAMESE_AGENT_NAMES[departmentId];
      const descriptions = SAMPLE_DESCRIPTIONS[departmentId];
      
      for (let i = 0; i < names.length; i++) {
        const personaName = VIETNAMESE_NAMES[Math.floor(Math.random() * VIETNAMESE_NAMES.length)];
        sampleAgents.push({
          id: i + 1,
          name: names[i],
          description: descriptions[i],
          department: departmentId as any,
          icon: "ai",
          color: "bg-blue-500", // Add default color
          systemPrompt: "",
          isPrebuilt: true,
          createdAt: new Date(),
          settings: { personaName }
        });
      }
    }
    return sampleAgents;
  };
  
  // Luôn luôn hiển thị các agent mẫu cho từng phòng ban
  const agents = fetchedAgents?.filter(a => a.department === departmentId) || [];
  const sampleAgents = generateSampleAgents();
  
  // Luôn luôn sử dụng sampleAgents bất kể agents có dữ liệu hay không
  const combinedAgents = sampleAgents;
  
  // Filter agents based on search term
  const filteredAgents = combinedAgents.filter(agent => 
    agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.description.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Sort agents based on sort order
  const sortedAgents = [...filteredAgents].sort((a, b) => {
    if (sortOrder === 'last-used') {
      return (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0);
    } else if (sortOrder === 'alphabetical') {
      return a.name.localeCompare(b.name);
    } else {
      return favorites.has(b.id) ? 1 : -1;
    }
  });

  const toggleFavorite = (id: number) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(id)) {
      newFavorites.delete(id);
    } else {
      newFavorites.add(id);
    }
    setFavorites(newFavorites);
  };

  if (!department) return <div>Không tìm thấy phòng ban</div>;

  return (
    <div className="container mx-auto py-6">
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            {(() => {
              const IconComponent = departmentIconMap[departmentId] || Building;
              // Sử dụng màu từ departmentColorMap thay vì chuyển đổi từ class
              const iconColor = departmentColorMap[departmentId] || "#3b82f6"; // blue-500 mặc định
              return (
                <div className="mr-2 p-2 rounded-lg" style={{ backgroundColor: iconColor + '20' }}>
                  <IconComponent className="h-6 w-6" style={{ color: iconColor }} />
                </div>
              );
            })()}
            {department.name}
            <Badge 
              className="ml-2" 
              style={{ backgroundColor: departmentColorMap[departmentId] || "#3b82f6" }}
            >
              {sortedAgents.length} Agents
            </Badge>
          </h1>
          <Link href="/create-agent">
            <Button>Tạo Agent mới</Button>
          </Link>
        </div>
        
        <p className="text-gray-500">
          {DEPARTMENT_DESCRIPTIONS[departmentId] || department.description}
        </p>
        
        <div className="flex justify-between items-center mt-2">
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4" style={{ color: departmentColorMap[departmentId] || "#3b82f6" }} />
            <Input
              placeholder="Tìm kiếm agent..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <Select value={sortOrder} onValueChange={setSortOrder}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sắp xếp theo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last-used">Sử dụng gần đây</SelectItem>
              <SelectItem value="alphabetical">Theo bảng chữ cái</SelectItem>
              <SelectItem value="favorites">Yêu thích</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 auto-rows-fr gap-8 mt-6">
          {isLoading ? (
            Array(3).fill(0).map((_, i) => (
              <Card key={i} className="w-full animate-pulse bg-gray-100 flex flex-col">
                <div className="p-4 flex-grow">
                  <div className="h-12 bg-gray-200 rounded"></div>
                  <div className="h-32 mt-4 bg-gray-200 rounded"></div>
                </div>
              </Card>
            ))
          ) : sortedAgents.length === 0 ? (
            <div className="col-span-3 text-center py-12">
              <p className="text-gray-500">Không tìm thấy AI Agent nào</p>
            </div>
          ) : (
            sortedAgents.map(agent => (
              <Link 
                key={agent.id} 
                href={
                  agent.name === "Tạo nội dung Marketing" ? "/content-creator?from=marketing" : 
                  agent.name === "Tối ưu hóa quảng cáo" ? "/ad-optimizer?from=marketing" : 
                  agent.name === "Phân tích thị trường và khách hàng" ? "/market-analysis?from=marketing" :
                  agent.name === "Lập kế hoạch chiến dịch" ? "/campaign-planner?from=marketing" :
                  agent.name === "Theo dõi hiệu suất Marketing" ? "/marketing-performance?from=marketing" :
                  agent.name === "Đánh giá khách hàng tiềm năng" ? "/lead-evaluation?from=sales" :
                  agent.name === "Tự động hóa Email & Theo dõi" ? "/email-automation?from=sales" :
                  agent.name === "Phân tích bán hàng" ? "/sales-analytics?from=sales" :
                  agent.name === "Tạo kịch bản bán hàng" ? "/sales-script?from=sales" :
                  agent.name === "Dự báo doanh thu" ? "/revenue-forecast?from=sales" :
                  agent.name === "Phân tích đối thủ cạnh tranh" ? "/competitor-analysis?from=sales" :
                  agent.name === "Chuyển đổi cuộc họp thành tài liệu" ? "/meeting-to-docs?from=business_analysis" :
                  agent.name === "Tạo mẫu giao diện" ? "/ui-mockup?from=business_analysis" :
                  agent.name === "Phân tích phản hồi khách hàng" ? "/feedback-analysis?from=business_analysis" :
                  agent.name === "Tạo use case & user story" ? "/use-case-creator?from=business_analysis" :
                  agent.name === "Hỗ trợ tạo tài liệu nghiệp vụ" ? "/business-docs?from=business_analysis" :
                  agent.name === "Tạo test case tự động" ? "/test-case-generator?from=qa_testing" :
                  agent.name === "Đề xuất kịch bản kiểm thử" ? "/test-strategy?from=qa_testing" :
                  agent.name === "Kiểm thử tự động" ? "/automated-testing?from=qa_testing" :
                  agent.name === "Phân tích độ bao phủ kiểm thử" ? "/test-coverage?from=qa_testing" :
                  agent.name === "Phân tích lỗi hệ thống" ? "/bug-analysis?from=qa_testing" :
                  agent.name === "Hỗ trợ thiết kế wireframe" ? "/wireframe-design?from=ui_ux" :
                  agent.name === "Phân tích hành vi người dùng" ? "/user-behavior?from=ui_ux" :
                  agent.name === "Tạo nội dung UX" ? "/ux-content?from=ui_ux" :
                  agent.name === "Kiểm tra tính nhất quán UI/UX" ? "/ui-consistency?from=ui_ux" :
                  agent.name === "Sàng lọc CV" ? "/cv-screening?from=hr" :
                  agent.name === "Tạo tài liệu HR" ? "/hr-documents?from=hr" :
                  agent.name === "Phân tích dữ liệu nhân sự" ? "/hr-analytics?from=hr" :
                  agent.name === "Phân tích lương bổng" ? "/compensation-analysis?from=hr" :
                  agent.name === "Đề xuất chương trình đào tạo" ? "/training-program?from=hr" :
                  agent.name === "Chatbot hỗ trợ nội bộ HR" ? "/hr-chatbot?from=hr" :
                  agent.name === "Tự động hóa xử lý chứng từ" ? "/document-automation?from=accounting" :
                  agent.name === "Phân loại giao dịch" ? "/transaction-classification?from=accounting" :
                  agent.name === "Tạo báo cáo tài chính" ? "/financial-reports?from=accounting" :
                  agent.name === "Phân tích dòng tiền" ? "/cash-flow-analysis?from=accounting" :
                  agent.name === "Kiểm tra lỗi kế toán" ? "/accounting-error-check?from=accounting" :
                  agent.name === "Quản lý cơ sở vật chất" ? "/facility-management?from=office" :
                  agent.name === "Tạo văn bản hành chính" ? "/admin-documents?from=office" :
                  agent.name === "Nhắc nhở công việc" ? "/task-reminders?from=office" :
                  agent.name === "Phân tích sử dụng tài nguyên" ? "/resource-usage?from=office" :
                  agent.name === "Chatbot hỗ trợ nội bộ Admin" ? "/admin-chatbot?from=office" :
                  `/chat/${agent.id}`
                } 
                className="h-full"
              >
                <Card className="w-full hover:shadow-md transition-shadow cursor-pointer h-full flex flex-col">
                  <CardHeader className="bg-gray-50 pb-2 relative">
                    <div className="flex justify-between items-start">
                      <div className="flex items-start">
                        <div className="mr-3 mt-1">
                          {(() => {
                            // Sử dụng icon cụ thể cho từng loại agent dựa trên tên
                            const IconComponent = agentIconMap[agent.name] || departmentIconMap[agent.department] || Bot;
                            // Sử dụng màu từ departmentColorMap thay vì chuyển đổi từ class
                            const iconColor = departmentColorMap[agent.department] || "#3b82f6"; // blue-500 mặc định
                            return (
                              <div className="h-10 w-10 rounded-lg flex items-center justify-center" 
                                style={{ backgroundColor: iconColor + '20' }} // Nền mờ với màu của phòng ban
                              >
                                <IconComponent className="h-6 w-6" style={{ color: iconColor }} />
                              </div>
                            );
                          })()}
                        </div>
                        <div>
                          <Badge className="mb-2" variant="outline">New</Badge>
                          <CardTitle className="text-base">{agent.name}</CardTitle>
                          <CardDescription className="mt-1">
                            {typeof agent.settings === 'object' && agent.settings 
                              ? (agent.settings as any).personaName || ''
                              : ''}
                          </CardDescription>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleFavorite(agent.id);
                        }}
                      >
                        <Heart
                          className={`h-5 w-5 ${favorites.has(agent.id) ? 'fill-red-500 text-red-500' : ''}`}
                          style={{ color: favorites.has(agent.id) ? "#ef4444" : departmentColorMap[agent.department] || "#3b82f6" }}
                        />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-2 pb-4 flex-grow">
                    <p className="text-xs text-gray-600">
                      {agent.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default DepartmentAgents;