// Electron Store interface for handling local storage and electron-specific features
import { Agent, KnowledgeSource, ChatSession, ChatMessage, VoiceSettings } from "@shared/schema";

// Define the ElectronAPI interface that will be injected by the preload script in Electron
interface ElectronAPI {
  getStoreValue: <T>(key: string) => Promise<T | null>;
  setStoreValue: <T>(key: string, value: T) => Promise<void>;
  getOpenAIApiKey: () => Promise<string | null>;
  setOpenAIApiKey: (apiKey: string) => Promise<void>;
  openFileDialog: (options: {
    title: string;
    filters: { name: string; extensions: string[] }[];
    properties: string[];
  }) => Promise<string[] | null>;
  readFile: (filePath: string) => Promise<string>;
  getFileBaseName: (filePath: string) => Promise<string>;
  isElectron: () => boolean;
}

// Extend Window interface to include electronAPI
declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

// Check if running in Electron environment
export const isElectron = (): boolean => {
  return window.electronAPI?.isElectron() ?? false;
};

// LocalStorage fallback for web environment
class LocalStorageFallback {
  async get<T>(key: string): Promise<T | null> {
    const item = localStorage.getItem(key);
    if (!item) return null;
    try {
      return JSON.parse(item) as T;
    } catch (error) {
      console.error("Error parsing item from localStorage:", error);
      return null;
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Error saving item to localStorage:", error);
    }
  }
}

// Store class that works with both Electron and web environments
class Store {
  private fallback: LocalStorageFallback;

  constructor() {
    this.fallback = new LocalStorageFallback();
  }

  async get<T>(key: string): Promise<T | null> {
    if (isElectron() && window.electronAPI) {
      return window.electronAPI.getStoreValue<T>(key);
    }
    return this.fallback.get<T>(key);
  }

  async set<T>(key: string, value: T): Promise<void> {
    if (isElectron() && window.electronAPI) {
      await window.electronAPI.setStoreValue<T>(key, value);
    } else {
      await this.fallback.set<T>(key, value);
    }
  }
}

export const store = new Store();

// OpenAI API key functions
export async function getOpenAIApiKey(): Promise<string | null> {
  if (isElectron() && window.electronAPI) {
    return window.electronAPI.getOpenAIApiKey();
  }
  return store.get<string>("openai_api_key");
}

export async function setOpenAIApiKey(apiKey: string): Promise<void> {
  if (isElectron() && window.electronAPI) {
    await window.electronAPI.setOpenAIApiKey(apiKey);
  } else {
    await store.set<string>("openai_api_key", apiKey);
  }
}

// Helper function to get the next ID for a collection
async function getNextId<T extends { id: number }>(collectionKey: string): Promise<number> {
  const items = await store.get<T[]>(collectionKey) || [];
  const maxId = items.reduce((max, item) => Math.max(max, item.id), 0);
  return maxId + 1;
}

// Agent storage functions
export async function getAgents(): Promise<Agent[]> {
  return (await store.get<Agent[]>("agents")) || [];
}

export async function getAgentById(id: number): Promise<Agent | undefined> {
  const agents = await getAgents();
  return agents.find(agent => agent.id === id);
}

export async function createAgent(agent: Omit<Agent, "id" | "createdAt">): Promise<Agent> {
  const agents = await getAgents();
  const id = await getNextId<Agent>("agents");
  const createdAt = new Date().toISOString();
  
  const newAgent: Agent = {
    ...agent,
    id,
    createdAt
  };
  
  await store.set("agents", [...agents, newAgent]);
  return newAgent;
}

export async function updateAgent(id: number, update: Partial<Agent>): Promise<Agent | undefined> {
  const agents = await getAgents();
  const index = agents.findIndex(agent => agent.id === id);
  
  if (index === -1) return undefined;
  
  const updatedAgent = { ...agents[index], ...update };
  agents[index] = updatedAgent;
  
  await store.set("agents", agents);
  return updatedAgent;
}

export async function deleteAgent(id: number): Promise<void> {
  const agents = await getAgents();
  const filteredAgents = agents.filter(agent => agent.id !== id);
  await store.set("agents", filteredAgents);
}

// Knowledge source storage functions
export async function getKnowledgeSources(): Promise<KnowledgeSource[]> {
  return (await store.get<KnowledgeSource[]>("knowledge_sources")) || [];
}

export async function getKnowledgeSourceById(id: number): Promise<KnowledgeSource | undefined> {
  const sources = await getKnowledgeSources();
  return sources.find(source => source.id === id);
}

export async function createKnowledgeSource(source: Omit<KnowledgeSource, "id" | "createdAt" | "processed">): Promise<KnowledgeSource> {
  const sources = await getKnowledgeSources();
  const id = await getNextId<KnowledgeSource>("knowledge_sources");
  const createdAt = new Date().toISOString();
  
  const newSource: KnowledgeSource = {
    ...source,
    id,
    createdAt,
    processed: false
  };
  
  await store.set("knowledge_sources", [...sources, newSource]);
  return newSource;
}

export async function updateKnowledgeSource(id: number, update: Partial<KnowledgeSource>): Promise<KnowledgeSource | undefined> {
  const sources = await getKnowledgeSources();
  const index = sources.findIndex(source => source.id === id);
  
  if (index === -1) return undefined;
  
  const updatedSource = { ...sources[index], ...update };
  sources[index] = updatedSource;
  
  await store.set("knowledge_sources", sources);
  return updatedSource;
}

export async function deleteKnowledgeSource(id: number): Promise<void> {
  const sources = await getKnowledgeSources();
  const filteredSources = sources.filter(source => source.id !== id);
  await store.set("knowledge_sources", filteredSources);
}

// Chat session storage functions
export async function getChatSessions(): Promise<ChatSession[]> {
  return (await store.get<ChatSession[]>("chat_sessions")) || [];
}

export async function getChatSessionsByAgentId(agentId: number): Promise<ChatSession[]> {
  const sessions = await getChatSessions();
  return sessions.filter(session => session.agentId === agentId);
}

export async function getChatSessionById(id: number): Promise<ChatSession | undefined> {
  const sessions = await getChatSessions();
  return sessions.find(session => session.id === id);
}

export async function createChatSession(session: Omit<ChatSession, "id" | "createdAt">): Promise<ChatSession> {
  const sessions = await getChatSessions();
  const id = await getNextId<ChatSession>("chat_sessions");
  const createdAt = new Date().toISOString();
  
  const newSession: ChatSession = {
    ...session,
    id,
    createdAt
  };
  
  await store.set("chat_sessions", [...sessions, newSession]);
  return newSession;
}

export async function deleteChatSession(id: number): Promise<void> {
  const sessions = await getChatSessions();
  const filteredSessions = sessions.filter(session => session.id !== id);
  await store.set("chat_sessions", filteredSessions);
  
  // Also delete all messages for this session
  await deleteAllChatMessagesInSession(id);
}

// Chat message storage functions
export async function getChatMessages(): Promise<ChatMessage[]> {
  return (await store.get<ChatMessage[]>("chat_messages")) || [];
}

export async function getChatMessagesBySessionId(sessionId: number): Promise<ChatMessage[]> {
  const messages = await getChatMessages();
  return messages.filter(message => message.sessionId === sessionId);
}

export async function createChatMessage(message: Omit<ChatMessage, "id" | "timestamp">): Promise<ChatMessage> {
  const messages = await getChatMessages();
  const id = await getNextId<ChatMessage>("chat_messages");
  const timestamp = new Date().toISOString();
  
  const newMessage: ChatMessage = {
    ...message,
    id,
    timestamp
  };
  
  await store.set("chat_messages", [...messages, newMessage]);
  return newMessage;
}

export async function deleteAllChatMessagesInSession(sessionId: number): Promise<void> {
  const messages = await getChatMessages();
  const filteredMessages = messages.filter(message => message.sessionId !== sessionId);
  await store.set("chat_messages", filteredMessages);
}

// Voice settings storage functions
export async function getVoiceSettings(): Promise<VoiceSettings[]> {
  return (await store.get<VoiceSettings[]>("voice_settings")) || [];
}

export async function getVoiceSettingById(id: number): Promise<VoiceSettings | undefined> {
  const settings = await getVoiceSettings();
  return settings.find(setting => setting.id === id);
}

export async function getDefaultVoiceSetting(): Promise<VoiceSettings | undefined> {
  const settings = await getVoiceSettings();
  return settings.find(setting => setting.isDefault);
}

export async function createVoiceSetting(setting: Omit<VoiceSettings, "id">): Promise<VoiceSettings> {
  const settings = await getVoiceSettings();
  const id = await getNextId<VoiceSettings>("voice_settings");
  
  const newSetting: VoiceSettings = {
    ...setting,
    id
  };
  
  // If this is the first voice setting or it's marked as default,
  // ensure it's the only default
  if (setting.isDefault || settings.length === 0) {
    newSetting.isDefault = true;
    
    // Remove default flag from any other settings
    const updatedSettings = settings.map(s => ({ ...s, isDefault: false }));
    await store.set("voice_settings", [...updatedSettings, newSetting]);
  } else {
    await store.set("voice_settings", [...settings, newSetting]);
  }
  
  return newSetting;
}

export async function updateVoiceSetting(id: number, update: Partial<VoiceSettings>): Promise<VoiceSettings | undefined> {
  const settings = await getVoiceSettings();
  const index = settings.findIndex(setting => setting.id === id);
  
  if (index === -1) return undefined;
  
  const updatedSetting = { ...settings[index], ...update };
  
  // If this setting is being set as default, remove default flag from others
  if (updatedSetting.isDefault) {
    settings.forEach((setting, i) => {
      if (i !== index) {
        settings[i] = { ...setting, isDefault: false };
      }
    });
  }
  
  settings[index] = updatedSetting;
  await store.set("voice_settings", settings);
  return updatedSetting;
}

export async function deleteVoiceSetting(id: number): Promise<void> {
  const settings = await getVoiceSettings();
  const settingToDelete = settings.find(setting => setting.id === id);
  const filteredSettings = settings.filter(setting => setting.id !== id);
  
  // If we're deleting the default setting and there are other settings left,
  // make the first one the new default
  if (settingToDelete?.isDefault && filteredSettings.length > 0) {
    filteredSettings[0].isDefault = true;
  }
  
  await store.set("voice_settings", filteredSettings);
}