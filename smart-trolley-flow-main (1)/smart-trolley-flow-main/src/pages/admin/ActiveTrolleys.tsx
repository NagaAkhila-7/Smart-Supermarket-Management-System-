import { useQuery } from "@tanstack/react-query";
import { getTrolleys } from "@/api";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  ShoppingCart,
  User,
  Clock,
  Activity,
} from "lucide-react";

export default function ActiveTrolleys() {
  const { data: trolleys = [], isLoading } = useQuery({
    queryKey: ["trolleys"],
    queryFn: getTrolleys,
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in flex items-center justify-center min-h-[200px]">
        <span className="text-muted-foreground">Loading trolleys...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Active Trolleys</h1>
          <p className="text-muted-foreground mt-1">Monitor all trolleys in real-time</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full">
          <Activity className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-primary">
            {trolleys.filter(t => t.status === 'active').length} Online
          </span>
        </div>
      </div>

      {/* Trolleys Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {trolleys.map((trolley) => (
          <div
            key={trolley.id}
            className="bg-card rounded-xl shadow-card border border-border/50 overflow-hidden hover:shadow-card-hover transition-shadow"
          >
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${trolley.status === 'active' ? 'bg-primary/10' : 'bg-warning/10'
                  }`}>
                  <ShoppingCart className={`h-5 w-5 ${trolley.status === 'active' ? 'text-primary' : 'text-warning'
                    }`} />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{trolley.id}</h3>
                  <StatusBadge
                    variant={trolley.status === 'active' ? 'success' : 'warning'}
                    pulse={trolley.status === 'active'}
                  >
                    {trolley.status.replace('_', ' ')}
                  </StatusBadge>
                </div>
              </div>
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-foreground">{trolley.customerName || 'Guest Customer'}</span>
              </div>
              <div className="flex items-center gap-3">
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-foreground">
                  {trolley.items.filter(i => i.status === 'added').length} items
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-foreground">
                  Last activity: {new Date(trolley.lastActivity).toLocaleTimeString()}
                </span>
              </div>
            </div>

            <div className="p-4 bg-muted/30 border-t border-border flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Amount</p>
                <p className="text-lg font-bold text-foreground">₹{trolley.totalAmount.toFixed(2)}</p>
              </div>
              <StatusBadge variant={trolley.weightVerified ? 'success' : 'error'}>
                {trolley.weightVerified ? 'Weight OK' : 'Mismatch'}
              </StatusBadge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
