import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/contexts/i18n-context";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Slider } from "@/components/ui/slider";
import { DEPARTMENTS, THEME } from "@/lib/constants";
import { DEPARTMENT_SYSTEM_PROMPTS, VOICE_TONE_PRESETS } from "@/lib/openai";
import { Agent } from "@shared/schema";
import * as Icons from "lucide-react";

interface AgentCreatorProps {
  onSubmit: (data: Omit<Agent, "id" | "createdAt">) => Promise<void>;
  initialData?: Partial<Agent>;
  isEditing?: boolean;
}

// Create list of available icons
const availableIcons = [
  "Cpu", "Bot", "Brain", "Sparkles", "Bot", "Lightbulb", "BarChart", "Users", 
  "FileText", "Mail", "Search", "Target", "CheckSquare", "AlertTriangle", 
  "List", "Grid", "Type", "Eye", "File", "FilePlus", "Activity", "PieChart", 
  "TrendingDown", "Calendar", "CheckCircle", "MessageSquare", "Star", "Filter"
];

// Create form schema
const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  description: z.string().min(10, { message: "Description must be at least 10 characters" }),
  department: z.string(),
  icon: z.string(),
  systemPrompt: z.string().min(10, { message: "System prompt must be at least 10 characters" }),
  settings: z.object({
    temperature: z.number().min(0).max(1),
    tone: z.string(),
    formality: z.string(),
    style: z.string(),
  }),
  isPrebuilt: z.boolean().default(false),
});

export default function AgentCreator({ onSubmit, initialData, isEditing = false }: AgentCreatorProps) {
  const { toast } = useToast();
  const { t } = useI18n();
  const [currentTab, setCurrentTab] = useState("basic");
  
  // Create tabs for agent creation process
  const TABS = [
    { id: "basic", label: t('createAgent.basicInfo') },
    { id: "prompt", label: t('createAgent.systemPrompt') },
    { id: "settings", label: t('createAgent.settings') },
    { id: "review", label: t('createAgent.review') }
  ];
  
  // Get default system prompt based on selected department
  const getDepartmentPrompt = (departmentId: string) => {
    return DEPARTMENT_SYSTEM_PROMPTS[departmentId as keyof typeof DEPARTMENT_SYSTEM_PROMPTS] || "";
  };
  
  // Form configuration
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialData?.name || "",
      description: initialData?.description || "",
      department: initialData?.department || "sales",
      icon: initialData?.icon || "Cpu",
      systemPrompt: initialData?.systemPrompt || getDepartmentPrompt("sales"),
      settings: initialData?.settings || {
        temperature: 0.7,
        tone: "professional",
        formality: "formal",
        style: "concise",
      },
      isPrebuilt: initialData?.isPrebuilt || false,
    },
  });
  
  // Watch for department changes to update system prompt
  const watchDepartment = form.watch("department");
  
  // Handle department change
  const handleDepartmentChange = (department: string) => {
    // Only update the system prompt if it's empty or matches a default one
    const currentPrompt = form.getValues("systemPrompt");
    const isDefaultPrompt = Object.values(DEPARTMENT_SYSTEM_PROMPTS).some(
      prompt => currentPrompt === prompt
    );
    
    if (!currentPrompt || isDefaultPrompt) {
      form.setValue("systemPrompt", getDepartmentPrompt(department));
    }
  };
  
  // Handle form submission
  const handleFormSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      await onSubmit(data as Omit<Agent, "id" | "createdAt">);
      toast({
        title: isEditing ? t('createAgent.agentUpdated') : t('createAgent.agentCreated'),
        description: isEditing 
          ? t('createAgent.agentUpdatedDesc')
          : t('createAgent.agentCreatedDesc'),
      });
    } catch (error) {
      toast({
        title: t('createAgent.errorTitle'),
        description: t('createAgent.errorCreateDesc', { error: String(error) }),
        variant: "destructive",
      });
    }
  };
  
  // Navigation between tabs
  const goToNextTab = () => {
    const currentIndex = TABS.findIndex(tab => tab.id === currentTab);
    if (currentIndex < TABS.length - 1) {
      setCurrentTab(TABS[currentIndex + 1].id);
    }
  };
  
  const goToPreviousTab = () => {
    const currentIndex = TABS.findIndex(tab => tab.id === currentTab);
    if (currentIndex > 0) {
      setCurrentTab(TABS[currentIndex - 1].id);
    }
  };
  
  // Voice tone presets
  const handleVoiceTonePresetChange = (preset: string) => {
    const selectedPreset = VOICE_TONE_PRESETS.find(p => 
      `${p.tone}-${p.formality}-${p.style}` === preset
    );
    
    if (selectedPreset) {
      form.setValue("settings.tone", selectedPreset.tone);
      form.setValue("settings.formality", selectedPreset.formality);
      form.setValue("settings.style", selectedPreset.style);
    }
  };
  
  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <Tabs value={currentTab} onValueChange={setCurrentTab}>
          <TabsList className="grid grid-cols-4 mb-6">
            {TABS.map(tab => (
              <TabsTrigger 
                key={tab.id} 
                value={tab.id}
                style={currentTab === tab.id 
                  ? { backgroundColor: THEME.secondary, color: "white" } 
                  : {}
                }
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)}>
              <TabsContent value="basic" className="space-y-6">
                <h2 className="text-xl font-semibold" style={{ color: THEME.secondary }}>
                  {t('createAgent.basicInfo')}
                </h2>
                
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('createAgent.agentName')}</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder={t('createAgent.agentNamePlaceholder')} />
                      </FormControl>
                      <FormDescription>
                        {t('createAgent.agentNameDesc')}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('createAgent.description')}</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          placeholder={t('createAgent.descriptionPlaceholder')} 
                          rows={3}
                        />
                      </FormControl>
                      <FormDescription>
                        {t('createAgent.descriptionDesc')}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="department"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('createAgent.department')}</FormLabel>
                        <Select 
                          onValueChange={(value) => {
                            field.onChange(value);
                            handleDepartmentChange(value);
                          }} 
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t('createAgent.department')} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {DEPARTMENTS.map((department) => (
                              <SelectItem key={department.id} value={department.id}>
                                {department.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          {t('createAgent.departmentDesc')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="icon"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('createAgent.icon')}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t('createAgent.selectIcon')} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="max-h-56">
                            <div className="grid grid-cols-4 gap-2 p-2">
                              {availableIcons.map((iconName) => {
                                const IconComponent = Icons[iconName as keyof typeof Icons] as React.FC<{ className?: string }>;
                                return (
                                  <div 
                                    key={iconName}
                                    className="flex flex-col items-center justify-center p-2 rounded-md cursor-pointer hover:bg-gray-100"
                                    onClick={() => field.onChange(iconName)}
                                    style={field.value === iconName 
                                      ? { backgroundColor: `${THEME.primary}20` } 
                                      : {}
                                    }
                                  >
                                    <IconComponent className="h-6 w-6" />
                                    <span className="text-xs mt-1 text-center">{iconName}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          {t('createAgent.iconDesc')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="flex justify-end">
                  <Button 
                    type="button" 
                    onClick={goToNextTab}
                    style={{ 
                      backgroundColor: THEME.secondary,
                      color: "white"
                    }}
                  >
                    {t('createAgent.next')}
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="prompt" className="space-y-6">
                <h2 className="text-xl font-semibold" style={{ color: THEME.secondary }}>
                  {t('createAgent.systemPrompt')}
                </h2>
                
                <p className="text-sm text-gray-600">
                  {t('createAgent.systemPromptDesc')}
                </p>
                
                <FormField
                  control={form.control}
                  name="systemPrompt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('createAgent.systemPrompt')}</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          className="font-mono text-sm"
                          rows={15}
                        />
                      </FormControl>
                      <FormDescription>
                        {t('createAgent.systemPromptEditDesc')}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-between">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={goToPreviousTab}
                  >
                    {t('createAgent.back')}
                  </Button>
                  <Button 
                    type="button" 
                    onClick={goToNextTab}
                    style={{ 
                      backgroundColor: THEME.secondary,
                      color: "white"
                    }}
                  >
                    {t('createAgent.next')}
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="settings" className="space-y-6">
                <h2 className="text-xl font-semibold" style={{ color: THEME.secondary }}>
                  {t('createAgent.settings')}
                </h2>
                
                <FormField
                  control={form.control}
                  name="settings.temperature"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('createAgent.temperature')}: {field.value.toFixed(1)}</FormLabel>
                      <FormControl>
                        <Slider
                          min={0}
                          max={1}
                          step={0.1}
                          value={[field.value]}
                          onValueChange={(value) => field.onChange(value[0])}
                        />
                      </FormControl>
                      <FormDescription className="flex justify-between">
                        <span>{t('createAgent.morePredictable')}</span>
                        <span>{t('createAgent.moreCreative')}</span>
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="space-y-4">
                  <Label>{t('createAgent.voiceTonePresets')}</Label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {VOICE_TONE_PRESETS.map((preset) => {
                      const presetValue = `${preset.tone}-${preset.formality}-${preset.style}`;
                      const currentSettings = form.getValues("settings");
                      const isSelected = currentSettings.tone === preset.tone &&
                                        currentSettings.formality === preset.formality &&
                                        currentSettings.style === preset.style;
                      
                      return (
                        <div
                          key={presetValue}
                          className={`border rounded-md p-3 cursor-pointer transition-all ${
                            isSelected ? "border-blue-500 bg-blue-50" : "hover:border-gray-400"
                          }`}
                          onClick={() => handleVoiceTonePresetChange(presetValue)}
                          style={isSelected 
                            ? { 
                                borderColor: THEME.secondary, 
                                backgroundColor: `${THEME.secondary}10`
                              } 
                            : {}
                          }
                        >
                          <div className="font-medium capitalize">{preset.tone}</div>
                          <div className="text-xs text-gray-500">
                            {preset.formality}, {preset.style}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FormField
                    control={form.control}
                    name="settings.tone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('createAgent.tone')}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t('createAgent.selectTone')} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="professional">{t('createAgent.toneProfessional')}</SelectItem>
                            <SelectItem value="friendly">{t('createAgent.toneFriendly')}</SelectItem>
                            <SelectItem value="technical">{t('createAgent.toneTechnical')}</SelectItem>
                            <SelectItem value="supportive">{t('createAgent.toneSupportive')}</SelectItem>
                            <SelectItem value="authoritative">{t('createAgent.toneAuthoritative')}</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="settings.formality"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('createAgent.formality')}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t('createAgent.selectFormality')} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="formal">{t('createAgent.formalityFormal')}</SelectItem>
                            <SelectItem value="semi-formal">{t('createAgent.formalitySemiFormal')}</SelectItem>
                            <SelectItem value="casual">{t('createAgent.formalityCasual')}</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="settings.style"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('createAgent.style')}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t('createAgent.selectStyle')} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="concise">{t('createAgent.styleConcise')}</SelectItem>
                            <SelectItem value="detailed">{t('createAgent.styleDetailed')}</SelectItem>
                            <SelectItem value="conversational">{t('createAgent.styleConversational')}</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="flex justify-between">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={goToPreviousTab}
                  >
                    {t('createAgent.back')}
                  </Button>
                  <Button 
                    type="button" 
                    onClick={goToNextTab}
                    style={{ 
                      backgroundColor: THEME.secondary,
                      color: "white"
                    }}
                  >
                    {t('createAgent.next')}
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="review" className="space-y-6">
                <h2 className="text-xl font-semibold" style={{ color: THEME.secondary }}>
                  {t('createAgent.reviewAgent')}
                </h2>
                
                <div className="space-y-6 border rounded-lg p-4 bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-medium text-sm">{t('createAgent.agentName')}</h3>
                      <p>{form.getValues("name")}</p>
                    </div>
                    
                    <div>
                      <h3 className="font-medium text-sm">{t('createAgent.department')}</h3>
                      <p>
                        {DEPARTMENTS.find(d => d.id === form.getValues("department"))?.name || 
                          form.getValues("department")}
                      </p>
                    </div>
                    
                    <div className="md:col-span-2">
                      <h3 className="font-medium text-sm">{t('createAgent.description')}</h3>
                      <p className="text-sm">{form.getValues("description")}</p>
                    </div>
                    
                    <div>
                      <h3 className="font-medium text-sm">{t('createAgent.temperature')}</h3>
                      <p>{form.getValues("settings.temperature").toFixed(1)}</p>
                    </div>
                    
                    <div>
                      <h3 className="font-medium text-sm">{t('createAgent.voiceTone')}</h3>
                      <p className="capitalize">
                        {form.getValues("settings.tone")}, {form.getValues("settings.formality")}, {form.getValues("settings.style")}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium text-sm">{t('createAgent.systemPrompt')}</h3>
                    <pre className="text-xs bg-gray-100 p-3 rounded-md mt-1 overflow-auto max-h-40">
                      {form.getValues("systemPrompt")}
                    </pre>
                  </div>
                </div>
                
                <div className="flex justify-between">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={goToPreviousTab}
                  >
                    {t('createAgent.back')}
                  </Button>
                  <Button 
                    type="submit"
                    style={{ 
                      backgroundColor: THEME.primary,
                      color: "white"
                    }}
                  >
                    {isEditing ? t('createAgent.updateAgent') : t('createAgent.createAgent')}
                  </Button>
                </div>
              </TabsContent>
            </form>
          </Form>
        </Tabs>
      </CardContent>
    </Card>
  );
}
