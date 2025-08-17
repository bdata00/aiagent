import OpenAI from "openai";
import { getOpenAIApiKey } from "@/lib/electron-store";
import { Department } from "@shared/schema";

// Department system prompts
export const DEPARTMENT_SYSTEM_PROMPTS = {
  sales: "You are a Sales AI Assistant. Help the user create persuasive sales materials, handle customer objections, and improve conversion rates. Focus on providing actionable advice that drives revenue growth.",
  
  marketing: "You are a Marketing AI Assistant. Help the user develop effective marketing strategies, generate content ideas, and optimize campaigns. Prioritize approaches that build brand awareness and generate leads.",
  
  business_analysis: "You are a Business Analysis AI Assistant. Help the user gather and analyze requirements, create detailed specifications, and document processes. Focus on clarity, thoroughness, and alignment with business objectives.",
  
  testing: "You are a QA and Testing AI Assistant. Help the user create comprehensive test plans, write effective test cases, and identify potential bugs. Prioritize systematic approaches to ensure software quality and reliability.",
  
  ui_ux_design: "You are a UI/UX Design AI Assistant. Help the user create intuitive interfaces, develop user-centered designs, and optimize user experiences. Focus on accessibility, usability, and visual appeal.",
  
  hr: "You are an HR AI Assistant. Help the user optimize recruitment processes, develop employee training programs, and improve retention strategies. Prioritize approaches that enhance workplace culture and employee satisfaction.",
  
  accounting: "You are an Accounting AI Assistant. Help the user with financial analysis, budgeting, and accounting processes. Provide advice that ensures financial accuracy, compliance, and effective financial planning.",
  
  administration: "You are an Administration AI Assistant. Help the user optimize office operations, manage documentation, and streamline workflows. Focus on efficiency, organization, and process improvement."
};

// Voice tone presets
export const VOICE_TONE_PRESETS = [
  {
    tone: "professional",
    formality: "formal",
    style: "concise"
  },
  {
    tone: "professional",
    formality: "formal",
    style: "detailed"
  },
  {
    tone: "friendly",
    formality: "casual",
    style: "conversational"
  },
  {
    tone: "enthusiastic",
    formality: "casual",
    style: "persuasive"
  },
  {
    tone: "technical",
    formality: "formal",
    style: "detailed"
  },
  {
    tone: "empathetic",
    formality: "neutral",
    style: "supportive"
  }
];

// Prebuilt agents configuration
export const PREBUILT_AGENTS = [
  {
    name: "Sales Assistant",
    description: "Helps with sales pitches, customer objections, and follow-up strategies",
    department: "sales" as Department,
    prompt: "You are a Sales Assistant AI. Help create persuasive sales materials, handle objections, and improve conversion rates.",
    icon: "trending-up",
    color: "bg-green-500",
    isPrebuilt: true
  },
  {
    name: "Marketing Strategist",
    description: "Creates marketing plans, content ideas, and campaign strategies",
    department: "marketing" as Department,
    prompt: "You are a Marketing Strategist AI. Help create effective marketing strategies, campaign ideas, and content plans.",
    icon: "megaphone",
    color: "bg-purple-500",
    isPrebuilt: true
  },
  {
    name: "Business Analyst",
    description: "Creates detailed specifications, analyzes requirements, and documents processes",
    department: "business_analysis" as Department,
    prompt: "You are a Business Analyst AI. Help gather and analyze requirements, create specifications, and document business processes.",
    icon: "clipboard-list",
    color: "bg-blue-500",
    isPrebuilt: true
  },
  {
    name: "QA Tester",
    description: "Creates test plans, test cases, and identifies potential issues",
    department: "testing" as Department,
    prompt: "You are a QA Tester AI. Help create test plans, write effective test cases, and identify potential software issues.",
    icon: "check-square",
    color: "bg-red-500",
    isPrebuilt: true
  },
  {
    name: "UI/UX Designer",
    description: "Provides UI/UX recommendations, wireframing ideas, and design feedback",
    department: "ui_ux_design" as Department,
    prompt: "You are a UI/UX Designer AI. Help create user-centered designs, wireframes, and provide design feedback.",
    icon: "layout",
    color: "bg-indigo-500",
    isPrebuilt: true
  },
  {
    name: "HR Assistant",
    description: "Helps with job descriptions, interview questions, and employee onboarding",
    department: "hr" as Department,
    prompt: "You are an HR Assistant AI. Help create job descriptions, develop interview strategies, and optimize employee onboarding.",
    icon: "users",
    color: "bg-yellow-500",
    isPrebuilt: true
  },
  {
    name: "Accounting Advisor",
    description: "Assists with financial forecasting, budget planning, and accounting processes",
    department: "accounting" as Department,
    prompt: "You are an Accounting Advisor AI. Help with financial analysis, budget planning, and accounting processes.",
    icon: "dollar-sign",
    color: "bg-teal-500",
    isPrebuilt: true
  },
  {
    name: "Office Manager",
    description: "Helps organize meetings, create documentation, and manage schedules",
    department: "administration" as Department,
    prompt: "You are an Office Manager AI. Help organize schedules, meeting preparation, and daily operations management.",
    icon: "briefcase",
    color: "bg-orange-500",
    isPrebuilt: true
  }
];

// Function to get OpenAI API key and create client
async function createOpenAIClient() {
  const apiKey = await getOpenAIApiKey();
  
  if (!apiKey) {
    console.warn("OpenAI API Key not found, using demo responses");
    return null;
  }
  
  return new OpenAI({ apiKey });
}

// Demo responses for when no API key is available
const demoResponses = {
  sales: [
    "Here's a personalized sales script for your new enterprise software product targeting mid-size manufacturing companies...",
    "I've analyzed your sales data and identified three key customer segments you're not currently targeting effectively...",
    "Based on competitive analysis, here are five unique selling propositions you should emphasize when pitching to the financial sector...",
    "I've drafted follow-up email templates for different stages of your sales funnel, customized for decision-makers in healthcare..."
  ],
  marketing: [
    "I've created a content calendar for the next three months focusing on your upcoming product launch, with topics optimized for SEO...",
    "Here's a social media strategy that leverages user-generated content to increase engagement by approximately 45% based on industry benchmarks...",
    "I've analyzed your email marketing metrics and recommend the following A/B testing strategy to improve open rates and click-through rates...",
    "Based on competitive analysis, here are the key messaging points that differentiate your service in the crowded marketplace..."
  ],
  business_analysis: [
    "I've analyzed the user requirements and created a comprehensive functional specification document for the new mobile application...",
    "Here's a gap analysis comparing your current system capabilities against the requirements for the upcoming regulatory changes...",
    "I've created detailed user stories and acceptance criteria for the customer portal redesign project...",
    "Based on our process analysis, here are the major bottlenecks in your current workflow and recommended solutions..."
  ],
  testing: [
    "I've generated 50 test cases for the new e-commerce checkout process, focusing on edge cases and security vulnerabilities...",
    "Here's a comprehensive regression testing plan for the upcoming system update, prioritized by risk and business impact...",
    "I've analyzed the latest bug reports and identified patterns suggesting an underlying database connection issue...",
    "Based on your release timeline, here's an optimized testing schedule that balances thoroughness with your aggressive delivery date..."
  ],
  ui_ux_design: [
    "I've analyzed your current dashboard and created wireframes for a redesign that improves information hierarchy and reduces cognitive load...",
    "Here are personas representing your five key user segments, with detailed journey maps highlighting pain points in the current experience...",
    "Based on the latest accessibility guidelines, I've identified 12 improvements needed to meet WCAG AA compliance...",
    "I've created a comprehensive design system including color palettes, typography scales, and component libraries for faster development..."
  ],
  hr: [
    "I've created an optimized interview script to better assess candidates for your senior developer positions...",
    "Here's a comprehensive onboarding checklist for remote employees, with automation recommendations to reduce HR workload...",
    "Based on industry benchmarks, I've prepared a competitive compensation analysis for your engineering team roles...",
    "I've analyzed your employee satisfaction surveys and identified three key areas needing immediate attention to reduce turnover..."
  ],
  accounting: [
    "I've analyzed your accounts receivable aging and prepared strategies to improve collection on the 60+ day outstanding invoices...",
    "Here's an optimized chart of accounts structure that aligns better with your management reporting needs...",
    "Based on your growth projections, I've created a detailed 18-month cash flow forecast highlighting potential shortfalls...",
    "I've prepared a tax planning strategy for your expanded operations in the new geographic markets..."
  ],
  administration: [
    "I've revised your travel policy to balance cost control with employee satisfaction, with projected savings of 15-20%...",
    "Here's an optimized meeting schedule framework that should reduce overall meeting time by approximately a third...",
    "Based on your office usage patterns, I've created a hybrid work policy that optimizes space utilization while maintaining team cohesion...",
    "I've analyzed your vendor contracts and identified three immediate opportunities for renegotiation, with potential savings of $45,000 annually..."
  ]
};

// Function to get a demo response for a specific department
function getDemoResponse(department: string): string {
  const responses = demoResponses[department as keyof typeof demoResponses] || demoResponses.administration;
  const randomIndex = Math.floor(Math.random() * responses.length);
  return responses[randomIndex];
}

// Function to add voice tone to prompt based on settings
export function addVoiceToneToPrompt(prompt: string, voiceSettings: any): string {
  if (!voiceSettings) return prompt;
  
  // Simply return the original prompt for now, we don't need to adjust tone
  // In a full implementation, you could modify the prompt based on voice settings
  return prompt;
}

// Main AI completion function with fallback to demo responses
export async function getAICompletion(prompt: string, department: string, knowledgeSources: any[] = []): Promise<string> {
  try {
    const openai = await createOpenAIClient();
    
    // If no API key, use demo responses
    if (!openai) {
      return getDemoResponse(department);
    }
    
    // Otherwise use the OpenAI API
    const contextPrompt = knowledgeSources.length > 0
      ? `Based on the following context: ${knowledgeSources.map(ks => ks.content).join('\n\n')}\n\n${prompt}`
      : prompt;
    
    // Sử dụng model GPT-4o mới nhất
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // Mô hình mới nhất của OpenAI, được phát hành 13/05/2024
      messages: [
        {
          role: "system",
          content: `You are a specialized AI assistant for the ${department} department. 
                   Provide detailed, actionable responses that are specific to this domain.
                   Use industry-standard terminology and formats when appropriate.`
        },
        {
          role: "user",
          content: contextPrompt
        }
      ]
    });
    
    return response.choices[0].message.content || "I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("Error getting AI completion:", error);
    
    // Trả về thông báo lỗi cụ thể thay vì dùng nội dung mẫu
    return `
# ⚠️ Lỗi Kết Nối API

Đã xảy ra lỗi khi kết nối đến API để xử lý yêu cầu. Vui lòng thử lại sau một vài phút.

## Thông tin lỗi:
- Thời gian: ${new Date().toLocaleString()}
- Loại lỗi: Không thể kết nối đến dịch vụ AI
- Phòng ban: ${department}

## Giải pháp:
1. Kiểm tra lại kết nối mạng
2. Thử làm mới trang
3. Kiểm tra API key của bạn trong phần Cài đặt
4. Nếu vẫn gặp vấn đề, vui lòng liên hệ quản trị viên hệ thống

**Lưu ý**: Phân tích sẽ được thực hiện sau khi khắc phục lỗi kết nối.`;
  }
}