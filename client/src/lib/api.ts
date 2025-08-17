import { Agent, KnowledgeSource, VoiceSettings, ChatSession, ChatMessage } from "@shared/schema";
import { apiRequest } from "./queryClient";

// Agent API functions
export const getAgents = async (): Promise<Agent[]> => {
  const res = await apiRequest("GET", "/api/agents");
  return res.json();
};

export const getAgentById = async (id: number): Promise<Agent> => {
  const res = await apiRequest("GET", `/api/agents/${id}`);
  return res.json();
};

export const createAgent = async (agent: Omit<Agent, "id" | "createdAt">): Promise<Agent> => {
  const res = await apiRequest("POST", "/api/agents", agent);
  return res.json();
};

export const updateAgent = async (id: number, agent: Partial<Agent>): Promise<Agent> => {
  const res = await apiRequest("PATCH", `/api/agents/${id}`, agent);
  return res.json();
};

export const deleteAgent = async (id: number): Promise<void> => {
  await apiRequest("DELETE", `/api/agents/${id}`);
};

// Knowledge source API functions
export const getKnowledgeSources = async (): Promise<KnowledgeSource[]> => {
  const res = await apiRequest("GET", "/api/knowledge");
  return res.json();
};

export const getKnowledgeSourceById = async (id: number): Promise<KnowledgeSource> => {
  const res = await apiRequest("GET", `/api/knowledge/${id}`);
  return res.json();
};

export const createKnowledgeSource = async (source: Omit<KnowledgeSource, "id" | "createdAt" | "processed">): Promise<KnowledgeSource> => {
  // Split large content into smaller chunks if needed
  const maxChunkSize = 10 * 1024 * 1024; // 10MB chunks
  
  if (source.content && source.content.length > maxChunkSize) {
    // For very large content, truncate to first 10MB to avoid timeout
    const truncatedContent = source.content.substring(0, maxChunkSize);
    source = { ...source, content: truncatedContent };
  }

  const res = await apiRequest("POST", "/api/knowledge", source);
  return res.json();
};

export const deleteKnowledgeSource = async (id: number): Promise<void> => {
  await apiRequest("DELETE", `/api/knowledge/${id}`);
};

// Voice settings API functions
export const getVoiceSettings = async (): Promise<VoiceSettings[]> => {
  const res = await apiRequest("GET", "/api/voice-settings");
  return res.json();
};

export const createVoiceSettings = async (settings: Omit<VoiceSettings, "id">): Promise<VoiceSettings> => {
  const res = await apiRequest("POST", "/api/voice-settings", settings);
  return res.json();
};

export const updateVoiceSettings = async (id: number, settings: Partial<VoiceSettings>): Promise<VoiceSettings> => {
  const res = await apiRequest("PATCH", `/api/voice-settings/${id}`, settings);
  return res.json();
};

export const deleteVoiceSettings = async (id: number): Promise<void> => {
  await apiRequest("DELETE", `/api/voice-settings/${id}`);
};

// Chat session API functions
export const getChatSessions = async (agentId?: number): Promise<ChatSession[]> => {
  const url = agentId ? `/api/chat-sessions?agentId=${agentId}` : "/api/chat-sessions";
  const res = await apiRequest("GET", url);
  return res.json();
};

export const getChatSessionById = async (id: number): Promise<ChatSession & { messages: ChatMessage[] }> => {
  const res = await apiRequest("GET", `/api/chat-sessions/${id}`);
  return res.json();
};

export const createChatSession = async (session: Omit<ChatSession, "id" | "createdAt">): Promise<ChatSession> => {
  const res = await apiRequest("POST", "/api/chat-sessions", session);
  return res.json();
};

export const deleteChatSession = async (id: number): Promise<void> => {
  await apiRequest("DELETE", `/api/chat-sessions/${id}`);
};

// Chat message API functions
export const getChatMessages = async (sessionId: number): Promise<ChatMessage[]> => {
  const res = await apiRequest("GET", `/api/chat-sessions/${sessionId}/messages`);
  return res.json();
};

export const sendChatMessage = async (message: Omit<ChatMessage, "id" | "timestamp">): Promise<ChatMessage> => {
  const res = await apiRequest("POST", `/api/chat-sessions/${message.sessionId}/messages`, message);
  return res.json();
};

// AI completion API function
export const getAICompletion = async (
  agentId: number,
  message: string,
  sessionId: number,
  systemPrompt?: string
): Promise<string> => {
  const res = await apiRequest("POST", `/api/agents/${agentId}/completion`, {
    message,
    sessionId,
    systemPrompt
  });
  const data = await res.json();
  return data.response;
};

// Email drafts API functions
export const getEmailDrafts = async () => {
  const res = await apiRequest("GET", "/api/email-drafts");
  return res.json();
};

export const getEmailDraftById = async (id: number) => {
  const res = await apiRequest("GET", `/api/email-drafts/${id}`);
  return res.json();
};

export const createEmailDraft = async (draft: any) => {
  const res = await apiRequest("POST", "/api/email-drafts", draft);
  return res.json();
};

export const updateEmailDraft = async (id: number, draft: any) => {
  const res = await apiRequest("PUT", `/api/email-drafts/${id}`, draft);
  return res.json();
};

export const deleteEmailDraft = async (id: number) => {
  await apiRequest("DELETE", `/api/email-drafts/${id}`);
};

// Email schedules API functions
export const getEmailSchedules = async () => {
  const res = await apiRequest("GET", "/api/email-schedules");
  return res.json();
};

export const getEmailScheduleById = async (id: number) => {
  const res = await apiRequest("GET", `/api/email-schedules/${id}`);
  return res.json();
};

export const createEmailSchedule = async (schedule: any) => {
  const res = await apiRequest("POST", "/api/email-schedules", schedule);
  return res.json();
};

export const updateEmailSchedule = async (id: number, schedule: any) => {
  const res = await apiRequest("PUT", `/api/email-schedules/${id}`, schedule);
  return res.json();
};

export const deleteEmailSchedule = async (id: number) => {
  await apiRequest("DELETE", `/api/email-schedules/${id}`);
};