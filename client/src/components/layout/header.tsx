import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Bell, 
  Settings, 
  LogOut, 
  User,
  Globe
} from "lucide-react";
import { THEME } from "@/lib/constants";
import { useI18n } from "@/contexts/i18n-context";
import { Language } from "@/lib/i18n";
// Sử dụng alias @assets được định nghĩa trong vite.config.ts
import blueboltLogo from "@assets/Bluebolt_Only Icon Ava-100.jpg";

export default function Header() {
  const [, setLocation] = useLocation();
  const [unreadNotifications, setUnreadNotifications] = useState(3);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const { language, setLanguage, t } = useI18n();

  const primaryColor = THEME.primary;
  const secondaryColor = THEME.secondary;

  // In a real app, this would be fetched from authentication state
  const user = {
    name: "BlueBolt User",
    email: "user@bluebolt.software",
    avatar: null
  };

  const navigateTo = (path: string) => {
    setLocation(path);
  };

  return (
    <header className="w-full border-b bg-background px-4 flex items-center justify-between h-16">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 relative flex-shrink-0">
          <img 
            src={blueboltLogo} 
            alt="BlueBolt Logo" 
            className="h-full w-full object-contain rounded" 
          />
        </div>
        <h1 className="text-xl font-semibold sm:block whitespace-nowrap" style={{ color: primaryColor }}>
          <span className="font-bold">BlueBolt</span> AI Assistant
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative">
          <Button 
            variant="ghost" 
            size="icon" 
            className="relative"
            onClick={() => setUnreadNotifications(0)}
          >
            <Bell className="h-5 w-5" />
            {unreadNotifications > 0 && (
              <span 
                className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-medium text-white" 
                style={{ backgroundColor: secondaryColor }}
              >
                {unreadNotifications}
              </span>
            )}
          </Button>
        </div>
        
        {/* Language Switcher */}
        <DropdownMenu open={languageMenuOpen} onOpenChange={setLanguageMenuOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Globe className="h-5 w-5" />
              <span className="absolute bottom-0.5 right-0.5 h-3 w-3 flex items-center justify-center rounded-full text-[10px] font-semibold bg-blue-100 text-blue-600">
                {language.toUpperCase()}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem 
              onClick={() => setLanguage('vi')}
              className={language === 'vi' ? "bg-blue-50" : ""}
            >
              <span className={language === 'vi' ? "font-semibold" : ""}>
                {t('lang.vi')}
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => setLanguage('en')}
              className={language === 'en' ? "bg-blue-50" : ""}
            >
              <span className={language === 'en' ? "font-semibold" : ""}>
                {t('lang.en')}
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatar || ""} alt={user.name} />
                <AvatarFallback style={{ backgroundColor: primaryColor }}>
                  {user.name.split(" ").map(n => n[0]).join("")}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => navigateTo("/profile")}>
              <User className="mr-2 h-4 w-4" />
              <span>{t('nav.profile')}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigateTo("/settings")}>
              <Settings className="mr-2 h-4 w-4" />
              <span>{t('nav.settings')}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigateTo("/")}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>{t('nav.logout')}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}