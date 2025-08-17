import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { createAgent } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { THEME } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";
import AgentCreator from "@/components/agent/agent-creator";
import { Agent } from "@shared/schema";
import { useI18n } from "@/contexts/i18n-context";

export default function CreateAgent() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { t } = useI18n();
  
  // Create agent mutation
  const createMutation = useMutation({
    mutationFn: createAgent,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/agents'] });
      // Navigate to the agent list page
      setLocation("/agents");
    },
    onError: (error) => {
      toast({
        title: t('createAgent.errorTitle'),
        description: t('createAgent.errorCreateDesc', { error: String(error) }),
        variant: "destructive",
      });
    }
  });
  
  // Handle form submission
  const handleSubmit = async (data: Omit<Agent, "id" | "createdAt">) => {
    await createMutation.mutateAsync(data);
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" style={{ color: THEME.secondary }}>
          {t('createAgent.title')}
        </h1>
        <p className="text-gray-500 mt-1">
          {t('createAgent.subtitle')}
        </p>
      </div>
      
      <AgentCreator onSubmit={handleSubmit} />
    </div>
  );
}
