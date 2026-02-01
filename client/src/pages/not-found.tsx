import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md shadow-lg border-0">
        <CardContent className="pt-6 text-center space-y-6">
          <div className="flex justify-center">
            <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center">
              <AlertCircle className="h-10 w-10 text-destructive" />
            </div>
          </div>
          
          <div>
            <h1 className="text-3xl font-display font-bold text-gray-900">404 Page Not Found</h1>
            <p className="mt-2 text-gray-600">
              The page you are looking for does not exist or has been moved.
            </p>
          </div>

          <div className="pt-2">
            <Link href="/">
              <Button className="w-full h-11 text-base font-medium bg-primary hover:bg-primary/90">
                Return to Dashboard
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
