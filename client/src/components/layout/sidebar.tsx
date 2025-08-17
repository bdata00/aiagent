import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { SIDEBAR_ITEMS, THEME, DEPARTMENTS } from "@/lib/constants";
import { useI18n } from "@/contexts/i18n-context";
import { 
  Cpu, 
  ChevronRight,
  ChevronLeft,
  Briefcase,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Megaphone,
  ClipboardList,
  CheckSquare,
  Layout,
  Users,
  DollarSign,
  Building,
  Home
} from "lucide-react";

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

export default function Sidebar() {
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [departmentsOpen, setDepartmentsOpen] = useState(true);
  const { t } = useI18n();

  const primaryColor = THEME.primary;
  const secondaryColor = THEME.secondary;
  
  return (
    <div
      className={cn(
        "relative h-screen border-r bg-blue-50 transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
      style={{ borderColor: secondaryColor }}
    >
      <div className={cn(
        "flex items-center p-4 transition-all",
        collapsed ? "justify-center" : "justify-start"
      )}>
        <div
          className={cn(
            "font-semibold text-xl transition-opacity duration-200", 
            collapsed ? "opacity-0 w-0" : "opacity-100 w-auto mr-2"
          )}
          style={{ color: secondaryColor }}
        >
          BlueBolt AI
        </div>
        <div
          className="flex-shrink-0 rounded-lg p-1"
          style={{ backgroundColor: secondaryColor }}
        >
          <Cpu className="h-6 w-6 text-white" />
        </div>
      </div>
      
      <Separator 
        className="my-2" 
        style={{ backgroundColor: "#E2E8F0" }}
      />
      
      <ScrollArea className="h-[calc(100vh-10rem)]">
        <div className="px-2 py-2">
          {/* Hiển thị Dashboard */}
          <Link href="/">
            <Button
              variant={location === "/" ? "default" : "ghost"}
              className={cn(
                "w-full justify-start mb-1 transition-all",
                collapsed ? "justify-center px-2" : "justify-start px-4"
              )}
              style={
                location === "/" 
                  ? { backgroundColor: secondaryColor } 
                  : {}
              }
            >
              <span className="flex-shrink-0" style={{ color: location === "/" ? "white" : secondaryColor }}>
                <Home className="h-5 w-5" />
              </span>
              <span
                className={cn(
                  "ml-2 transition-opacity duration-200",
                  collapsed ? "opacity-0 w-0 overflow-hidden" : "opacity-100"
                )}
              >
                {t('nav.dashboard')}
              </span>
            </Button>
          </Link>
          
          {/* Phòng ban / Không gian làm việc */}
          {!collapsed && (
            <div className="flex items-center justify-between px-4 my-3">
              <div className="font-medium text-sm text-gray-500 flex items-center">
                <Building className="h-4 w-4 mr-2" style={{ color: secondaryColor }} />
                {t('nav.workspace')}
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-5 w-5 p-0"
                onClick={() => setDepartmentsOpen(!departmentsOpen)}
              >
                {departmentsOpen ? <ChevronUp className="h-4 w-4" style={{ color: secondaryColor }} /> : <ChevronDown className="h-4 w-4" style={{ color: secondaryColor }} />}
              </Button>
            </div>
          )}
          
          {departmentsOpen && (
            <div className="space-y-1 mb-3">
              {DEPARTMENTS.map((dept) => {
                const DeptIcon = departmentIconMap[dept.id] || Building;
                return (
                  <Link 
                    key={dept.id} 
                    href={`/department/${dept.id}`}
                  >
                    <Button
                      variant={location === `/department/${dept.id}` ? "default" : "ghost"}
                      className={cn(
                        "w-full justify-start mb-1 transition-all",
                        collapsed ? "justify-center px-2" : "justify-start px-4"
                      )}
                      style={
                        location === `/department/${dept.id}` 
                          ? { backgroundColor: secondaryColor } 
                          : {}
                      }
                    >
                      <span className="flex-shrink-0" style={{ color: THEME.primary }}>
                        <DeptIcon className="h-5 w-5" />
                      </span>
                      <span
                        className={cn(
                          "ml-2 transition-opacity duration-200",
                          collapsed ? "opacity-0 w-0 overflow-hidden" : "opacity-100"
                        )}
                      >
                        {t(dept.name_key)}
                      </span>
                    </Button>
                  </Link>
                );
              })}
            </div>
          )}
          
          <Separator className="my-3" style={{ backgroundColor: "#E2E8F0" }} />
          
          {/* Hiển thị các mục menu còn lại (ngoại trừ Dashboard) */}
          {SIDEBAR_ITEMS.filter(item => item.path !== "/dashboard").map((item) => (
            <Link key={item.path} href={item.path}>
              <Button
                variant={location === item.path ? "default" : "ghost"}
                className={cn(
                  "w-full justify-start mb-1 transition-all",
                  collapsed ? "justify-center px-2" : "justify-start px-4"
                )}
                style={
                  location === item.path 
                    ? { backgroundColor: secondaryColor } 
                    : {}
                }
              >
                <span className="flex-shrink-0" style={{ color: location === item.path ? "white" : secondaryColor }}>
                  <item.icon className="h-5 w-5" />
                </span>
                <span
                  className={cn(
                    "ml-2 transition-opacity duration-200",
                    collapsed ? "opacity-0 w-0 overflow-hidden" : "opacity-100"
                  )}
                >
                  {t(item.name_key)}
                </span>
              </Button>
            </Link>
          ))}
        </div>
      </ScrollArea>
      
      <div className="absolute bottom-4 w-full px-4">
        <Separator 
          className="mb-4" 
          style={{ backgroundColor: "#E2E8F0" }}
        />
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => setCollapsed(!collapsed)}
          style={{ 
            borderColor: secondaryColor,
            color: secondaryColor
          }}
        >
          {collapsed ? <ChevronRight className="h-5 w-5" style={{ color: secondaryColor }} /> : (
            <>
              <ChevronLeft className="h-5 w-5 mr-2" style={{ color: secondaryColor }} />
              <span>{t('nav.collapse')}</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}