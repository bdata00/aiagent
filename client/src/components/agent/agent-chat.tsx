import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Agent, ChatMessage as ChatMessageType, ChatSession } from "@shared/schema";
import { getVoiceSettingById, getDefaultVoiceSetting } from "@/lib/electron-store";
import { addVoiceToneToPrompt } from "@/lib/openai";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { THEME } from "@/lib/constants";
import { SendHorizontal, User, Cpu, Trash, RotateCw, Paperclip, File, X, History } from "lucide-react";

interface AgentChatProps {
  agent: Agent;
  sessionId: number;
}

interface ChatMessageProps {
  message: ChatMessageType;
  isLastMessage: boolean;
}

const ChatMessage = ({ message, isLastMessage }: ChatMessageProps) => {
  const isUser = message.role === "user";
  
  return (
    <div 
      className={cn(
        "flex w-full mb-4",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div 
        className={cn(
          "flex max-w-[80%] rounded-lg p-4",
          isUser 
            ? "bg-blue-500 text-white rounded-br-none" 
            : "bg-gray-100 text-gray-800 rounded-bl-none"
        )}
        style={{ 
          backgroundColor: isUser ? THEME.secondary : "#F5F5F5",
        }}
      >
        <div className="flex-shrink-0 mr-2">
          {isUser ? (
            <User className="h-5 w-5" style={{ color: "white" }} />
          ) : (
            <Cpu className="h-5 w-5" style={{ color: THEME.secondary }} />
          )}
        </div>
        <div className="space-y-1">
          <div className="text-sm whitespace-pre-wrap">{message.content}</div>
        </div>
      </div>
    </div>
  );
};

export default function AgentChat({ agent, sessionId }: AgentChatProps) {
  const { toast } = useToast();
  const [input, setInput] = useState("");
  const [isFirstMessage, setIsFirstMessage] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  
  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setSelectedFiles(prev => [...prev, ...Array.from(files)]);
    }
  };
  
  // Trigger file input click
  const openFileSelector = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };
  
  // Remove a file from selection
  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };
  
  // Fetch chat messages
  const { 
    data: messages = [] as ChatMessageType[], 
    isLoading,
    refetch: refetchMessages
  } = useQuery<ChatMessageType[]>({
    queryKey: [`/api/chat-sessions/${sessionId}/messages`],
  });
  
  // Get session details
  const { data: session } = useQuery<ChatSession>({
    queryKey: [`/api/chat-sessions/${sessionId}`],
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ message, role }: { message: string, role: 'user' | 'assistant' }) => {
      const response = await apiRequest(
        "POST", 
        `/api/chat-sessions/${sessionId}/messages`, 
        { content: message, role, sessionId }
      );
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/chat-sessions/${sessionId}/messages`] });
    }
  });
  
  // Get AI completion mutation
  const getCompletionMutation = useMutation({
    mutationFn: async (message: string) => {
      // First, apply voice tone
      let systemPrompt = agent.systemPrompt;
      
      try {
        // Try to get voice setting from store
        const defaultVoiceSetting = await getDefaultVoiceSetting();
        if (defaultVoiceSetting) {
          // Use voice settings directly, they don't need to be broken out
          systemPrompt = addVoiceToneToPrompt(systemPrompt, defaultVoiceSetting);
        }
      } catch (error) {
        console.error("Failed to get voice setting:", error);
      }
      
      const response = await apiRequest(
        "POST", 
        `/api/agents/${agent.id}/completion`, 
        { sessionId, message, systemPrompt }
      );
      return await response.json();
    },
    onSuccess: (data) => {
      // Add AI response to messages
      sendMessageMutation.mutate({
        message: data.response,
        role: 'assistant'
      });
      setIsFirstMessage(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to get AI response: ${error}`,
        variant: "destructive",
      });
    }
  });
  
  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  // Handle sending a message
  const handleSendMessage = async () => {
    if (!input.trim() && selectedFiles.length === 0) return;
    
    let messageContent = input.trim();
    
    // Add file information to the message if files are selected
    if (selectedFiles.length > 0) {
      const fileDetails = selectedFiles.map(file => 
        `${file.name} (${(file.size / 1024).toFixed(1)} KB)`
      ).join(', ');
      
      const fileInfo = `Đính kèm: ${fileDetails}`;
      messageContent = messageContent 
        ? `${messageContent}\n\n${fileInfo}`
        : fileInfo;
    }
    
    setInput("");
    setSelectedFiles([]);
    
    // Add user message
    await sendMessageMutation.mutateAsync({
      message: messageContent,
      role: 'user'
    });
    
    // Get AI response
    getCompletionMutation.mutate(messageContent);
  };
  
  // Handle keydown for Ctrl+Enter send
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  // Clear chat history
  const handleClearChat = async () => {
    try {
      await apiRequest("DELETE", `/api/chat-sessions/${sessionId}/messages`);
      refetchMessages();
      setIsFirstMessage(true);
      toast({
        title: "Chat cleared",
        description: "All messages have been removed from this chat session",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to clear chat: ${error}`,
        variant: "destructive",
      });
    }
  };
  
  const isSending = getCompletionMutation.isPending || sendMessageMutation.isPending;
  
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold" style={{ color: THEME.secondary }}>
            {session?.title || agent.name}
          </h2>
          <p className="text-sm text-gray-500">Chat with your AI assistant</p>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => refetchMessages()}
            title="Refresh chat"
          >
            <RotateCw className="h-4 w-4" style={{ color: THEME.secondary }} />
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => window.location.href = `/chat/${agent.id}`}
            title="Chat history"
          >
            <History className="h-4 w-4" style={{ color: THEME.primary }} />
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleClearChat}
            title="Clear chat history"
          >
            <Trash className="h-4 w-4" style={{ color: "#ef4444" }} />
          </Button>
        </div>
      </div>
      
      <Card className="flex-1 mb-4 overflow-hidden">
        <CardContent className="p-0 h-full">
          <ScrollArea className="h-full p-4">
            {messages.length === 0 && isFirstMessage ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <Cpu className="h-12 w-12 mb-4" style={{ color: THEME.secondary }} />
                <h3 className="text-lg font-medium mb-2">Welcome to {agent.name}</h3>
                <p className="text-gray-500 max-w-md mb-4">
                  {agent.description}
                </p>
                <p className="text-sm text-gray-400">
                  Start the conversation by typing a message below.
                </p>
              </div>
            ) : (
              <>
                {messages.map((message: ChatMessageType, i: number) => (
                  <ChatMessage 
                    key={message.id} 
                    message={message} 
                    isLastMessage={i === messages.length - 1} 
                  />
                ))}
                {isLoading && (
                  <div className="flex w-full mb-4 justify-start">
                    <div className="flex max-w-[80%] rounded-lg p-4 bg-gray-100 rounded-bl-none">
                      <div className="flex-shrink-0 mr-2">
                        <Cpu className="h-5 w-5" style={{ color: THEME.secondary }} />
                      </div>
                      <div className="space-y-2 w-full max-w-md">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-4/5" />
                        <Skeleton className="h-4 w-3/5" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
      
      {/* File selection display */}
      {selectedFiles.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {selectedFiles.map((file, index) => (
            <div 
              key={index} 
              className="bg-gray-100 rounded-full px-3 py-1 flex items-center gap-1 text-sm"
            >
              <File className="h-3 w-3" />
              <span className="truncate max-w-[200px]">{file.name}</span>
              <button 
                onClick={() => removeFile(index)}
                className="text-gray-500 hover:text-red-500"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
      
      <div className="relative">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message here..."
          className="pr-24 resize-none"
          rows={3}
          disabled={isSending}
        />
        
        {/* File attachment button */}
        <Button
          className="absolute bottom-3 right-12"
          size="icon"
          variant="ghost"
          onClick={openFileSelector}
          disabled={isSending}
          title="Đính kèm file"
        >
          <Paperclip className="h-4 w-4" style={{ color: THEME.secondary }} />
        </Button>
        
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileSelect} 
          className="hidden" 
          multiple 
        />
        
        <Button
          className="absolute bottom-3 right-3"
          size="icon"
          onClick={handleSendMessage}
          disabled={(!input.trim() && selectedFiles.length === 0) || isSending}
          style={{ 
            backgroundColor: THEME.primary,
            color: "white"
          }}
        >
          <SendHorizontal className="h-4 w-4" style={{ color: "white" }} />
        </Button>
      </div>
      <p className="text-xs text-gray-400 mt-2 text-right">
        Press Ctrl+Enter to send
      </p>
    </div>
  );
}
