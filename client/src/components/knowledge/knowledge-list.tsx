import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { KnowledgeSource } from "@shared/schema";
import { THEME, KNOWLEDGE_SOURCE_TYPES } from "@/lib/constants";
import { useI18n } from "@/contexts/i18n-context";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  File, 
  Link as LinkIcon, 
  Type, 
  Calendar, 
  MoreVertical, 
  Trash2, 
  Eye, 
  FileText 
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface KnowledgeListProps {
  knowledgeSources: KnowledgeSource[];
  onDelete: (id: number) => Promise<void>;
}

export default function KnowledgeList({ knowledgeSources, onDelete }: KnowledgeListProps) {
  const { toast } = useToast();
  const { t } = useI18n();
  const [selectedSource, setSelectedSource] = useState<KnowledgeSource | null>(null);
  const [showViewDialog, setShowViewDialog] = useState(false);
  
  // Format date for display
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };
  
  // Get icon based on source type
  const getSourceIcon = (type: string) => {
    switch (type) {
      case "file":
        return <File className="h-5 w-5" style={{ color: THEME.secondary }} />;
      case "url":
        return <LinkIcon className="h-5 w-5" style={{ color: THEME.primary }} />;
      case "text":
        return <Type className="h-5 w-5" style={{ color: "#60A860" }} />;
      default:
        return <FileText className="h-5 w-5" style={{ color: THEME.secondary }} />;
    }
  };
  
  // Get source type display name
  const getSourceTypeName = (type: string) => {
    const sourceType = KNOWLEDGE_SOURCE_TYPES.find(t => t.id === type);
    return sourceType ? sourceType.name : type;
  };
  
  // Handle delete source
  const handleDelete = async (id: number) => {
    try {
      await onDelete(id);
      toast({
        title: t('knowledge.sourceDeleted'),
        description: t('knowledge.sourceDeletedDesc'),
      });
    } catch (error) {
      toast({
        title: t('knowledge.error'),
        description: `${t('knowledge.deleteErrorDesc')}: ${error}`,
        variant: "destructive",
      });
    }
  };
  
  // Handle view source content
  const handleViewSource = (source: KnowledgeSource) => {
    setSelectedSource(source);
    setShowViewDialog(true);
  };
  
  // Display preview of content
  const getContentPreview = (content: string, maxLength = 100) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + "...";
  };
  
  // Empty state when no sources
  if (knowledgeSources.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileText className="h-12 w-12 mb-4" style={{ color: THEME.secondary + "80" }} />
          <h3 className="text-lg font-medium mb-2">{t('knowledge.noSources')}</h3>
          <p className="text-sm text-gray-500 text-center max-w-md mb-6">
            {t('knowledge.noSourcesDesc')}
          </p>
          <Button 
            style={{ 
              backgroundColor: THEME.secondary,
              color: "white"
            }}
          >
            {t('knowledge.addFirstSource')}
          </Button>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <div className="space-y-4">
      {knowledgeSources.map((source) => (
        <Card key={source.id} className="w-full overflow-hidden">
          <div className="relative">
            <div
              className="absolute top-0 left-0 right-0 h-1"
              style={{ 
                backgroundColor: source.type === "file" 
                  ? THEME.secondary 
                  : source.type === "url" 
                    ? THEME.primary 
                    : "#90EE90"
              }}
            />
            
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div className="flex space-x-3">
                  <div 
                    className="rounded-full p-2 flex-shrink-0 mt-1"
                    style={{ 
                      backgroundColor: source.type === "file" 
                        ? `${THEME.secondary}20` 
                        : source.type === "url" 
                          ? `${THEME.primary}20` 
                          : "#90EE9020"
                    }}
                  >
                    {getSourceIcon(source.type)}
                  </div>
                  
                  <div className="space-y-1">
                    <CardTitle className="text-base font-semibold">{source.name}</CardTitle>
                    <div className="flex items-center space-x-2">
                      <Badge
                        className="text-xs"
                        style={{ 
                          backgroundColor: source.type === "file" 
                            ? THEME.secondary 
                            : source.type === "url" 
                              ? THEME.primary 
                              : "#90EE90",
                          color: "white"
                        }}
                      >
                        {getSourceTypeName(source.type)}
                      </Badge>
                      
                      <div className="text-xs text-gray-500 flex items-center">
                        <Calendar className="h-3 w-3 mr-1" style={{ color: "#6B7280" }} />
                        {formatDate(source.createdAt)}
                      </div>
                    </div>
                  </div>
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" style={{ color: THEME.primary }} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleViewSource(source)}>
                      <Eye className="mr-2 h-4 w-4" style={{ color: THEME.secondary }} />
                      {t('knowledge.viewContent')}
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleDelete(source.id)}
                      className="text-red-500 focus:text-red-500"
                    >
                      <Trash2 className="mr-2 h-4 w-4" style={{ color: "#EF4444" }} />
                      {t('knowledge.delete')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            
            <CardContent>
              <CardDescription className="text-sm line-clamp-2">
                {source.type === "url" 
                  ? source.content 
                  : source.type === "file" 
                    ? (source.originalFileName || "File content") 
                    : getContentPreview(source.content)
                }
              </CardDescription>
              
              {source.type === "file" && source.originalFileName && (
                <div className="mt-2">
                  <Badge variant="outline" className="text-xs">
                    {source.originalFileName}
                  </Badge>
                </div>
              )}
            </CardContent>
            
            <CardFooter className="flex justify-end pt-0">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => handleViewSource(source)}
                style={{ 
                  borderColor: THEME.secondary,
                  color: THEME.secondary
                }}
              >
                <Eye className="mr-2 h-4 w-4" style={{ color: THEME.secondary }} />
                {t('knowledge.viewDetails')}
              </Button>
            </CardFooter>
          </div>
        </Card>
      ))}
      
      {/* View source content dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>{selectedSource?.name}</DialogTitle>
            <DialogDescription>
              {selectedSource?.type === "url" 
                ? t('knowledge.uploader.url') 
                : selectedSource?.type === "file" 
                  ? `${t('knowledge.uploader.fileSelected')}: ${selectedSource.originalFileName}` 
                  : t('knowledge.uploader.textContent')
              }
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-4 flex-1 overflow-auto">
            {selectedSource?.type === "url" ? (
              <div className="p-4 bg-gray-50 rounded-md">
                <p className="text-sm font-medium mb-2">{t('knowledge.uploader.url')}:</p>
                <a 
                  href={selectedSource.content} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:underline break-all"
                >
                  {selectedSource.content}
                </a>
              </div>
            ) : (
              <pre className="p-4 bg-gray-50 rounded-md text-sm whitespace-pre-wrap max-h-[60vh] overflow-auto">
                {selectedSource?.content}
              </pre>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
