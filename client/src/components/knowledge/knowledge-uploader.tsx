import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/contexts/i18n-context";
import { isElectron } from "@/lib/electron-store";
import { openFileDialog, readFile, getFileBaseName, selectFileInBrowser, readFileAsTextInBrowser, isValidUrl } from "@/lib/file-utils";
import { KNOWLEDGE_SOURCE_TYPES, THEME } from "@/lib/constants";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FileUp, Link as LinkIcon, Type, Upload } from "lucide-react";

interface KnowledgeUploaderProps {
  onUpload: (data: {
    name: string;
    type: "file" | "url" | "text";
    content: string;
    originalFileName?: string;
  }) => Promise<void>;
}

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  type: z.enum(["file", "url", "text"]),
  content: z.string().min(1, { message: "Content is required" }),
  originalFileName: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function KnowledgeUploader({ onUpload }: KnowledgeUploaderProps) {
  const { toast } = useToast();
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<"file" | "url" | "text">("file");
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ name: string, content: string } | null>(null);
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      type: "file",
      content: "",
    },
  });
  
  const handleTabChange = (value: string) => {
    setActiveTab(value as "file" | "url" | "text");
    form.setValue("type", value as "file" | "url" | "text");
    
    // Reset content when changing tabs
    form.setValue("content", "");
    form.setValue("originalFileName", undefined);
    setSelectedFile(null);
  };
  
  const handleSelectFile = async () => {
    try {
      setIsUploading(true);
      
      if (isElectron()) {
        // Use Electron's file dialog
        const filePaths = await openFileDialog({
          title: "Select Knowledge Document",
          filters: [
            { 
              name: "Documents", 
              extensions: ["pdf", "docx", "doc", "txt", "xlsx", "xls", "pptx", "ppt"] 
            }
          ],
          properties: ["openFile"]
        });
        
        if (!filePaths || filePaths.length === 0) {
          setIsUploading(false);
          return;
        }
        
        const filePath = filePaths[0];
        const content = await readFile(filePath);
        const fileName = await getFileBaseName(filePath);
        
        setSelectedFile({ name: fileName, content });
        form.setValue("content", content);
        form.setValue("originalFileName", fileName);
        
        // Suggest a name based on the file name
        if (!form.getValues("name")) {
          form.setValue("name", fileName.split(".")[0]);
        }
      } else {
        // Use browser's file input
        const file = await selectFileInBrowser("application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,text/plain");
        
        if (!file) {
          setIsUploading(false);
          return;
        }
        
        const content = await readFileAsTextInBrowser(file);
        setSelectedFile({ name: file.name, content });
        form.setValue("content", content);
        form.setValue("originalFileName", file.name);
        
        // Suggest a name based on the file name
        if (!form.getValues("name")) {
          form.setValue("name", file.name.split(".")[0]);
        }
      }
      
      toast({
        title: t('knowledge.uploader.fileSelected'),
        description: t('knowledge.uploader.fileSelectedDesc'),
      });
    } catch (error) {
      toast({
        title: t('knowledge.error'),
        description: t('knowledge.uploader.errorLoadFile', { error: String(error) }),
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };
  
  const validateUrl = async () => {
    const url = form.getValues("content");
    if (!isValidUrl(url)) {
      form.setError("content", { 
        type: "manual", 
        message: t('knowledge.uploader.invalidUrl') 
      });
      return;
    }
    
    // Suggest a name based on the URL
    if (!form.getValues("name")) {
      try {
        const urlObj = new URL(url);
        const domainParts = urlObj.hostname.split(".");
        const domain = domainParts.length > 1 ? domainParts[domainParts.length - 2] : domainParts[0];
        form.setValue("name", `${domain} - ${urlObj.pathname.split("/").pop() || "page"}`);
      } catch (e) {
        // Ignore errors in name suggestions
      }
    }
  };
  
  const onSubmit = async (data: FormValues) => {
    try {
      console.log('Submitting knowledge source:', data);
      await onUpload(data);
      
      // Reset form
      form.reset();
      setSelectedFile(null);
      
      toast({
        title: t('knowledge.uploader.sourceAdded'),
        description: t('knowledge.uploader.sourceAddedDesc'),
      });
    } catch (error) {
      console.error('Error uploading knowledge source:', error);
      toast({
        title: t('knowledge.error'),
        description: t('knowledge.uploader.errorAdd', { error: String(error) }),
        variant: "destructive",
      });
    }
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle style={{ color: THEME.secondary }}>{t('knowledge.uploader.title')}</CardTitle>
        <CardDescription>
          {t('knowledge.uploader.desc')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="grid grid-cols-3 mb-6">
            {KNOWLEDGE_SOURCE_TYPES.map(type => (
              <TabsTrigger 
                key={type.id} 
                value={type.id}
                style={activeTab === type.id 
                  ? { backgroundColor: THEME.secondary, color: "white" } 
                  : {}
                }
              >
                {type.name}
              </TabsTrigger>
            ))}
          </TabsList>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('knowledge.uploader.name')}</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder={t('knowledge.uploader.namePlaceholder')} />
                    </FormControl>
                    <FormDescription>
                      {t('knowledge.uploader.nameDesc')}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <TabsContent value="file" className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center">
                  <FileUp className="h-10 w-10 mb-2" style={{ color: THEME.primary }} />
                  <p className="text-sm text-gray-600 mb-2">{t('knowledge.uploader.fileUpload')}</p>
                  <p className="text-xs text-gray-400 mb-4">
                    {t('knowledge.uploader.fileFormats')}
                  </p>
                  <Button 
                    type="button" 
                    onClick={handleSelectFile}
                    disabled={isUploading}
                    style={{ 
                      backgroundColor: THEME.primary,
                      color: "white"
                    }}
                  >
                    <Upload className="mr-2 h-4 w-4" style={{ color: "white" }} />
                    {isUploading ? t('knowledge.uploader.uploading') : t('knowledge.uploader.selectFile')}
                  </Button>
                </div>
                
                {selectedFile && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="font-medium">{t('knowledge.uploader.selectedFile')}</p>
                    <p className="text-sm text-gray-600">{selectedFile.name}</p>
                  </div>
                )}
                
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem className="hidden">
                      <FormControl>
                        <Input {...field} type="hidden" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>
              
              <TabsContent value="url" className="space-y-4">
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('knowledge.uploader.url')}</FormLabel>
                      <FormControl>
                        <div className="flex space-x-2">
                          <Input 
                            {...field} 
                            placeholder={t('knowledge.uploader.urlPlaceholder')} 
                            type="url"
                            className="flex-1"
                          />
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={validateUrl}
                            style={{ 
                              borderColor: THEME.secondary,
                              color: THEME.secondary
                            }}
                          >
                            <LinkIcon className="mr-2 h-4 w-4" style={{ color: THEME.secondary }} />
                            {t('knowledge.uploader.validate')}
                          </Button>
                        </div>
                      </FormControl>
                      <FormDescription>
                        {t('knowledge.uploader.urlDesc')}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>
              
              <TabsContent value="text" className="space-y-4">
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('knowledge.uploader.textContent')}</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          placeholder={t('knowledge.uploader.textPlaceholder')} 
                          rows={10}
                        />
                      </FormControl>
                      <FormDescription>
                        {t('knowledge.uploader.textDesc')}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>
              
              <div className="flex justify-end">
                <Button 
                  type="submit"
                  disabled={
                    (activeTab === "file" && !selectedFile) || 
                    form.formState.isSubmitting
                  }
                  style={{ 
                    backgroundColor: THEME.secondary,
                    color: "white"
                  }}
                >
                  {t('knowledge.uploader.addToKnowledge')}
                </Button>
              </div>
            </form>
          </Form>
        </Tabs>
      </CardContent>
    </Card>
  );
}
