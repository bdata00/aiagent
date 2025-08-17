import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getAgents, deleteAgent, createAgent } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { Agent } from "@shared/schema";
import { DEPARTMENTS, THEME } from "@/lib/constants";
import { PREBUILT_AGENTS } from "@/lib/openai";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/contexts/i18n-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import AgentCard from "@/components/agent/agent-card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Cpu, Search, Filter, Plus, RefreshCw } from "lucide-react";

export default function Agents() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [agentToDelete, setAgentToDelete] = useState<number | null>(null);
  
  // Extract department from URL query params if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const department = params.get("department");
    if (department) {
      setActiveTab(department);
    }
  }, []);
  
  // Fetch agents
  const { 
    data: agents = [], 
    isLoading, 
    refetch 
  } = useQuery({
    queryKey: ['/api/agents'],
    queryFn: getAgents
  });
  
  // Delete agent mutation
  const deleteMutation = useMutation({
    mutationFn: deleteAgent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/agents'] });
      toast({
        title: t('agents.agentDeleted'),
        description: t('agents.agentDeletedDesc'),
      });
    },
    onError: (error) => {
      toast({
        title: t('agents.errorTitle'),
        description: t('agents.errorDeleteDesc', { error: String(error) }),
        variant: "destructive",
      });
    }
  });
  
  // Create prebuilt agent mutation
  const createMutation = useMutation({
    mutationFn: createAgent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/agents'] });
      toast({
        title: t('agents.agentCreated'),
        description: t('agents.prebuiltAgentAdded'),
      });
    },
    onError: (error) => {
      toast({
        title: t('agents.errorTitle'),
        description: t('agents.errorCreateDesc', { error: String(error) }),
        variant: "destructive",
      });
    }
  });
  
  // Handle agent delete
  const handleDeleteClick = (id: number) => {
    setAgentToDelete(id);
    setDeleteDialogOpen(true);
  };
  
  const confirmDelete = async () => {
    if (agentToDelete) {
      await deleteMutation.mutateAsync(agentToDelete);
      setDeleteDialogOpen(false);
      setAgentToDelete(null);
    }
  };
  
  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };
  
  // Filter agents based on active tab and search query
  const filteredAgents = agents.filter(agent => {
    // Filter by department (active tab)
    if (activeTab !== "all" && agent.department !== activeTab) {
      return false;
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        agent.name.toLowerCase().includes(query) ||
        agent.description.toLowerCase().includes(query)
      );
    }
    
    return true;
  });
  
  // Check if a prebuilt agent is already in the list
  const isPrebuiltAgentAdded = (prebuilt: typeof PREBUILT_AGENTS[0]) => {
    return agents.some(
      agent => agent.name === prebuilt.name && agent.department === prebuilt.department
    );
  };
  
  // Handle adding a prebuilt agent
  const handleAddPrebuiltAgent = async (prebuilt: typeof PREBUILT_AGENTS[0]) => {
    // Don't add if already exists
    if (isPrebuiltAgentAdded(prebuilt)) {
      toast({
        title: t('agents.agentExists'),
        description: t('agents.agentExistsDesc'),
      });
      return;
    }
    
    // Create agent
    await createMutation.mutateAsync({
      name: prebuilt.name,
      description: prebuilt.description,
      department: prebuilt.department,
      icon: prebuilt.icon,
      systemPrompt: prebuilt.prompt || '', // Fix: using prompt instead of systemPrompt
      color: prebuilt.color || '#2563eb', // Add color field
      isPrebuilt: true,
      settings: {
        temperature: 0.7,
        tone: "professional",
        formality: "formal",
        style: "concise",
      }
    });
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: THEME.secondary }}>
            {t('agents.title')}
          </h1>
          <p className="text-gray-500 mt-1">
            {t('agents.subtitle')}
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 mt-4 md:mt-0">
          <Button
            variant="outline"
            onClick={() => refetch()}
            className="h-10"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {t('agents.refresh')}
          </Button>
          
          <Button
            onClick={() => setLocation("/create-agent")}
            className="h-10"
            style={{ 
              backgroundColor: THEME.primary,
              color: "white"
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            {t('agents.createAgent')}
          </Button>
        </div>
      </div>
      
      <div className="flex flex-col md:flex-row justify-between space-y-4 md:space-y-0">
        <Tabs 
          value={activeTab} 
          onValueChange={setActiveTab}
          className="w-full md:w-auto"
        >
          <TabsList className="grid grid-cols-3 md:grid-cols-9 h-auto">
            <TabsTrigger 
              value="all"
              style={activeTab === "all" 
                ? { backgroundColor: THEME.secondary, color: "white" } 
                : {}
              }
              className="text-xs md:text-sm"
            >
              {t('agents.all')}
            </TabsTrigger>
            {DEPARTMENTS.map((dept) => (
              <TabsTrigger 
                key={dept.id} 
                value={dept.id}
                style={activeTab === dept.id 
                  ? { backgroundColor: THEME.secondary, color: "white" } 
                  : {}
                }
                className="text-xs md:text-sm truncate"
              >
                {dept.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        
        <div className="relative w-full md:w-60">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            placeholder={t('agents.search')}
            className="w-full pl-9"
            value={searchQuery}
            onChange={handleSearchChange}
          />
        </div>
      </div>
      
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/3 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full mt-2" />
                <Skeleton className="h-4 w-3/4 mt-2" />
                <div className="mt-4">
                  <Skeleton className="h-9 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredAgents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAgents.map((agent) => (
            <AgentCard 
              key={agent.id} 
              agent={agent} 
              onDelete={handleDeleteClick} 
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            {searchQuery ? (
              <>
                <Search className="h-12 w-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium mb-2">{t('agents.noMatchingAgents')}</h3>
                <p className="text-sm text-gray-500 text-center max-w-md mb-6">
                  {t('agents.tryAdjustingSearch')}
                </p>
                <Button 
                  onClick={() => setSearchQuery("")}
                  style={{ 
                    backgroundColor: THEME.secondary,
                    color: "white"
                  }}
                >
                  {t('agents.clearSearch')}
                </Button>
              </>
            ) : (
              <>
                <Cpu className="h-12 w-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium mb-2">{t('agents.noAgentsInCategory')}</h3>
                <p className="text-sm text-gray-500 text-center max-w-md mb-6">
                  {t('agents.canAddPrebuilt')}
                </p>
                <Button 
                  onClick={() => setLocation("/create-agent")}
                  style={{ 
                    backgroundColor: THEME.primary,
                    color: "white"
                  }}
                >
                  {t('agents.createNew')}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}
      
      {/* Pre-built agents section */}
      {activeTab !== "all" && !searchQuery && (
        <Card>
          <CardHeader>
            <CardTitle style={{ color: THEME.primary }}>
              {t('agents.prebuiltAgents', { department: DEPARTMENTS.find(d => d.id === activeTab)?.name || '' })}
            </CardTitle>
            <CardDescription>
              {t('agents.readyToUse', { department: DEPARTMENTS.find(d => d.id === activeTab)?.name || '' })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {PREBUILT_AGENTS
                .filter(agent => agent.department === activeTab)
                .map((prebuilt, index) => {
                  const isAdded = isPrebuiltAgentAdded(prebuilt);
                  
                  return (
                    <Card key={index} className="border-dashed hover:border-solid hover:shadow-sm transition-all">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <CardTitle className="text-base font-semibold">{prebuilt.name}</CardTitle>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600 mb-4">
                          {prebuilt.description}
                        </p>
                        <Button 
                          onClick={() => handleAddPrebuiltAgent(prebuilt)}
                          disabled={isAdded || createMutation.isPending}
                          className="w-full"
                          style={isAdded 
                            ? { backgroundColor: "#E5E7EB", color: "#6B7280" }
                            : { backgroundColor: THEME.secondary, color: "white" }
                          }
                        >
                          {isAdded ? t('agents.alreadyAdded') : t('agents.addAgent')}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Delete confirmation dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('agents.deleteConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('agents.deleteConfirmDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('agents.cancel')}</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              style={{ 
                backgroundColor: "rgb(239 68 68)",
                color: "white"
              }}
            >
              {t('agents.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
