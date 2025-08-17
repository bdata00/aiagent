import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { THEME, DEPARTMENTS } from "@/lib/constants";
import { Agent as AgentType } from "@shared/schema";
import { MessageSquare, Edit, Trash2, MoreVertical } from "lucide-react";
import * as Icons from "lucide-react";
import { useI18n } from "@/contexts/i18n-context";

interface AgentCardProps {
  agent: AgentType;
  onDelete?: (id: number) => void;
  onEdit?: (agent: AgentType) => void;
}

export default function AgentCard({ agent, onDelete, onEdit }: AgentCardProps) {
  const { t } = useI18n();
  
  // Find the department configuration for this agent
  const department = DEPARTMENTS.find(d => d.id === agent.department);
  
  // Get the icon component
  const IconComponent = agent.icon in Icons 
    ? Icons[agent.icon as keyof typeof Icons] as React.FC<{ className?: string }>
    : Icons.Cpu;
    
  // Get department color, process it if needed
  const deptColor = department ? department.color.replace('bg-', '') : THEME.secondary;
  
  return (
    <Card className="transition-all duration-200 hover:shadow-md overflow-hidden">
      <div className="relative">
        <div
          className="absolute top-0 left-0 right-0 h-1"
          style={{ backgroundColor: department ? department.color : THEME.secondary }}
        />
        
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <div className="flex space-x-3">
              <div 
                className="rounded-full p-2 flex-shrink-0 mt-1"
                style={{ backgroundColor: `${department ? department.color : THEME.secondary}20` }}
              >
                <IconComponent 
                  className="h-5 w-5" 
                  style={{ color: deptColor }} 
                />
              </div>
              
              <div className="space-y-1.5">
                <CardTitle className="text-base font-semibold">{agent.name}</CardTitle>
                <div className="flex items-center space-x-2">
                  <Badge
                    className="text-xs"
                    style={{ 
                      backgroundColor: department ? department.color : THEME.secondary,
                      color: "white"
                    }}
                  >
                    {department?.name || agent.department}
                  </Badge>
                  
                  {agent.isPrebuilt && (
                    <Badge
                      variant="outline"
                      className="text-xs"
                      style={{ 
                        borderColor: THEME.primary,
                        color: THEME.primary
                      }}
                    >
                      {t('agent.prebuilt')}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            
            {(onDelete || onEdit) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" style={{ color: THEME.secondary }} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {onEdit && (
                    <DropdownMenuItem onClick={() => onEdit(agent)}>
                      <Edit className="mr-2 h-4 w-4" style={{ color: THEME.primary }} />
                      {t('agent.edit')}
                    </DropdownMenuItem>
                  )}
                  {onDelete && (
                    <DropdownMenuItem 
                      onClick={() => onDelete(agent.id)}
                      className="text-red-500 focus:text-red-500"
                    >
                      <Trash2 className="mr-2 h-4 w-4" style={{ color: "#ef4444" }} />
                      {t('agent.delete')}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardHeader>
        
        <CardContent>
          <CardDescription className="text-sm line-clamp-3">
            {agent.description}
          </CardDescription>
        </CardContent>
        
        <CardFooter className="flex justify-between pt-0">
          <Link href={`/chat/${agent.id}`}>
            <Button 
              style={{ 
                backgroundColor: THEME.secondary,
                color: "white"
              }}
            >
              <MessageSquare className="mr-2 h-4 w-4" style={{ color: "white" }} />
              {t('agent.chat')}
            </Button>
          </Link>
        </CardFooter>
      </div>
    </Card>
  );
}
