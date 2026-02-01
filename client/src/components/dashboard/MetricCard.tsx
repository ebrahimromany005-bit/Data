import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
  className?: string;
  delay?: number;
}

export function MetricCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon,
  className,
  delay = 0 
}: MetricCardProps) {
  return (
    <div 
      className={cn("metric-card animate-in fade-in slide-in-from-bottom-4 fill-mode-backwards", className)}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
          <h3 className="text-3xl font-bold font-display tracking-tight text-foreground">{value}</h3>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-2 font-medium">{subtitle}</p>
          )}
        </div>
        <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary ring-1 ring-primary/10">
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
