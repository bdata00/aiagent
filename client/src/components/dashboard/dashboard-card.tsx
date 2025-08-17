import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Cpu, ArrowRight } from "lucide-react";
import { THEME } from "@/lib/constants";

interface DashboardCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  badge?: string;
  className?: string;
  onClick?: () => void;
  linkUrl?: string;
  linkText?: string;
}

export default function DashboardCard({
  title,
  description,
  icon,
  color,
  badge,
  className,
  onClick,
  linkUrl,
  linkText
}: DashboardCardProps) {
  return (
    <Card 
      className={cn(
        "transition-all duration-200 hover:shadow-md cursor-pointer overflow-hidden",
        className
      )}
      onClick={onClick}
    >
      <div className="relative">
        <div
          className="absolute top-0 left-0 right-0 h-1"
          style={{ backgroundColor: color }}
        />
        
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="flex flex-col space-y-1.5">
            <CardTitle className="text-lg font-semibold">{title}</CardTitle>
            {badge && (
              <Badge
                className="w-fit"
                style={{ 
                  backgroundColor: "#FFA07A",
                  color: "white"
                }}
              >
                {badge}
              </Badge>
            )}
          </div>
          <div 
            className="rounded-full p-2"
            style={{ backgroundColor: `${color}20` }}
          >
            {icon || <Cpu className="h-5 w-5" style={{ color }} />}
          </div>
        </CardHeader>
        
        <CardContent>
          <CardDescription className="text-sm mt-2 line-clamp-3">
            {description}
          </CardDescription>
        </CardContent>
        
        {linkUrl && (
          <CardFooter className="pt-0">
            <Link href={linkUrl}>
              <Button
                variant="ghost"
                className="p-0 h-auto"
                style={{ color: THEME.secondary }}
              >
                {linkText || "View Details"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardFooter>
        )}
      </div>
    </Card>
  );
}
