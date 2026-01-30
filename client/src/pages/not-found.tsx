import { Link } from "wouter";
import { Button } from "@/components/Button";
import { Card, CardContent } from "@/components/Card";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-2 border-destructive/10">
        <CardContent className="pt-6 pb-6 text-center">
          <div className="mb-6 flex justify-center">
            <div className="p-4 rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="w-12 h-12" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Page Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <Link href="/">
            <Button className="w-full">
              Return to Dashboard
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
