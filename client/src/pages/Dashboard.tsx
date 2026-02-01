import { useDemographicAnalysis } from "@/hooks/use-demographics";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { RaceDistributionChart, EducationWealthChart } from "@/components/dashboard/Charts";
import { 
  Users, 
  GraduationCap, 
  Briefcase, 
  Globe, 
  Clock, 
  User,
  TrendingUp,
  AlertCircle
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

export default function Dashboard() {
  const { data, isLoading, error } = useDemographicAnalysis();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="p-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            Failed to load analysis data. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header Section */}
      <div>
        <h1 className="text-3xl md:text-4xl mb-2">Demographic Overview</h1>
        <p className="text-muted-foreground text-lg max-w-2xl">
          Comprehensive analysis of census data exploring correlations between education, occupation, and income levels.
        </p>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Total Records" 
          value={data.totalCount.toLocaleString()} 
          subtitle="Unique census entries processed"
          icon={Users}
          delay={100}
        />
        <MetricCard 
          title="Avg. Age (Men)" 
          value={data.averageAgeMen.toFixed(1)} 
          subtitle="Years old"
          icon={User}
          delay={200}
        />
        <MetricCard 
          title="Bachelors Degree" 
          value={`${data.percentageBachelors.toFixed(1)}%`}
          subtitle="Of total population"
          icon={GraduationCap}
          delay={300}
        />
        <MetricCard 
          title="Min Work Hours" 
          value={data.minWorkHours} 
          subtitle="Hours/week (Minimum)"
          icon={Clock}
          delay={400}
        />
      </div>

      {/* Main Analysis Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Race Distribution - Takes up 2 columns */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-border shadow-sm">
          <div className="mb-6">
            <h3 className="text-xl font-bold mb-1">Demographic Distribution</h3>
            <p className="text-sm text-muted-foreground">Breakdown of population by race category</p>
          </div>
          <RaceDistributionChart data={data.raceCounts} />
        </div>

        {/* Wealth & Education Correlation - Takes up 1 column */}
        <div className="bg-white rounded-2xl p-6 border border-border shadow-sm flex flex-col">
          <div className="mb-2">
            <h3 className="text-xl font-bold mb-1">Wealth & Education</h3>
            <p className="text-sm text-muted-foreground">High earners (&gt;50K) by education</p>
          </div>
          <div className="flex-1 flex items-center justify-center">
             <EducationWealthChart 
               percentAdvRich={data.percentageAdvancedEducationRich} 
               percentNonAdvRich={data.percentageNonAdvancedEducationRich}
             />
          </div>
          <div className="mt-4 pt-4 border-t border-border grid grid-cols-2 gap-4">
             <div className="text-center">
                <p className="text-xs text-muted-foreground">Advanced Degree</p>
                <p className="text-lg font-bold text-primary">{data.percentageAdvancedEducationRich.toFixed(1)}%</p>
             </div>
             <div className="text-center">
                <p className="text-xs text-muted-foreground">No Adv. Degree</p>
                <p className="text-lg font-bold text-muted-foreground">{data.percentageNonAdvancedEducationRich.toFixed(1)}%</p>
             </div>
          </div>
        </div>
      </div>

      {/* Secondary Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          title="Highest Earning Country" 
          value={data.highestEarningCountry}
          subtitle={`${data.highestEarningCountryPercentage.toFixed(1)}% earn >50K`}
          icon={Globe}
          className="bg-gradient-to-br from-indigo-50 to-white border-indigo-100"
          delay={500}
        />
        <MetricCard 
          title="Top Occupation (India)" 
          value={data.topOccupationIndiaRich}
          subtitle="For high earners (>50K)"
          icon={Briefcase}
          className="bg-gradient-to-br from-emerald-50 to-white border-emerald-100"
          delay={600}
        />
        <MetricCard 
          title="Wealthy Min Workers" 
          value={`${data.percentageMinWorkHoursRich.toFixed(1)}%`}
          subtitle={`Earn >50K working ${data.minWorkHours}h/week`}
          icon={TrendingUp}
          className="bg-gradient-to-br from-amber-50 to-white border-amber-100"
          delay={700}
        />
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-6 w-96" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Skeleton className="lg:col-span-2 h-[400px] rounded-2xl" />
        <Skeleton className="h-[400px] rounded-2xl" />
      </div>
    </div>
  );
}
