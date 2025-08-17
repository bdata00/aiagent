import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  getAgentById,
  getChatSessions,
  getChatSessionById,
  createChatSession,
  deleteChatSession,
  getChatMessages,
  sendChatMessage,
  getAICompletion
} from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { Agent, ChatSession } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import AgentChat from "@/components/agent/agent-chat";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { THEME } from "@/lib/constants";
import { Cpu, Plus, MessageSquare } from "lucide-react";

export default function AgentChatPage() {
  const params = useParams<{ agentId: string }>();
  const [location] = useLocation();
  const agentId = parseInt(params.agentId || "0");
  const { toast } = useToast();
  
  // Extract session ID from query params if present
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [newSessionName, setNewSessionName] = useState("");
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  
  // Extract session ID from URL query params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionParam = urlParams.get("session");
    if (sessionParam) {
      setSessionId(parseInt(sessionParam));
    }
  }, [location]);
  
  // Fetch agent details
  const { 
    data: agent, 
    isLoading: isLoadingAgent 
  } = useQuery<Agent>({
    queryKey: [`/api/agents/${agentId}`],
    queryFn: () => getAgentById(agentId),
    enabled: !!agentId
  });
  
  // Fetch chat sessions for this agent
  const { 
    data: chatSessions = [], 
    isLoading: isLoadingSessions,
    refetch: refetchSessions
  } = useQuery<ChatSession[]>({
    queryKey: [`/api/chat-sessions?agentId=${agentId}`],
    queryFn: () => getChatSessions(agentId),
    enabled: !!agentId
  });
  
  // Create chat session mutation
  const createSessionMutation = useMutation({
    mutationFn: createChatSession,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [`/api/chat-sessions?agentId=${agentId}`] });
      setSessionId(data.id);
      setIsCreatingSession(false);
      setNewSessionName("");
      toast({
        title: "Chat session created",
        description: "Your new chat session has been created",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to create chat session: ${error}`,
        variant: "destructive",
      });
      setIsCreatingSession(false);
    }
  });
  
  // Delete chat session mutation
  const deleteSessionMutation = useMutation({
    mutationFn: deleteChatSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/chat-sessions?agentId=${agentId}`] });
      setSessionId(null);
      toast({
        title: "Chat session deleted",
        description: "The chat session has been deleted",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to delete chat session: ${error}`,
        variant: "destructive",
      });
    }
  });
  
  // Select first session if none selected yet
  useEffect(() => {
    if (!sessionId && chatSessions.length > 0 && !isLoadingSessions) {
      setSessionId(chatSessions[0].id);
    }
  }, [chatSessions, isLoadingSessions, sessionId]);
  
  // Auto-create a session if none exists
  useEffect(() => {
    if (!isLoadingSessions && chatSessions.length === 0 && agent && !isCreatingSession) {
      handleCreateSession();
    }
  }, [chatSessions, isLoadingSessions, agent]);
  
  // Handle session change
  const handleSessionChange = (value: string) => {
    setSessionId(parseInt(value));
  };
  
  // Handle creating a new session
  const handleCreateSession = () => {
    if (!agent) return;
    
    setIsCreatingSession(true);
    
    // Default session name based on agent name and timestamp
    const defaultName = `Chat with ${agent.name} - ${new Date().toLocaleDateString()}`;
    
    createSessionMutation.mutate({
      agentId,
      title: newSessionName || defaultName
    });
  };
  
  // Handle deleting a session
  const handleDeleteSession = (id: number) => {
    if (confirm("Are you sure you want to delete this chat session? This cannot be undone.")) {
      deleteSessionMutation.mutate(id);
    }
  };
  
  // Loading or error states
  if (isLoadingAgent) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-48" />
        <Card>
          <CardContent className="p-8">
            <div className="flex flex-col items-center justify-center">
              <Skeleton className="h-12 w-12 rounded-full" />
              <Skeleton className="h-6 w-48 mt-4" />
              <Skeleton className="h-4 w-64 mt-2" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  if (!agent) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="flex flex-col items-center justify-center text-center">
            <Cpu className="h-12 w-12 text-gray-300 mb-4" />
            <h2 className="text-xl font-bold mb-2">Agent Not Found</h2>
            <p className="text-gray-500 mb-6">
              The AI agent you're looking for doesn't exist or has been deleted.
            </p>
            <Button 
              onClick={() => window.history.back()}
              style={{ 
                backgroundColor: THEME.secondary,
                color: "white"
              }}
            >
              Go Back
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <div className="space-y-4 h-[calc(100vh-12rem)]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: THEME.secondary }}>
            {agent.name}
          </h1>
          <p className="text-gray-500 mt-1">
            {agent.description}
          </p>
        </div>
        
        <div className="flex space-x-2 mt-4 md:mt-0">
          {isCreatingSession ? (
            <div className="flex space-x-2">
              <Input
                placeholder="Session name"
                value={newSessionName}
                onChange={(e) => setNewSessionName(e.target.value)}
                className="w-48"
              />
              <Button 
                onClick={handleCreateSession}
                disabled={createSessionMutation.isPending}
              >
                Create
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setIsCreatingSession(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <>
              <Select 
                value={sessionId?.toString()} 
                onValueChange={handleSessionChange}
                disabled={isLoadingSessions || chatSessions.length === 0}
              >
                <SelectTrigger className="w-56">
                  <SelectValue placeholder="Select a chat session" />
                </SelectTrigger>
                <SelectContent>
                  {chatSessions.map((session) => (
                    <SelectItem key={session.id} value={session.id.toString()}>
                      {session.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                onClick={() => setIsCreatingSession(true)}
                style={{ 
                  borderColor: THEME.secondary,
                  color: THEME.secondary
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                New Chat
              </Button>
            </>
          )}
        </div>
      </div>
      
      <Separator className="my-4" />
      
      {sessionId ? (
        <AgentChat agent={agent} sessionId={sessionId} />
      ) : (
        <Card>
          <CardContent className="p-8">
            <div className="flex flex-col items-center justify-center text-center">
              <MessageSquare className="h-12 w-12 text-gray-300 mb-4" />
              <h2 className="text-xl font-bold mb-2">No Chat Session</h2>
              <p className="text-gray-500 mb-6">
                Create a new chat session to start talking with this AI agent.
              </p>
              <Button 
                onClick={() => setIsCreatingSession(true)}
                style={{ 
                  backgroundColor: THEME.primary,
                  color: "white"
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create New Chat
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
