import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import OpenAI from "openai";
import { z } from "zod";

// Import schemas
import { 
  insertAgentSchema, 
  insertKnowledgeSourceSchema, 
  insertChatSessionSchema, 
  insertChatMessageSchema,
  insertVoiceSettingsSchema,
  insertEmailDraftSchema,
  insertEmailScheduleSchema
} from "../shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Configure multer for handling multipart/form-data uploads
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 200 * 1024 * 1024, // 200MB limit
      fieldSize: 200 * 1024 * 1024, // 200MB limit for text fields
      fieldNameSize: 1000, // 1KB limit for field names
      fields: 100, // Max number of non-file fields
      parts: 1000 // Max number of parts
    }
  });
  // Initialize OpenAI client
  // The newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
  const apiKey = process.env.OPENAI_API_KEY || "";
  
  // Check if we have a valid API key (checking length but not prefix since API keys can have different formats)
  const hasValidApiKey = apiKey && apiKey.length > 20;
  
  // Only initialize the client if we have a valid key
  const openai = hasValidApiKey ? new OpenAI({ apiKey }) : new OpenAI({ apiKey: "sk-dummy-key" });
  console.log(`OpenAI API Key status: ${hasValidApiKey ? 'Available' : 'Not available - using demo responses'}`);
  
  // Demo response generator based on the agent type and user message
  const generateDemoResponse = (agentType: string, userMessage: string): string => {
    // Time-based seed to provide some variety in responses
    const seed = new Date().getMinutes();
    
    // Generic responses for any agent type
    const genericResponses = [
      `I understand you're asking about "${userMessage.substring(0, 50)}...". As your AI assistant, I'd typically provide a detailed response based on your specific question. This is a demo response since no OpenAI API key is configured.`,
      `Thank you for your message about "${userMessage.substring(0, 40)}...". I'm your AI assistant operating in demo mode. In a fully configured environment, I would provide specific insights based on your query.`,
      `I see you're interested in discussing "${userMessage.substring(0, 45)}...". In demo mode, I can acknowledge your question but can't provide a detailed analysis that would be available with a valid OpenAI API key.`
    ];
    
    // Department-specific demo responses
    const departmentResponses: Record<string, string[]> = {
      sales: [
        "Based on sales trend analysis, I would recommend focusing on leads in the technology sector as they've shown a 15% higher conversion rate in the past quarter.",
        "Your sales pipeline currently has 38 leads in the qualification stage. I suggest prioritizing the 8 enterprise-level leads as they have the highest potential value.",
        "The latest competitive analysis shows that our response time to leads is 24% slower than industry average. I recommend implementing an automated first-response system."
      ],
      marketing: [
        "Your latest campaign achieved a 3.2% conversion rate, which is 0.8% above industry average. The email component performed particularly well with a 28% open rate.",
        "Based on customer engagement metrics, content focused on product tutorials generates 45% more interaction than general promotional material.",
        "Market trend analysis suggests an increasing interest in sustainability features. I recommend highlighting your eco-friendly initiatives in upcoming campaigns."
      ],
      business_analysis: [
        "I've analyzed the requirements and identified 3 potential user personas: admin users, regular users, and guest users. Each will need different permission levels.",
        "Based on the project scope, I estimate this feature will require approximately 120 development hours and should be prioritized as 'High' in the backlog.",
        "The requirement analysis reveals a potential gap in the data flow between the inventory and accounting modules. This should be addressed before development begins."
      ],
      testing: [
        "Test coverage for the payment module is currently at 76%. The uncovered areas primarily relate to edge cases in international transactions.",
        "Based on the requirements, I've generated 28 test cases covering core functionality, edge cases, and error scenarios for the user authentication feature.",
        "Regression analysis shows that 60% of bugs are in the checkout flow. I recommend a focused testing sprint on this area before the next release."
      ]
    };
    
    // Choose appropriate response set based on agent type
    let responseCandidates = genericResponses;
    Object.entries(departmentResponses).forEach(([dept, responses]) => {
      if (agentType.includes(dept)) {
        responseCandidates = responses;
      }
    });
    
    // Select a response based on the time seed for some variety
    const responseIndex = seed % responseCandidates.length;
    return responseCandidates[responseIndex];
  };
  
  // AGENTS ROUTES
  
  // Get all agents
  app.get("/api/agents", async (req, res) => {
    try {
      const agents = await storage.getAgents();
      res.json(agents);
    } catch (error) {
      res.status(500).json({ message: `Error fetching agents: ${error}` });
    }
  });
  
  // Get agent by ID
  app.get("/api/agents/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const agent = await storage.getAgentById(id);
      
      if (!agent) {
        return res.status(404).json({ message: "Agent not found" });
      }
      
      res.json(agent);
    } catch (error) {
      res.status(500).json({ message: `Error fetching agent: ${error}` });
    }
  });
  
  // Create a new agent
  app.post("/api/agents", async (req, res) => {
    try {
      const agentData = insertAgentSchema.parse(req.body);
      const agent = await storage.createAgent(agentData);
      res.status(201).json(agent);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid agent data", errors: error.errors });
      }
      res.status(500).json({ message: `Error creating agent: ${error}` });
    }
  });
  
  // Update an agent
  app.patch("/api/agents/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const agentData = req.body;
      const agent = await storage.updateAgent(id, agentData);
      
      if (!agent) {
        return res.status(404).json({ message: "Agent not found" });
      }
      
      res.json(agent);
    } catch (error) {
      res.status(500).json({ message: `Error updating agent: ${error}` });
    }
  });
  
  // Delete an agent
  app.delete("/api/agents/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteAgent(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: `Error deleting agent: ${error}` });
    }
  });
  
  // AI completion endpoint
  app.post("/api/agents/:id/completion", async (req, res) => {
    try {
      const agentId = parseInt(req.params.id);
      const { message, sessionId, systemPrompt } = req.body;
      
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }
      
      // Get the agent
      const agent = await storage.getAgentById(agentId);
      if (!agent) {
        return res.status(404).json({ message: "Agent not found" });
      }
      
      // Use provided system prompt or agent's default
      const finalSystemPrompt = systemPrompt || agent.systemPrompt;
      
      // Get chat history for context
      const chatMessages = await storage.getChatMessagesBySessionId(sessionId);
      
      // Format chat history for OpenAI
      const formattedMessages: Array<{role: "user" | "assistant" | "system", content: string}> = chatMessages.map(msg => {
        // Ensure message role is one of the allowed types
        const role = (msg.role === 'user' || msg.role === 'assistant') ? msg.role : 'user';
        return {
          role,
          content: msg.content
        };
      });
      
      // Add system message at the beginning
      formattedMessages.unshift({
        role: "system",
        content: finalSystemPrompt
      });
      
      // Add the current message
      formattedMessages.push({
        role: "user",
        content: message
      });
      
      let response: string;
      
      if (hasValidApiKey) {
        // Call OpenAI API if we have a valid key
        try {
          const completion = await openai.chat.completions.create({
            model: "gpt-4o", // Mô hình mới nhất của OpenAI, được phát hành 13/05/2024
            messages: formattedMessages,
            temperature: agent.settings && typeof agent.settings === 'object' 
              ? (agent.settings as any).temperature || 0.7 
              : 0.7,
          });
          
          // Get the response
          response = completion.choices[0].message.content || '';
        } catch (error) {
          console.error("OpenAI API Error:", error);
          // Fall back to demo response if API call fails
          response = generateDemoResponse(agent.department, message) + 
            "\n\n[Note: OpenAI API request failed. This is a demo response.]";
        }
      } else {
        // Use demo response if no API key
        response = generateDemoResponse(agent.department, message) + 
          "\n\n[Note: No OpenAI API key provided. This is a demo response.]";
      }
      
      res.json({ response });
    } catch (error) {
      console.error("OpenAI Error:", error);
      res.status(500).json({ message: `Error getting AI completion: ${error}` });
    }
  });
  
  // KNOWLEDGE SOURCES ROUTES
  
  // Get all knowledge sources
  app.get("/api/knowledge", async (req, res) => {
    try {
      const sources = await storage.getKnowledgeSources();
      res.json(sources);
    } catch (error) {
      res.status(500).json({ message: `Error fetching knowledge sources: ${error}` });
    }
  });
  
  // Get knowledge source by ID
  app.get("/api/knowledge/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const source = await storage.getKnowledgeSourceById(id);
      
      if (!source) {
        return res.status(404).json({ message: "Knowledge source not found" });
      }
      
      res.json(source);
    } catch (error) {
      res.status(500).json({ message: `Error fetching knowledge source: ${error}` });
    }
  });
  
  // Create a new knowledge source
  app.post("/api/knowledge", async (req, res) => {
    try {
      const sourceData = insertKnowledgeSourceSchema.parse(req.body);
      const source = await storage.createKnowledgeSource(sourceData);
      res.status(201).json(source);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid knowledge source data", errors: error.errors });
      }
      res.status(500).json({ message: `Error creating knowledge source: ${error}` });
    }
  });
  
  // Delete a knowledge source
  app.delete("/api/knowledge/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteKnowledgeSource(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: `Error deleting knowledge source: ${error}` });
    }
  });
  
  // CHAT SESSIONS ROUTES
  
  // Get all chat sessions (optionally filtered by agentId)
  app.get("/api/chat-sessions", async (req, res) => {
    try {
      const agentId = req.query.agentId ? parseInt(req.query.agentId as string) : undefined;
      const sessions = agentId 
        ? await storage.getChatSessionsByAgentId(agentId)
        : await storage.getChatSessions();
      
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: `Error fetching chat sessions: ${error}` });
    }
  });
  
  // Get chat session by ID
  app.get("/api/chat-sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const session = await storage.getChatSessionById(id);
      
      if (!session) {
        return res.status(404).json({ message: "Chat session not found" });
      }
      
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: `Error fetching chat session: ${error}` });
    }
  });
  
  // Create a new chat session
  app.post("/api/chat-sessions", async (req, res) => {
    try {
      const sessionData = insertChatSessionSchema.parse(req.body);
      const session = await storage.createChatSession(sessionData);
      res.status(201).json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid chat session data", errors: error.errors });
      }
      res.status(500).json({ message: `Error creating chat session: ${error}` });
    }
  });
  
  // Delete a chat session
  app.delete("/api/chat-sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteChatSession(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: `Error deleting chat session: ${error}` });
    }
  });
  
  // CHAT MESSAGES ROUTES
  
  // Get messages for a chat session
  app.get("/api/chat-sessions/:sessionId/messages", async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const messages = await storage.getChatMessagesBySessionId(sessionId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: `Error fetching chat messages: ${error}` });
    }
  });
  
  // Add a message to a chat session
  app.post("/api/chat-sessions/:sessionId/messages", async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const messageData = {
        ...req.body,
        sessionId
      };
      
      const validatedData = insertChatMessageSchema.parse(messageData);
      const message = await storage.createChatMessage(validatedData);
      res.status(201).json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid chat message data", errors: error.errors });
      }
      res.status(500).json({ message: `Error creating chat message: ${error}` });
    }
  });
  
  // Delete all messages in a session
  app.delete("/api/chat-sessions/:sessionId/messages", async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      await storage.deleteAllChatMessagesInSession(sessionId);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: `Error deleting chat messages: ${error}` });
    }
  });
  
  // VOICE SETTINGS ROUTES
  
  // Get all voice settings
  app.get("/api/voice-settings", async (req, res) => {
    try {
      const settings = await storage.getVoiceSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: `Error fetching voice settings: ${error}` });
    }
  });
  
  // Get voice setting by ID
  app.get("/api/voice-settings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const setting = await storage.getVoiceSettingById(id);
      
      if (!setting) {
        return res.status(404).json({ message: "Voice setting not found" });
      }
      
      res.json(setting);
    } catch (error) {
      res.status(500).json({ message: `Error fetching voice setting: ${error}` });
    }
  });
  
  // Create a new voice setting
  app.post("/api/voice-settings", async (req, res) => {
    try {
      const settingData = insertVoiceSettingsSchema.parse(req.body);
      const setting = await storage.createVoiceSetting(settingData);
      res.status(201).json(setting);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid voice setting data", errors: error.errors });
      }
      res.status(500).json({ message: `Error creating voice setting: ${error}` });
    }
  });
  
  // Update a voice setting
  app.patch("/api/voice-settings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const settingData = req.body;
      const setting = await storage.updateVoiceSetting(id, settingData);
      
      if (!setting) {
        return res.status(404).json({ message: "Voice setting not found" });
      }
      
      res.json(setting);
    } catch (error) {
      res.status(500).json({ message: `Error updating voice setting: ${error}` });
    }
  });
  
  // Delete a voice setting
  app.delete("/api/voice-settings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteVoiceSetting(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: `Error deleting voice setting: ${error}` });
    }
  });

  // EMAIL DRAFTS ROUTES
  
  // Get all email drafts
  app.get("/api/email-drafts", async (req, res) => {
    try {
      const drafts = await storage.getEmailDrafts();
      res.json(drafts);
    } catch (error) {
      res.status(500).json({ message: `Error fetching email drafts: ${error}` });
    }
  });

  // Get email draft by ID
  app.get("/api/email-drafts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const draft = await storage.getEmailDraftById(id);
      
      if (!draft) {
        return res.status(404).json({ message: "Email draft not found" });
      }
      
      res.json(draft);
    } catch (error) {
      res.status(500).json({ message: `Error fetching email draft: ${error}` });
    }
  });

  // Create a new email draft
  app.post("/api/email-drafts", async (req, res) => {
    try {
      const draftData = insertEmailDraftSchema.parse(req.body);
      const draft = await storage.createEmailDraft(draftData);
      res.status(201).json(draft);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid email draft data", errors: error.errors });
      }
      res.status(500).json({ message: `Error creating email draft: ${error}` });
    }
  });

  // Update email draft
  app.put("/api/email-drafts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const draft = await storage.updateEmailDraft(id, req.body);
      
      if (!draft) {
        return res.status(404).json({ message: "Email draft not found" });
      }
      
      res.json(draft);
    } catch (error) {
      res.status(500).json({ message: `Error updating email draft: ${error}` });
    }
  });

  // Delete email draft
  app.delete("/api/email-drafts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteEmailDraft(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: `Error deleting email draft: ${error}` });
    }
  });

  // EMAIL SCHEDULES ROUTES
  
  // Get all email schedules
  app.get("/api/email-schedules", async (req, res) => {
    try {
      const schedules = await storage.getEmailSchedules();
      res.json(schedules);
    } catch (error) {
      res.status(500).json({ message: `Error fetching email schedules: ${error}` });
    }
  });

  // Get email schedule by ID
  app.get("/api/email-schedules/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const schedule = await storage.getEmailScheduleById(id);
      
      if (!schedule) {
        return res.status(404).json({ message: "Email schedule not found" });
      }
      
      res.json(schedule);
    } catch (error) {
      res.status(500).json({ message: `Error fetching email schedule: ${error}` });
    }
  });

  // Create a new email schedule
  app.post("/api/email-schedules", async (req, res) => {
    try {
      const scheduleData = insertEmailScheduleSchema.parse(req.body);
      const schedule = await storage.createEmailSchedule(scheduleData);
      res.status(201).json(schedule);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid email schedule data", errors: error.errors });
      }
      res.status(500).json({ message: `Error creating email schedule: ${error}` });
    }
  });

  // Update email schedule
  app.put("/api/email-schedules/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const schedule = await storage.updateEmailSchedule(id, req.body);
      
      if (!schedule) {
        return res.status(404).json({ message: "Email schedule not found" });
      }
      
      res.json(schedule);
    } catch (error) {
      res.status(500).json({ message: `Error updating email schedule: ${error}` });
    }
  });

  // Delete email schedule
  app.delete("/api/email-schedules/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteEmailSchedule(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: `Error deleting email schedule: ${error}` });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
