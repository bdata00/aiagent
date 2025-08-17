import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardCard from "@/components/dashboard/dashboard-card";
import AgentCard from "@/components/agent/agent-card";
import { THEME, DEPARTMENTS } from "@/lib/constants";
import { PREBUILT_AGENTS } from "@/lib/openai";
import { getAgents, getKnowledgeSources, getChatSessions } from "@/lib/api";
import { PlusCircle, Sparkles, Database, BookOpen, MessageSquare, Settings } from "lucide-react";
import * as Icons from "lucide-react";
import { useI18n } from "@/contexts/i18n-context";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const { t } = useI18n();
  
  // Fetch agents
  const { 
    data: agents = [], 
    isLoading: isLoadingAgents 
  } = useQuery({
    queryKey: ['/api/agents'],
    queryFn: getAgents
  });
  
  // Fetch knowledge sources 
  const { 
    data: knowledgeSources = [], 
    isLoading: isLoadingKnowledge 
  } = useQuery({
    queryKey: ['/api/knowledge'],
    queryFn: getKnowledgeSources
  });
  
  // Fetch chat sessions
  const { 
    data: chatSessions = [], 
    isLoading: isLoadingChats 
  } = useQuery({
    queryKey: ['/api/chat-sessions'],
    queryFn: () => getChatSessions() // Wrap in an anonymous function to fix type error
  });
  
  // Get recent agents (limited to 4)
  const recentAgents = agents.length > 0 ? 
    [...agents].sort((a, b) => {
      // Handle the case where createdAt could be a string or a Date object
      const dateA = typeof a.createdAt === 'string' ? a.createdAt : a.createdAt.toString();
      const dateB = typeof b.createdAt === 'string' ? b.createdAt : b.createdAt.toString();
      return dateB.localeCompare(dateA);
    }).slice(0, 4) 
    : [];
  
  // Get recent chat sessions (limited to 5)
  const recentChats = chatSessions.length > 0 ? 
    [...chatSessions].sort((a, b) => {
      // Handle the case where createdAt could be a string or a Date object
      const dateA = typeof a.createdAt === 'string' ? a.createdAt : a.createdAt.toString();
      const dateB = typeof b.createdAt === 'string' ? b.createdAt : b.createdAt.toString();
      return dateB.localeCompare(dateA);
    }).slice(0, 5) 
    : [];
  
  // Get agent for a chat session
  const getAgentForChat = (agentId: number) => {
    return agents.find(agent => agent.id === agentId);
  };
  
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.3
      }
    }
  };
  
  const isLoading = isLoadingAgents || isLoadingKnowledge || isLoadingChats;
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: THEME.secondary }}>
            {t('dashboard.welcome')}
          </h1>
          <p className="text-gray-500 mt-1">
            {t('dashboard.subtitle')}
          </p>
        </div>
        
        <div className="flex space-x-2 mt-4 md:mt-0">
          <Link href="/create-agent">
            <Button
              style={{ 
                backgroundColor: THEME.primary,
                color: "white"
              }}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              {t('dashboard.createNewAgent')}
            </Button>
          </Link>
        </div>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full md:w-auto">
          <TabsTrigger 
            value="overview"
            style={activeTab === "overview" 
              ? { backgroundColor: THEME.secondary, color: "white" } 
              : {}
            }
          >
            {t('dashboard.overview')}
          </TabsTrigger>
          <TabsTrigger 
            value="departments"
            style={activeTab === "departments" 
              ? { backgroundColor: THEME.secondary, color: "white" } 
              : {}
            }
          >
            {t('dashboard.departments')}
          </TabsTrigger>
          <TabsTrigger 
            value="recent"
            style={activeTab === "recent" 
              ? { backgroundColor: THEME.secondary, color: "white" } 
              : {}
            }
          >
            {t('dashboard.recentActivity')}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">{t('dashboard.totalAgents')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold" style={{ color: THEME.secondary }}>
                    {isLoading ? <Skeleton className="h-7 w-12" /> : agents.length}
                  </div>
                  <div 
                    className="p-2 rounded-full"
                    style={{ backgroundColor: `${THEME.secondary}20` }}
                  >
                    <Sparkles className="h-5 w-5" style={{ color: THEME.secondary }} />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {isLoading ? 
                    <Skeleton className="h-4 w-full" /> : 
                    t('dashboard.prebuiltCustom', {
                      prebuilt: agents.filter(a => a.isPrebuilt).length.toString(),
                      custom: agents.filter(a => !a.isPrebuilt).length.toString()
                    })
                  }
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">{t('dashboard.knowledgeSources')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold" style={{ color: THEME.primary }}>
                    {isLoading ? <Skeleton className="h-7 w-12" /> : knowledgeSources.length}
                  </div>
                  <div 
                    className="p-2 rounded-full"
                    style={{ backgroundColor: `${THEME.primary}20` }}
                  >
                    <Database className="h-5 w-5" style={{ color: THEME.primary }} />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {isLoading ? 
                    <Skeleton className="h-4 w-full" /> : 
                    t('dashboard.filesAndUrls', {
                      files: knowledgeSources.filter(k => k.type === 'file').length.toString(),
                      urls: knowledgeSources.filter(k => k.type === 'url').length.toString()
                    })
                  }
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">{t('dashboard.chatSessions')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold" style={{ color: "#90EE90" }}>
                    {isLoadingChats ? <Skeleton className="h-7 w-12" /> : chatSessions.length}
                  </div>
                  <div 
                    className="p-2 rounded-full"
                    style={{ backgroundColor: "#90EE9020" }}
                  >
                    <MessageSquare className="h-5 w-5" style={{ color: "#90EE90" }} />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {isLoadingChats ? 
                    <Skeleton className="h-4 w-full" /> : 
                    t('dashboard.recentConversations', {
                      count: recentChats.length.toString()
                    })
                  }
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">{t('dashboard.apiConfiguration')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold" style={{ color: "#9370DB" }}>
                    {isLoadingAgents ? <Skeleton className="h-7 w-12" /> : "Settings"}
                  </div>
                  <div 
                    className="p-2 rounded-full"
                    style={{ backgroundColor: "#9370DB20" }}
                  >
                    <Settings className="h-5 w-5" style={{ color: "#9370DB" }} />
                  </div>
                </div>
                <Link href="/settings">
                  <Button 
                    className="w-full mt-2"
                    variant="outline"
                    size="sm"
                    style={{ 
                      borderColor: "#9370DB",
                      color: "#9370DB"
                    }}
                  >
                    {t('dashboard.configure')}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <DashboardCard
              title={t('dashboard.createCustomAgent')}
              description={t('dashboard.createCustomAgentDesc')}
              icon={<PlusCircle className="h-5 w-5" style={{ color: THEME.secondary }} />}
              color={THEME.secondary}
              linkUrl="/create-agent"
              linkText={t('dashboard.createNow')}
              className="md:col-span-1"
            />
            
            <DashboardCard
              title={t('dashboard.addKnowledge')}
              description={t('dashboard.addKnowledgeDesc')}
              icon={<BookOpen className="h-5 w-5" style={{ color: THEME.primary }} />}
              color={THEME.primary}
              linkUrl="/knowledge"
              linkText={t('dashboard.addKnowledgeBtn')}
              className="md:col-span-1"
            />
            
            <DashboardCard
              title={t('dashboard.tryPrebuiltAgents')}
              description={t('dashboard.tryPrebuiltAgentsDesc')}
              icon={<Sparkles className="h-5 w-5" style={{ color: "#90EE90" }} />}
              color={"#90EE90"}
              linkUrl="/agents"
              linkText={t('dashboard.exploreAgents')}
              className="md:col-span-1"
            />
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle style={{ color: THEME.secondary }}>{t('dashboard.recentAgents')}</CardTitle>
              <CardDescription>
                {t('dashboard.recentAgentsDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingAgents ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <Card key={i}>
                      <CardHeader>
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-4 w-1/4 mt-2" />
                      </CardHeader>
                      <CardContent>
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full mt-2" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : recentAgents.length > 0 ? (
                <motion.div 
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {recentAgents.map((agent) => (
                    <motion.div key={agent.id} variants={itemVariants}>
                      <AgentCard agent={agent} />
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-gray-500">{t('dashboard.noAgentsCreated')}</p>
                  <Link href="/agents">
                    <Button 
                      className="mt-4"
                      style={{ 
                        backgroundColor: THEME.secondary,
                        color: "white"
                      }}
                    >
                      {t('dashboard.browsePrebuiltAgents')}
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="departments" className="space-y-6">
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {DEPARTMENTS.map((department) => {
              // Get the icon component
              const IconComponent = department.icon in Icons 
                ? Icons[department.icon as keyof typeof Icons] as React.FC<{ className?: string }>
                : Icons.Cpu;
              
              // Count agents for this department
              const departmentAgents = agents.filter(
                agent => agent.department === department.id
              );
              
              return (
                <motion.div key={department.id} variants={itemVariants}>
                  <Link href={`/agents?department=${department.id}`}>
                    <Card className="cursor-pointer transition-all hover:shadow-md">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <CardTitle>{department.name}</CardTitle>
                          <div 
                            className="p-2 rounded-full"
                            style={{ backgroundColor: `${department.color}20` }}
                          >
                            <IconComponent className="h-5 w-5" style={{ color: department.color.replace('bg-', '') }} />
                          </div>
                        </div>
                        <CardDescription>
                          {department.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="text-sm">
                          {isLoadingAgents ? (
                            <Skeleton className="h-4 w-32" />
                          ) : (
                            `${departmentAgents.length} ${t('dashboard.availableAgents')}`
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </TabsContent>
        
        <TabsContent value="recent" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle style={{ color: THEME.secondary }}>{t('dashboard.recentConversationsTitle')}</CardTitle>
              <CardDescription>
                {t('dashboard.recentConversationsDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {isLoadingChats ? (
                <div className="p-6 space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : recentChats.length > 0 ? (
                <div className="divide-y">
                  {recentChats.map((session) => {
                    const agent = getAgentForChat(session.agentId);
                    if (!agent) return null;
                    
                    // Get the icon component
                    const IconComponent = agent.icon in Icons 
                      ? Icons[agent.icon as keyof typeof Icons] as React.FC<{ className?: string }>
                      : Icons.Cpu;
                    
                    // Get department color
                    const department = DEPARTMENTS.find(d => d.id === agent.department);
                    const color = department?.color || "bg-blue-500";
                    
                    return (
                      <Link key={session.id} href={`/chat/${agent.id}?session=${session.id}`}>
                        <div className="flex items-center p-4 hover:bg-gray-50 cursor-pointer">
                          <div 
                            className="rounded-full p-2 mr-4"
                            style={{ backgroundColor: `${color}20` }}
                          >
                            <IconComponent className="h-5 w-5" style={{ color: color.replace('bg-', '') }} />
                          </div>
                          <div>
                            <h4 className="font-medium">{session.title}</h4>
                            <p className="text-sm text-gray-500">
                              {typeof session.createdAt === 'string' 
                                ? new Date(session.createdAt).toLocaleDateString() 
                                : new Date(String(session.createdAt)).toLocaleDateString()} • {agent.name}
                            </p>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-10">
                  <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">{t('dashboard.noRecentConversations')}</p>
                  <Link href="/agents">
                    <Button 
                      className="mt-4"
                      style={{ 
                        backgroundColor: THEME.secondary,
                        color: "white"
                      }}
                    >
                      {t('dashboard.startConversation')}
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle style={{ color: THEME.primary }}>{t('dashboard.quickLinks')}</CardTitle>
              <CardDescription>
                {t('dashboard.quickLinksDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link href="/agents">
                  <Button 
                    className="w-full"
                    variant="outline"
                    style={{ 
                      borderColor: THEME.secondary,
                      color: THEME.secondary
                    }}
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    {t('dashboard.browseAgents')}
                  </Button>
                </Link>
                
                <Link href="/knowledge">
                  <Button 
                    className="w-full"
                    variant="outline"
                    style={{ 
                      borderColor: THEME.primary,
                      color: THEME.primary
                    }}
                  >
                    <Database className="mr-2 h-4 w-4" />
                    {t('dashboard.manageKnowledge')}
                  </Button>
                </Link>
                
                <Link href="/settings">
                  <Button 
                    className="w-full"
                    variant="outline"
                    style={{ 
                      borderColor: "#9370DB",
                      color: "#9370DB"
                    }}
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    {t('dashboard.apiSettings')}
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
