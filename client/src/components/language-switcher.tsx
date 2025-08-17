import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Globe } from 'lucide-react';
import { useI18n } from '@/contexts/i18n-context';
import { Language } from '@/lib/i18n';

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useI18n();
  const [open, setOpen] = useState(false);

  // Danh sách ngôn ngữ được hỗ trợ
  const languages: { value: Language; label: string }[] = [
    { value: 'vi', label: t('lang.vi') },
    { value: 'en', label: t('lang.en') },
  ];

  // Xử lý khi thay đổi ngôn ngữ
  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    setOpen(false);
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Globe className="h-5 w-5" />
          <span className="absolute bottom-0.5 right-0.5 h-3 w-3 flex items-center justify-center rounded-full text-[10px] font-semibold bg-blue-100 text-blue-600">
            {language.toUpperCase()}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.value}
            onClick={() => handleLanguageChange(lang.value)}
            className={language === lang.value ? 'bg-blue-50' : ''}
          >
            <span className={language === lang.value ? 'font-semibold' : ''}>
              {lang.label}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}