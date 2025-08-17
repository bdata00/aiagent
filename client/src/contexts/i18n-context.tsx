import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Language, 
  I18nContextType, 
  translateText, 
  getStoredLanguage, 
  storeLanguage 
} from '@/lib/i18n';

// Tạo context cho i18n
export const I18nContext = createContext<I18nContextType>({
  language: 'vi',
  setLanguage: () => {},
  t: (key: string) => key,
});

// Props cho I18nProvider
interface I18nProviderProps {
  children: React.ReactNode;
}

// Component provider cho đa ngôn ngữ
export const I18nProvider: React.FC<I18nProviderProps> = ({ children }) => {
  // Khởi tạo state với ngôn ngữ mặc định hoặc từ localStorage
  const [language, setLanguageState] = useState<Language>('vi');
  
  // Đọc ngôn ngữ từ localStorage khi khởi tạo
  useEffect(() => {
    const storedLang = getStoredLanguage();
    setLanguageState(storedLang);
  }, []);
  
  // Hàm để thay đổi ngôn ngữ và lưu vào localStorage
  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    storeLanguage(lang);
  };
  
  // Hàm dịch
  const t = (key: string, params?: Record<string, string>) => {
    return translateText(language, key, params);
  };
  
  // Context value
  const contextValue: I18nContextType = {
    language,
    setLanguage,
    t,
  };
  
  return (
    <I18nContext.Provider value={contextValue}>
      {children}
    </I18nContext.Provider>
  );
};

// Custom hook để sử dụng context i18n
export const useI18n = () => useContext(I18nContext);