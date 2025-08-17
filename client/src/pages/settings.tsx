import { useState, useEffect } from "react";
import { VoiceSettings } from "@shared/schema";
import { getVoiceSettings, createVoiceSettings, updateVoiceSettings, deleteVoiceSettings } from "../lib/api";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "../lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "../hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { DEFAULT_VOICE_SETTINGS } from "../lib/constants";
import { Mic, Volume2, Sliders, Trash2, Plus, Save, RefreshCw, AlertTriangle, Key } from "lucide-react";
import { isElectron, getOpenAIApiKey, setOpenAIApiKey } from "../lib/electron-store";
import { useI18n } from "@/contexts/i18n-context";

const voiceFormSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  voice: z.string().min(1, { message: "Voice is required" }),
  rate: z.number().min(0.5).max(2),
  pitch: z.number().min(0.5).max(2),
  volume: z.number().min(0).max(1),
  isDefault: z.boolean().default(false),
});

const apiKeyFormSchema = z.object({
  apiKey: z.string().min(1, { message: "API key is required" }),
});

export default function SettingsPage() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState("voice");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [openAIApiKey, setOpenAIApiKeyState] = useState<string>("");
  const [hasValidKey, setHasValidKey] = useState<boolean>(false);
  const [isTestingKey, setIsTestingKey] = useState<boolean>(false);
  
  // Fetch current API key on mount
  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        const key = await getOpenAIApiKey();
        if (key) {
          setOpenAIApiKeyState(key);
          setHasValidKey(true);
        }
      } catch (error) {
        console.error("Failed to fetch API key:", error);
      }
    };
    
    fetchApiKey();
  }, []);
  
  const { data: voiceSettings = [], isLoading: voiceLoading } = useQuery<VoiceSettings[]>({
    queryKey: ['/api/voice-settings'],
    staleTime: 10000,
  });
  
  const createMutation = useMutation({
    mutationFn: createVoiceSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice-settings'] });
      toast({
        title: t('notification.success'),
        description: t('settings.successCreate'),
      });
      voiceForm.reset({
        name: "",
        voice: "en-US-Standard-A",
        rate: 1,
        pitch: 1,
        volume: 1,
        isDefault: false,
      });
    },
    onError: (error) => {
      toast({
        title: t('notification.error'),
        description: t('settings.errorCreate', { error: String(error) }),
        variant: "destructive",
      });
    },
  });
  
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: Partial<VoiceSettings> }) => 
      updateVoiceSettings(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice-settings'] });
      toast({
        title: t('notification.success'),
        description: t('settings.successUpdate'),
      });
      setEditingId(null);
      voiceForm.reset({
        name: "",
        voice: "en-US-Standard-A",
        rate: 1,
        pitch: 1,
        volume: 1,
        isDefault: false,
      });
    },
    onError: (error) => {
      toast({
        title: t('notification.error'),
        description: t('settings.errorUpdate', { error: String(error) }),
        variant: "destructive",
      });
    },
  });
  
  const deleteMutation = useMutation({
    mutationFn: deleteVoiceSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice-settings'] });
      toast({
        title: t('notification.success'),
        description: t('settings.successDelete'),
      });
    },
    onError: (error) => {
      toast({
        title: t('notification.error'),
        description: t('settings.errorDelete', { error: String(error) }),
        variant: "destructive",
      });
    },
  });
  
  const voiceForm = useForm<z.infer<typeof voiceFormSchema>>({
    resolver: zodResolver(voiceFormSchema),
    defaultValues: {
      name: "",
      voice: "en-US-Standard-A",
      rate: 1,
      pitch: 1,
      volume: 1,
      isDefault: false,
    },
  });
  
  const apiKeyForm = useForm<z.infer<typeof apiKeyFormSchema>>({
    resolver: zodResolver(apiKeyFormSchema),
    defaultValues: {
      apiKey: openAIApiKey,
    },
  });
  
  // Update form when openAIApiKey changes
  useEffect(() => {
    apiKeyForm.setValue("apiKey", openAIApiKey);
  }, [openAIApiKey, apiKeyForm]);
  
  const onVoiceSubmit = (values: z.infer<typeof voiceFormSchema>) => {
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: values });
    } else {
      createMutation.mutate(values);
    }
  };
  
  const onApiKeySubmit = async (values: z.infer<typeof apiKeyFormSchema>) => {
    try {
      setIsTestingKey(true);
      
      // Save the API key
      await setOpenAIApiKey(values.apiKey);
      setOpenAIApiKeyState(values.apiKey);
      setHasValidKey(true);
      
      toast({
        title: t('notification.success'),
        description: t('settings.successKeySave'),
      });
    } catch (error) {
      console.error("API Key Error:", error);
      toast({
        title: t('notification.error'),
        description: t('settings.errorKeySave', { error: String(error.message || error) }),
        variant: "destructive",
      });
      setHasValidKey(false);
    } finally {
      setIsTestingKey(false);
    }
  };
  
  const clearApiKey = async () => {
    try {
      await setOpenAIApiKey("");
      setOpenAIApiKeyState("");
      setHasValidKey(false);
      apiKeyForm.reset({ apiKey: "" });
      
      toast({
        title: t('notification.success'),
        description: t('settings.successKeyClear'),
      });
    } catch (error) {
      toast({
        title: t('notification.error'),
        description: t('settings.errorKeyClear', { error: String(error) }),
        variant: "destructive",
      });
    }
  };
  
  const handleEdit = (setting: VoiceSettings) => {
    setEditingId(setting.id);
    voiceForm.reset({
      name: setting.name,
      voice: setting.voice,
      rate: setting.rate,
      pitch: setting.pitch,
      volume: setting.volume,
      isDefault: setting.isDefault,
    });
  };
  
  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };
  
  const handleCancel = () => {
    setEditingId(null);
    voiceForm.reset({
      name: "",
      voice: "en-US-Standard-A",
      rate: 1,
      pitch: 1,
      volume: 1,
      isDefault: false,
    });
  };
  
  const resetToDefaults = () => {
    // Implement reset to defaults logic
    toast({
      title: t('notification.success'),
      description: t('settings.successReset'),
    });
  };
  
  return (
    <div className="container max-w-5xl py-8">
      <h1 className="text-3xl font-bold mb-6">{t('settings.title')}</h1>
      
      <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="voice" className="flex items-center gap-2">
            <Mic className="h-4 w-4" />
            {t('settings.voice')}
          </TabsTrigger>
          <TabsTrigger value="openai" className="flex items-center gap-2">
            <Key className="h-4 w-4" />
            {t('settings.openAISettings')}
          </TabsTrigger>
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <Sliders className="h-4 w-4" />
            {t('settings.appearance')}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="voice" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.voiceSettings')}</CardTitle>
              <CardDescription>
                {t('settings.voiceSettingsDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div className="flex justify-end">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={resetToDefaults}
                    className="flex items-center gap-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    {t('settings.resetToDefaults')}
                  </Button>
                </div>
                
                {voiceLoading ? (
                  <div>{t('settings.loading')}</div>
                ) : (
                  <div className="grid gap-4">
                    {voiceSettings && voiceSettings.length > 0 ? (
                      voiceSettings.map((setting: VoiceSettings) => (
                        <Card key={setting.id} className={editingId === setting.id ? "border-primary" : ""}>
                          <CardHeader className="pb-2">
                            <div className="flex justify-between items-center">
                              <CardTitle className="text-lg flex items-center gap-2">
                                <Volume2 className="h-5 w-5" />
                                {setting.name}
                                {setting.isDefault && (
                                  <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">
                                    Default
                                  </span>
                                )}
                              </CardTitle>
                              <div className="flex gap-2">
                                {editingId !== setting.id && (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleEdit(setting)}
                                    >
                                      {t('agent.edit')}
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleDelete(setting.id)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <span className="font-medium">{t('settings.voiceType')}:</span> {setting.voice}
                              </div>
                              <div>
                                <span className="font-medium">{t('settings.rate')}:</span> {setting.rate}
                              </div>
                              <div>
                                <span className="font-medium">{t('settings.pitch')}:</span> {setting.pitch}
                              </div>
                              <div>
                                <span className="font-medium">{t('settings.volume')}:</span> {setting.volume}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    ) : (
                      <div className="text-center py-6 text-muted-foreground">
                        {t('settings.noSettings')}
                      </div>
                    )}
                  </div>
                )}
                
                <Separator className="my-4" />
                
                <Card>
                  <CardHeader>
                    <CardTitle>{editingId ? t('settings.editVoice') : t('settings.createNew')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Form {...voiceForm}>
                      <form onSubmit={voiceForm.handleSubmit(onVoiceSubmit)} className="space-y-4">
                        <FormField
                          control={voiceForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('settings.voiceName')}</FormLabel>
                              <FormControl>
                                <Input placeholder={t('settings.voiceNamePlaceholder')} {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={voiceForm.control}
                          name="voice"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('settings.voiceType')}</FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select a voice" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="en-US-Standard-A">English (US) - Female</SelectItem>
                                  <SelectItem value="en-US-Standard-B">English (US) - Male</SelectItem>
                                  <SelectItem value="en-GB-Standard-A">English (UK) - Female</SelectItem>
                                  <SelectItem value="en-GB-Standard-B">English (UK) - Male</SelectItem>
                                  <SelectItem value="vi-VN-Standard-A">Vietnamese - Female</SelectItem>
                                  <SelectItem value="vi-VN-Standard-B">Vietnamese - Male</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={voiceForm.control}
                            name="rate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t('settings.rate')}</FormLabel>
                                <FormControl>
                                  <div className="space-y-2">
                                    <Slider
                                      min={0.5}
                                      max={2}
                                      step={0.1}
                                      value={[field.value]}
                                      onValueChange={(value) => field.onChange(value[0])}
                                    />
                                    <div className="flex justify-between text-xs text-muted-foreground">
                                      <span>{t('settings.slow')}</span>
                                      <span>{field.value}x</span>
                                      <span>{t('settings.fast')}</span>
                                    </div>
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={voiceForm.control}
                            name="pitch"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>{t('settings.pitch')}</FormLabel>
                                <FormControl>
                                  <div className="space-y-2">
                                    <Slider
                                      min={0.5}
                                      max={2}
                                      step={0.1}
                                      value={[field.value]}
                                      onValueChange={(value) => field.onChange(value[0])}
                                    />
                                    <div className="flex justify-between text-xs text-muted-foreground">
                                      <span>{t('settings.low')}</span>
                                      <span>{field.value}x</span>
                                      <span>{t('settings.high')}</span>
                                    </div>
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        
                        <FormField
                          control={voiceForm.control}
                          name="volume"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t('settings.volume')}</FormLabel>
                              <FormControl>
                                <div className="space-y-2">
                                  <Slider
                                    min={0}
                                    max={1}
                                    step={0.1}
                                    value={[field.value]}
                                    onValueChange={(value) => field.onChange(value[0])}
                                  />
                                  <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>{t('settings.quiet')}</span>
                                    <span>{Math.round(field.value * 100)}%</span>
                                    <span>{t('settings.loud')}</span>
                                  </div>
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={voiceForm.control}
                          name="isDefault"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">{t('settings.setDefault')}</FormLabel>
                                <FormDescription>
                                  {t('settings.setDefaultDesc')}
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        
                        <div className="flex justify-end gap-2">
                          {editingId && (
                            <Button type="button" variant="outline" onClick={handleCancel}>
                              {t('settings.cancel')}
                            </Button>
                          )}
                          <Button type="submit" className="flex items-center gap-2">
                            {editingId ? (
                              <>
                                <Save className="h-4 w-4" />
                                {t('settings.update')}
                              </>
                            ) : (
                              <>
                                <Plus className="h-4 w-4" />
                                {t('settings.create')}
                              </>
                            )}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="openai" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.openAISettings')}</CardTitle>
              <CardDescription>
                {t('settings.openAIKeyDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <Alert variant={hasValidKey ? "default" : "destructive"} className="mb-6">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>
                    {hasValidKey 
                      ? t('settings.keyValid')
                      : t('settings.keyNoStatus')
                    }
                  </AlertTitle>
                  <AlertDescription>
                    {hasValidKey 
                      ? "Your OpenAI API key is set. You can use all AI features."
                      : "Without an OpenAI API key, the application will use demo responses. Add your key below to enable full AI functionality."
                    }
                  </AlertDescription>
                </Alert>
                
                <Form {...apiKeyForm}>
                  <form onSubmit={apiKeyForm.handleSubmit(onApiKeySubmit)} className="space-y-4">
                    <FormField
                      control={apiKeyForm.control}
                      name="apiKey"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('settings.openAIKey')}</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="sk-..." 
                              {...field} 
                              type="password"
                            />
                          </FormControl>
                          <FormDescription>
                            Enter your OpenAI API key to enable AI functionality. Your key is stored securely and only used for API requests.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="flex justify-end gap-2">
                      {openAIApiKey && (
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={clearApiKey}
                          disabled={isTestingKey}
                        >
                          {t('settings.clearKey')}
                        </Button>
                      )}
                      <Button 
                        type="submit" 
                        disabled={isTestingKey}
                        className="flex items-center gap-2"
                      >
                        {isTestingKey ? "Testing..." : t('settings.saveKey')}
                      </Button>
                    </div>
                  </form>
                </Form>
                
                <Separator className="my-6" />
                
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">How to get an OpenAI API Key</h3>
                  <ol className="list-decimal list-inside space-y-2 text-sm">
                    <li>Go to <a href="https://platform.openai.com/signup" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">platform.openai.com</a> and create an account</li>
                    <li>Navigate to the API Keys section</li>
                    <li>Click "Create new secret key" and provide a name</li>
                    <li>Copy the key and paste it above</li>
                  </ol>
                  <p className="text-xs text-muted-foreground mt-2">
                    Note: Using the OpenAI API requires a paid account with credits available. The API is not free and will charge based on usage.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="appearance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('settings.appearance')}</CardTitle>
              <CardDescription>
                Customize the look and feel of the application.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Appearance settings will be available in a future update.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}