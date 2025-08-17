import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getKnowledgeSources, deleteKnowledgeSource, createKnowledgeSource } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { KnowledgeSource } from "@shared/schema";
import { THEME } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/contexts/i18n-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import KnowledgeUploader from "@/components/knowledge/knowledge-uploader";
import KnowledgeList from "@/components/knowledge/knowledge-list";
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
import { Database, Search, File, Link as LinkIcon, Type, RefreshCw } from "lucide-react";

export default function Knowledge() {
  const { toast } = useToast();
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<"all" | "file" | "url" | "text">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [sourceToDelete, setSourceToDelete] = useState<number | null>(null);
  
  // Fetch knowledge sources
  const { 
    data: knowledgeSources = [], 
    isLoading, 
    refetch 
  } = useQuery({
    queryKey: ['/api/knowledge'],
    queryFn: getKnowledgeSources
  });
  
  // Delete knowledge source mutation
  const deleteMutation = useMutation({
    mutationFn: deleteKnowledgeSource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/knowledge'] });
      toast({
        title: t('knowledge.sourceDeleted'),
        description: t('knowledge.sourceDeletedDesc'),
      });
    },
    onError: (error) => {
      toast({
        title: t('knowledge.error'),
        description: `${t('knowledge.deleteErrorDesc')}: ${error}`,
        variant: "destructive",
      });
    }
  });
  
  // Create knowledge source mutation
  const createMutation = useMutation({
    mutationFn: createKnowledgeSource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/knowledge'] });
      toast({
        title: t('knowledge.sourceAdded'),
        description: t('knowledge.sourceAddedDesc'),
      });
    },
    onError: (error) => {
      toast({
        title: t('knowledge.error'),
        description: `${t('knowledge.addErrorDesc')}: ${error}`,
        variant: "destructive",
      });
    }
  });
  
  // Handle knowledge source delete
  const handleDeleteClick = async (id: number): Promise<void> => {
    setSourceToDelete(id);
    setDeleteDialogOpen(true);
  };
  
  const confirmDelete = async () => {
    if (sourceToDelete) {
      await deleteMutation.mutateAsync(sourceToDelete);
      setDeleteDialogOpen(false);
      setSourceToDelete(null);
    }
  };
  
  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };
  
  // Filter knowledge sources based on active tab and search query
  const filteredSources = knowledgeSources.filter(source => {
    // Filter by type (active tab)
    if (activeTab !== "all" && source.type !== activeTab) {
      return false;
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        source.name.toLowerCase().includes(query) ||
        (source.originalFileName && source.originalFileName.toLowerCase().includes(query)) ||
        (source.type === "text" && source.content.toLowerCase().includes(query)) ||
        (source.type === "url" && source.content.toLowerCase().includes(query))
      );
    }
    
    return true;
  });
  
  // Handle knowledge source upload
  const handleUpload = async (data: { name: string; type: "file" | "url" | "text"; content: string; originalFileName?: string; }): Promise<void> => {
    await createMutation.mutateAsync(data as Pick<KnowledgeSource, 'name' | 'type' | 'content' | 'originalFileName'>);
  };
  
  // Get icon for tab
  const getTabIcon = (type: "all" | "file" | "url" | "text") => {
    const isActive = activeTab === type;
    const iconColor = isActive ? "white" : THEME.secondary;
    
    switch (type) {
      case "all":
        return <Database className="h-4 w-4 mr-2" style={{ color: iconColor }} />;
      case "file":
        return <File className="h-4 w-4 mr-2" style={{ color: iconColor }} />;
      case "url":
        return <LinkIcon className="h-4 w-4 mr-2" style={{ color: iconColor }} />;
      case "text":
        return <Type className="h-4 w-4 mr-2" style={{ color: iconColor }} />;
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: THEME.secondary }}>
            {t('knowledge.title')}
          </h1>
          <p className="text-gray-500 mt-1">
            {t('knowledge.subtitle')}
          </p>
        </div>
        
        <div className="flex space-x-2 mt-4 md:mt-0">
          <Button
            variant="outline"
            onClick={() => refetch()}
            className="h-10"
          >
            <RefreshCw className="mr-2 h-4 w-4" style={{ color: THEME.primary }} />
            {t('knowledge.refresh')}
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Knowledge sources list */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <Tabs 
              value={activeTab} 
              onValueChange={(value) => setActiveTab(value as any)}
              className="w-full md:w-auto"
            >
              <TabsList>
                <TabsTrigger 
                  value="all"
                  className="flex items-center"
                  style={activeTab === "all" 
                    ? { backgroundColor: THEME.secondary, color: "white" } 
                    : {}
                  }
                >
                  {getTabIcon("all")}
                  {t('knowledge.filter.all')}
                </TabsTrigger>
                <TabsTrigger 
                  value="file"
                  className="flex items-center"
                  style={activeTab === "file" 
                    ? { backgroundColor: THEME.secondary, color: "white" } 
                    : {}
                  }
                >
                  {getTabIcon("file")}
                  {t('knowledge.filter.files')}
                </TabsTrigger>
                <TabsTrigger 
                  value="url"
                  className="flex items-center"
                  style={activeTab === "url" 
                    ? { backgroundColor: THEME.secondary, color: "white" } 
                    : {}
                  }
                >
                  {getTabIcon("url")}
                  {t('knowledge.filter.urls')}
                </TabsTrigger>
                <TabsTrigger 
                  value="text"
                  className="flex items-center"
                  style={activeTab === "text" 
                    ? { backgroundColor: THEME.secondary, color: "white" } 
                    : {}
                  }
                >
                  {getTabIcon("text")}
                  {t('knowledge.filter.text')}
                </TabsTrigger>
              </TabsList>
            </Tabs>
            
            <div className="relative hidden md:block w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4" style={{ color: THEME.secondary }} />
              <Input
                placeholder={t('knowledge.search')}
                className="w-full pl-9"
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>
          </div>
          
          <div className="block md:hidden w-full relative mb-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4" style={{ color: THEME.secondary }} />
            <Input
              placeholder={t('knowledge.search')}
              className="w-full pl-9"
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>
          
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between">
                      <Skeleton className="h-6 w-40" />
                      <Skeleton className="h-8 w-8 rounded-full" />
                    </div>
                    <Skeleton className="h-4 w-24 mt-2" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4 mt-2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <KnowledgeList 
              knowledgeSources={filteredSources} 
              onDelete={handleDeleteClick} 
            />
          )}
        </div>
        
        {/* Knowledge uploader */}
        <div className="lg:col-span-1">
          <KnowledgeUploader onUpload={handleUpload} />
          
          <Card className="mt-6">
            <CardHeader>
              <CardTitle style={{ color: THEME.primary }}>{t('knowledge.tips.title')}</CardTitle>
              <CardDescription>
                {t('knowledge.tips.desc')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium text-sm mb-1">{t('knowledge.tips.fileUploads')}</h4>
                <p className="text-xs text-gray-500">
                  {t('knowledge.tips.fileUploadsDesc')}
                </p>
              </div>
              
              <Separator />
              
              <div>
                <h4 className="font-medium text-sm mb-1">{t('knowledge.tips.urls')}</h4>
                <p className="text-xs text-gray-500">
                  {t('knowledge.tips.urlsDesc')}
                </p>
              </div>
              
              <Separator />
              
              <div>
                <h4 className="font-medium text-sm mb-1">{t('knowledge.tips.textInput')}</h4>
                <p className="text-xs text-gray-500">
                  {t('knowledge.tips.textInputDesc')}
                </p>
              </div>
              
              <Separator />
              
              <div>
                <h4 className="font-medium text-sm mb-1">{t('knowledge.tips.bestPractices')}</h4>
                <ul className="text-xs text-gray-500 list-disc list-inside">
                  <li>{t('knowledge.tips.bestPracticesList.1')}</li>
                  <li>{t('knowledge.tips.bestPracticesList.2')}</li>
                  <li>{t('knowledge.tips.bestPracticesList.3')}</li>
                  <li>{t('knowledge.tips.bestPracticesList.4')}</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Delete confirmation dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('knowledge.deleteConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('knowledge.deleteConfirmDesc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('knowledge.cancel')}</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              style={{ 
                backgroundColor: "rgb(239 68 68)",
                color: "white"
              }}
            >
              {t('knowledge.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
