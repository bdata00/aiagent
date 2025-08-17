import { 
  users, 
  agents, 
  knowledgeSources, 
  chatSessions, 
  chatMessages, 
  voiceSettings,
  emailDrafts,
  emailSchedules,
  type User, 
  type InsertUser,
  type Agent,
  type InsertAgent,
  type KnowledgeSource,
  type InsertKnowledgeSource,
  type ChatSession,
  type InsertChatSession,
  type ChatMessage,
  type InsertChatMessage,
  type VoiceSettings,
  type InsertVoiceSettings,
  type EmailDraft,
  type InsertEmailDraft,
  type EmailSchedule,
  type InsertEmailSchedule
} from "@shared/schema";

// Interface for storage operations
export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Agent operations
  getAgents(): Promise<Agent[]>;
  getAgentById(id: number): Promise<Agent | undefined>;
  createAgent(agent: InsertAgent): Promise<Agent>;
  updateAgent(id: number, agent: Partial<Agent>): Promise<Agent | undefined>;
  deleteAgent(id: number): Promise<void>;
  
  // Knowledge source operations
  getKnowledgeSources(): Promise<KnowledgeSource[]>;
  getKnowledgeSourceById(id: number): Promise<KnowledgeSource | undefined>;
  createKnowledgeSource(source: InsertKnowledgeSource): Promise<KnowledgeSource>;
  updateKnowledgeSource(id: number, source: Partial<KnowledgeSource>): Promise<KnowledgeSource | undefined>;
  deleteKnowledgeSource(id: number): Promise<void>;
  
  // Chat session operations
  getChatSessions(): Promise<ChatSession[]>;
  getChatSessionsByAgentId(agentId: number): Promise<ChatSession[]>;
  getChatSessionById(id: number): Promise<ChatSession | undefined>;
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  deleteChatSession(id: number): Promise<void>;
  
  // Chat message operations
  getChatMessages(): Promise<ChatMessage[]>;
  getChatMessagesBySessionId(sessionId: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  deleteAllChatMessagesInSession(sessionId: number): Promise<void>;
  
  // Voice settings operations
  getVoiceSettings(): Promise<VoiceSettings[]>;
  getVoiceSettingById(id: number): Promise<VoiceSettings | undefined>;
  createVoiceSetting(setting: InsertVoiceSettings): Promise<VoiceSettings>;
  updateVoiceSetting(id: number, setting: Partial<VoiceSettings>): Promise<VoiceSettings | undefined>;
  deleteVoiceSetting(id: number): Promise<void>;
  
  // Email drafts operations
  getEmailDrafts(): Promise<EmailDraft[]>;
  getEmailDraftById(id: number): Promise<EmailDraft | undefined>;
  createEmailDraft(draft: InsertEmailDraft): Promise<EmailDraft>;
  updateEmailDraft(id: number, draft: Partial<EmailDraft>): Promise<EmailDraft | undefined>;
  deleteEmailDraft(id: number): Promise<void>;
  
  // Email schedules operations
  getEmailSchedules(): Promise<EmailSchedule[]>;
  getEmailScheduleById(id: number): Promise<EmailSchedule | undefined>;
  createEmailSchedule(schedule: InsertEmailSchedule): Promise<EmailSchedule>;
  updateEmailSchedule(id: number, schedule: Partial<EmailSchedule>): Promise<EmailSchedule | undefined>;
  deleteEmailSchedule(id: number): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private agents: Map<number, Agent>;
  private knowledgeSources: Map<number, KnowledgeSource>;
  private chatSessions: Map<number, ChatSession>;
  private chatMessages: Map<number, ChatMessage>;
  private voiceSettings: Map<number, VoiceSettings>;
  private emailDrafts: Map<number, EmailDraft>;
  private emailSchedules: Map<number, EmailSchedule>;
  
  private userIdCounter: number;
  private agentIdCounter: number;
  private knowledgeSourceIdCounter: number;
  private chatSessionIdCounter: number;
  private chatMessageIdCounter: number;
  private voiceSettingIdCounter: number;
  private emailDraftIdCounter: number;
  private emailScheduleIdCounter: number;

  constructor() {
    this.users = new Map();
    this.agents = new Map();
    this.knowledgeSources = new Map();
    this.chatSessions = new Map();
    this.chatMessages = new Map();
    this.voiceSettings = new Map();
    this.emailDrafts = new Map();
    this.emailSchedules = new Map();
    
    this.userIdCounter = 1;
    this.agentIdCounter = 1;
    this.knowledgeSourceIdCounter = 1;
    this.chatSessionIdCounter = 1;
    this.chatMessageIdCounter = 1;
    this.voiceSettingIdCounter = 1;
    this.emailDraftIdCounter = 1;
    this.emailScheduleIdCounter = 1;
    
    this.initializeData();
  }
  
  // Initialize with some default data
  private initializeData() {
    // Initialize any required default data
    this.initializeVoiceSettings();
    this.initializeAgents();
  }
  
  private initializeAgents() {
    // Pre-built agents configuration from client/src/lib/openai.ts
    const prebuiltAgents: InsertAgent[] = [
      {
        name: "Sales Assistant",
        description: "Helps with sales pitches, customer objections, and follow-up strategies",
        department: "sales",
        systemPrompt: "You are a Sales Assistant AI. Help create persuasive sales materials, handle objections, and improve conversion rates.",
        icon: "trending-up",
        color: "bg-green-500",
        isPrebuilt: true,
        settings: {}
      },
      {
        name: "Marketing Strategist",
        description: "Creates marketing plans, content ideas, and campaign strategies",
        department: "marketing",
        systemPrompt: "You are a Marketing Strategist AI. Help create effective marketing strategies, campaign ideas, and content plans.",
        icon: "megaphone",
        color: "bg-purple-500",
        isPrebuilt: true,
        settings: {}
      },
      {
        name: "Business Analyst",
        description: "Creates detailed specifications, analyzes requirements, and documents processes",
        department: "business_analysis",
        systemPrompt: "You are a Business Analyst AI. Help gather and analyze requirements, create specifications, and document business processes.",
        icon: "clipboard-list",
        color: "bg-blue-500",
        isPrebuilt: true,
        settings: {}
      },
      {
        name: "QA Tester",
        description: "Creates test plans, test cases, and identifies potential issues",
        department: "testing",
        systemPrompt: "You are a QA Tester AI. Help create test plans, write effective test cases, and identify potential software issues.",
        icon: "check-square",
        color: "bg-red-500",
        isPrebuilt: true,
        settings: {}
      },
      {
        name: "Compensation Analysis",
        description: "Phân tích và tối ưu hóa cấu trúc lương bổng trong doanh nghiệp",
        department: "hr",
        systemPrompt: "Bạn là chuyên gia phân tích lương bổng và đãi ngộ. Giúp phân tích cấu trúc lương, so sánh với thị trường, và tư vấn chiến lược lương thưởng.",
        icon: "dollar-sign",
        color: "bg-emerald-500",
        isPrebuilt: true,
        settings: {}
      },
    ];
    
    // Add default agents if none exist
    if (this.agents.size === 0) {
      prebuiltAgents.forEach(agent => {
        this.createAgent(agent);
      });
    }
  }
  
  private initializeVoiceSettings() {
    const defaultSettings: InsertVoiceSettings[] = [
      {
        name: "Professional",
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
      }
    ];
    
    // Add default voice settings if none exist
    if (this.voiceSettings.size === 0) {
      defaultSettings.forEach(setting => {
        this.createVoiceSetting(setting);
      });
    }
  }

  // USER OPERATIONS
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const createdAt = new Date();
    const user: User = { ...insertUser, id, createdAt };
    this.users.set(id, user);
    return user;
  }
  
  // AGENT OPERATIONS
  async getAgents(): Promise<Agent[]> {
    return Array.from(this.agents.values());
  }
  
  async getAgentById(id: number): Promise<Agent | undefined> {
    return this.agents.get(id);
  }
  
  async createAgent(insertAgent: InsertAgent): Promise<Agent> {
    const id = this.agentIdCounter++;
    const createdAt = new Date();
    
    // Ensure required properties exist with proper types
    const color = 'color' in insertAgent ? insertAgent.color : 'bg-blue-500';
    const isPrebuilt = insertAgent.isPrebuilt === true; // Ensure boolean
    
    const agent: Agent = { 
      ...insertAgent, 
      id, 
      createdAt,
      color,
      isPrebuilt
    };
    
    this.agents.set(id, agent);
    return agent;
  }
  
  async updateAgent(id: number, updateData: Partial<Agent>): Promise<Agent | undefined> {
    const agent = this.agents.get(id);
    if (!agent) return undefined;
    
    const updatedAgent = { ...agent, ...updateData };
    this.agents.set(id, updatedAgent);
    return updatedAgent;
  }
  
  async deleteAgent(id: number): Promise<void> {
    this.agents.delete(id);
    
    // Also delete associated chat sessions
    const sessionsToDelete = Array.from(this.chatSessions.values())
      .filter(session => session.agentId === id)
      .map(session => session.id);
      
    sessionsToDelete.forEach(sessionId => {
      this.deleteChatSession(sessionId);
    });
  }
  
  // KNOWLEDGE SOURCE OPERATIONS
  async getKnowledgeSources(): Promise<KnowledgeSource[]> {
    return Array.from(this.knowledgeSources.values());
  }
  
  async getKnowledgeSourceById(id: number): Promise<KnowledgeSource | undefined> {
    return this.knowledgeSources.get(id);
  }
  
  async createKnowledgeSource(insertSource: InsertKnowledgeSource): Promise<KnowledgeSource> {
    const id = this.knowledgeSourceIdCounter++;
    const createdAt = new Date();
    const source: KnowledgeSource = { 
      ...insertSource, 
      id, 
      createdAt,
      processed: false 
    };
    this.knowledgeSources.set(id, source);
    return source;
  }
  
  async updateKnowledgeSource(id: number, updateData: Partial<KnowledgeSource>): Promise<KnowledgeSource | undefined> {
    const source = this.knowledgeSources.get(id);
    if (!source) return undefined;
    
    const updatedSource = { ...source, ...updateData };
    this.knowledgeSources.set(id, updatedSource);
    return updatedSource;
  }
  
  async deleteKnowledgeSource(id: number): Promise<void> {
    this.knowledgeSources.delete(id);
  }
  
  // CHAT SESSION OPERATIONS
  async getChatSessions(): Promise<ChatSession[]> {
    return Array.from(this.chatSessions.values());
  }
  
  async getChatSessionsByAgentId(agentId: number): Promise<ChatSession[]> {
    return Array.from(this.chatSessions.values())
      .filter(session => session.agentId === agentId);
  }
  
  async getChatSessionById(id: number): Promise<ChatSession | undefined> {
    return this.chatSessions.get(id);
  }
  
  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const id = this.chatSessionIdCounter++;
    const createdAt = new Date();
    const session: ChatSession = { ...insertSession, id, createdAt };
    this.chatSessions.set(id, session);
    return session;
  }
  
  async deleteChatSession(id: number): Promise<void> {
    this.chatSessions.delete(id);
    
    // Also delete associated messages
    await this.deleteAllChatMessagesInSession(id);
  }
  
  // CHAT MESSAGE OPERATIONS
  async getChatMessages(): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values());
  }
  
  async getChatMessagesBySessionId(sessionId: number): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(message => message.sessionId === sessionId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }
  
  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = this.chatMessageIdCounter++;
    const timestamp = new Date();
    const message: ChatMessage = { ...insertMessage, id, timestamp };
    this.chatMessages.set(id, message);
    return message;
  }
  
  async deleteAllChatMessagesInSession(sessionId: number): Promise<void> {
    const messagesToDelete = Array.from(this.chatMessages.values())
      .filter(message => message.sessionId === sessionId)
      .map(message => message.id);
      
    messagesToDelete.forEach(messageId => {
      this.chatMessages.delete(messageId);
    });
  }
  
  // VOICE SETTINGS OPERATIONS
  async getVoiceSettings(): Promise<VoiceSettings[]> {
    return Array.from(this.voiceSettings.values());
  }
  
  async getVoiceSettingById(id: number): Promise<VoiceSettings | undefined> {
    return this.voiceSettings.get(id);
  }
  
  async createVoiceSetting(insertSetting: InsertVoiceSettings): Promise<VoiceSettings> {
    const id = this.voiceSettingIdCounter++;
    const setting: VoiceSettings = { ...insertSetting, id };
    
    // If this is the default, update other settings
    if (setting.isDefault) {
      for (const [existingId, existingSetting] of this.voiceSettings.entries()) {
        if (existingSetting.isDefault) {
          const updated = { ...existingSetting, isDefault: false };
          this.voiceSettings.set(existingId, updated);
        }
      }
    }
    
    this.voiceSettings.set(id, setting);
    return setting;
  }
  
  async updateVoiceSetting(id: number, updateData: Partial<VoiceSettings>): Promise<VoiceSettings | undefined> {
    const setting = this.voiceSettings.get(id);
    if (!setting) return undefined;
    
    const updatedSetting = { ...setting, ...updateData };
    
    // If this is being set as default, update other settings
    if (updateData.isDefault) {
      for (const [existingId, existingSetting] of this.voiceSettings.entries()) {
        if (existingId !== id && existingSetting.isDefault) {
          const updated = { ...existingSetting, isDefault: false };
          this.voiceSettings.set(existingId, updated);
        }
      }
    }
    
    this.voiceSettings.set(id, updatedSetting);
    return updatedSetting;
  }
  
  async deleteVoiceSetting(id: number): Promise<void> {
    // Check if it's the default - don't allow deletion of the last default
    const setting = this.voiceSettings.get(id);
    if (setting?.isDefault) {
      const otherSettings = Array.from(this.voiceSettings.values())
        .filter(s => s.id !== id);
      
      if (otherSettings.length > 0) {
        // Set another one as default
        const newDefault = otherSettings[0];
        await this.updateVoiceSetting(newDefault.id, { isDefault: true });
      } else {
        // Don't delete the last voice setting
        return;
      }
    }
    
    this.voiceSettings.delete(id);
  }

  // Email drafts operations
  async getEmailDrafts(): Promise<EmailDraft[]> {
    return Array.from(this.emailDrafts.values());
  }

  async getEmailDraftById(id: number): Promise<EmailDraft | undefined> {
    return this.emailDrafts.get(id);
  }

  async createEmailDraft(insertDraft: InsertEmailDraft): Promise<EmailDraft> {
    const id = this.emailDraftIdCounter++;
    const createdAt = new Date();
    const updatedAt = new Date();
    const draft: EmailDraft = { 
      ...insertDraft, 
      id, 
      createdAt,
      updatedAt
    };
    this.emailDrafts.set(id, draft);
    return draft;
  }

  async updateEmailDraft(id: number, updateData: Partial<EmailDraft>): Promise<EmailDraft | undefined> {
    const draft = this.emailDrafts.get(id);
    if (!draft) return undefined;
    
    const updatedDraft = { ...draft, ...updateData, updatedAt: new Date() };
    this.emailDrafts.set(id, updatedDraft);
    return updatedDraft;
  }

  async deleteEmailDraft(id: number): Promise<void> {
    // Also delete any schedules for this draft
    for (const [scheduleId, schedule] of this.emailSchedules.entries()) {
      if (schedule.draftId === id) {
        this.emailSchedules.delete(scheduleId);
      }
    }
    this.emailDrafts.delete(id);
  }

  // Email schedules operations
  async getEmailSchedules(): Promise<EmailSchedule[]> {
    return Array.from(this.emailSchedules.values());
  }

  async getEmailScheduleById(id: number): Promise<EmailSchedule | undefined> {
    return this.emailSchedules.get(id);
  }

  async createEmailSchedule(insertSchedule: InsertEmailSchedule): Promise<EmailSchedule> {
    const id = this.emailScheduleIdCounter++;
    const createdAt = new Date();
    const schedule: EmailSchedule = { 
      ...insertSchedule, 
      id, 
      createdAt,
      sentAt: null,
      status: insertSchedule.status || "pending"
    };
    this.emailSchedules.set(id, schedule);
    return schedule;
  }

  async updateEmailSchedule(id: number, updateData: Partial<EmailSchedule>): Promise<EmailSchedule | undefined> {
    const schedule = this.emailSchedules.get(id);
    if (!schedule) return undefined;
    
    const updatedSchedule = { ...schedule, ...updateData };
    this.emailSchedules.set(id, updatedSchedule);
    return updatedSchedule;
  }

  async deleteEmailSchedule(id: number): Promise<void> {
    this.emailSchedules.delete(id);
  }
}

export const storage = new MemStorage();
