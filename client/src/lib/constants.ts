import { Department } from "@shared/schema";
import { Home, Layers, MessageSquare, Settings, Database, BookOpen } from "lucide-react";

export interface DepartmentConfig {
  id: Department;
  name: string;
  name_key: string;
  description: string;
  icon: string;
  color: string;
}

export const DEPARTMENTS: DepartmentConfig[] = [
  {
    id: "sales",
    name: "Sales",
    name_key: "department.sales",
    description: "Enhance sales productivity and effectiveness",
    icon: "trending-up",
    color: "bg-green-500"
  },
  {
    id: "marketing",
    name: "Marketing",
    name_key: "department.marketing",
    description: "Improve campaign effectiveness and personalization",
    icon: "megaphone",
    color: "bg-purple-500"
  },
  {
    id: "business_analysis",
    name: "Business Analysis",
    name_key: "department.business",
    description: "Analyze requirements and create documentation",
    icon: "clipboard-list",
    color: "bg-blue-500"
  },
  {
    id: "testing",
    name: "Testing",
    name_key: "department.testing",
    description: "Increase testing speed and effectiveness",
    icon: "check-square",
    color: "bg-red-500"
  },
  {
    id: "ui_ux_design",
    name: "UI/UX Design",
    name_key: "department.ui_ux",
    description: "Enhance user experience and shorten design cycles",
    icon: "layout",
    color: "bg-indigo-500"
  },
  {
    id: "hr",
    name: "HR",
    name_key: "department.hr",
    description: "Optimize recruitment, training, and retention",
    icon: "users",
    color: "bg-yellow-500"
  },
  {
    id: "accounting",
    name: "Accounting",
    name_key: "department.accounting",
    description: "Automate accounting tasks and financial forecasting",
    icon: "dollar-sign",
    color: "bg-teal-500"
  },
  {
    id: "administration",
    name: "Office",
    name_key: "department.office",
    description: "Support smooth internal operations",
    icon: "briefcase",
    color: "bg-orange-500"
  }
];

export const KNOWLEDGE_SOURCE_TYPES = [
  { id: "file", name: "File", icon: "file-text" },
  { id: "url", name: "URL", icon: "globe" },
  { id: "text", name: "Text", icon: "type" }
];

export const THEME = {
  primary: "#FF6600", // Orange
  secondary: "#0066FF", // Blue
  background: "#FFFFFF",
  card: "#F8F9FA",
  text: "#333333",
  border: "#E2E8F0"
};

export const SIDEBAR_ITEMS = [
  {
    name_key: "nav.dashboard",
    icon: Home,
    path: "/dashboard"
  },
  {
    name_key: "nav.agents",
    icon: Layers,
    path: "/agents"
  },
  {
    name_key: "nav.knowledge",
    icon: Database,
    path: "/knowledge"
  },
  {
    name_key: "nav.docs",
    icon: BookOpen,
    path: "/docs"
  },
  {
    name_key: "nav.settings",
    icon: Settings,
    path: "/settings"
  }
];

export const DEFAULT_VOICE_SETTINGS = [
  {
    name: "Default (English - Female)",
    voice: "en-US-Standard-A",
    rate: 1,
    pitch: 1,
    volume: 1,
    isDefault: true
  },
  {
    name: "Default (English - Male)",
    voice: "en-US-Standard-B",
    rate: 1,
    pitch: 1,
    volume: 1,
    isDefault: false
  },
  {
    name: "Default (Vietnamese - Female)",
    voice: "vi-VN-Standard-A",
    rate: 1,
    pitch: 1,
    volume: 1,
    isDefault: false
  },
  {
    name: "Default (Vietnamese - Male)",
    voice: "vi-VN-Standard-B",
    rate: 1,
    pitch: 1,
    volume: 1,
    isDefault: false
  }
];