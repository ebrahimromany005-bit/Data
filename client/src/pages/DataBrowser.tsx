import { useState } from "react";
import { useDemographicData } from "@/hooks/use-demographics";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  Download,
  Filter
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function DataBrowser() {
  const [page, setPage] = useState(0);
  const pageSize = 50;
  const { data, isLoading, isPreviousData } = useDemographicData(pageSize, page * pageSize);

  const handleNext = () => {
    if (!isPreviousData && data?.items.length === pageSize) {
      setPage(old => old + 1);
    }
  };

  const handlePrev = () => {
    setPage(old => Math.max(0, old - 1));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Data Browser</h1>
          <p className="text-muted-foreground mt-1">
            Explore raw census data entries ({data?.total ? data.total.toLocaleString() : "..."} records)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" /> Filter
          </Button>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="bg-white border border-border rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <TableSkeleton />
        ) : (
          <div className="relative">
             <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead className="w-[80px]">Age</TableHead>
                    <TableHead>Workclass</TableHead>
                    <TableHead>Education</TableHead>
                    <TableHead>Occupation</TableHead>
                    <TableHead>Relationship</TableHead>
                    <TableHead>Race</TableHead>
                    <TableHead>Sex</TableHead>
                    <TableHead className="text-right">Hours/Week</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead className="text-right">Salary</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.items.map((row, i) => (
                    <TableRow key={i} className="hover:bg-muted/10 transition-colors">
                      <TableCell className="font-medium text-foreground/80">{row.age}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-normal text-muted-foreground">
                          {row.workclass}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{row.education}</span>
                          <span className="text-xs text-muted-foreground">Level {row.educationNum}</span>
                        </div>
                      </TableCell>
                      <TableCell>{row.occupation}</TableCell>
                      <TableCell>{row.relationship}</TableCell>
                      <TableCell>{row.race}</TableCell>
                      <TableCell>{row.sex}</TableCell>
                      <TableCell className="text-right">{row.hoursPerWeek}</TableCell>
                      <TableCell>{row.nativeCountry}</TableCell>
                      <TableCell className="text-right">
                        <Badge 
                          className={cn(
                            "font-medium",
                            row.salary === ">50K" 
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-emerald-200" 
                              : "bg-slate-100 text-slate-800 hover:bg-slate-200 border-slate-200"
                          )}
                        >
                          {row.salary}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {/* Pagination Controls */}
            <div className="border-t border-border p-4 flex items-center justify-between bg-muted/10">
              <span className="text-sm text-muted-foreground">
                Page {page + 1}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrev}
                  disabled={page === 0 || isLoading}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNext}
                  disabled={(!data?.items.length || data.items.length < pageSize) || isLoading}
                >
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="p-4 space-y-4">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
        <div key={i} className="flex gap-4">
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  );
}
