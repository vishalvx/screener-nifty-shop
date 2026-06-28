import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PositionCard } from "@/components/position-card";
import { Position } from "@/types";

interface ExitTabProps {
  positions: Position[];
  isLoading: boolean;
  isError: boolean;
  onSell: (position: Position) => void;
}

export function ExitTab({ positions, isLoading, isError, onSell }: ExitTabProps) {
  return (
    <Card className="border-2 border-border bg-card/30 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-xl sm:text-2xl">Exit Candidates</CardTitle>
        <CardDescription className="mt-1.5">
          Positions ready to exit (Target: +6% per lot)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center space-y-3">
              <div className="h-8 w-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
              <p className="text-sm text-muted-foreground">Loading exit candidates...</p>
            </div>
          </div>
        ) : isError ? (
          <div className="text-center py-12">
            <p className="text-destructive font-medium">Error loading exit candidates</p>
            <p className="text-sm text-muted-foreground mt-2">Please try refreshing</p>
          </div>
        ) : positions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No positions to exit.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {positions.map((position) => (
              <PositionCard
                key={position.id}
                position={position}
                onSell={onSell}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

