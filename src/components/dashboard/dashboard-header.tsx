import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

interface DashboardHeaderProps {
  userEmail?: string | null;
}

export function DashboardHeader({ userEmail }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-4 sm:py-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-primary">
              ScreenerX
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Stock Screening & Position Tracking
            </p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="text-left sm:text-right flex-1 sm:flex-none">
              <p className="text-xs text-muted-foreground hidden sm:block">Logged in as</p>
              <p className="text-sm font-medium truncate max-w-[200px] sm:max-w-none">{userEmail}</p>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => signOut()}
              className="shrink-0"
            >
              <LogOut className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

