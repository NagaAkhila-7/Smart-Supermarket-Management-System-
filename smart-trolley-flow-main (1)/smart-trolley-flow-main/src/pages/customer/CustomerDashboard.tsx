import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  CreditCard,
  Scale,
  AlertTriangle,
  Check,
  Clock,
  Scan,
} from "lucide-react";

import { CustomerHeader } from "@/components/layout/CustomerHeader";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCurrentCustomerTrolley, getProducts } from "@/api";
import { CartItem } from "@/types";
import { useToast } from "@/hooks/use-toast";

export default function CustomerDashboard() {
  const { data: customerData, isLoading } = useQuery({
    queryKey: ["customer", "me"],
    queryFn: getCurrentCustomerTrolley,
  });
  const cartItems = customerData?.cartItems ?? [];
  const trolley = customerData?.trolley;
  const customerName = customerData?.customerName ?? "Customer";
  const trolleyId = trolley?.id ?? "—";
  const [weightVerified, setWeightVerified] = useState(true);
  const [manualBarcode, setManualBarcode] = useState("");
  const [manualCartItems, setManualCartItems] = useState<CartItem[]>([]);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const combinedCartItems = [...cartItems, ...manualCartItems];
  const activeItems = combinedCartItems.filter(item => item.status === "added");
  const totalAmount = activeItems.reduce((sum, item) => sum + item.product.price, 0);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Random weight verification status change simulation
      if (Math.random() > 0.9) {
        setWeightVerified(prev => !prev);
        if (!weightVerified) {
          toast({
            title: "Weight Mismatch Alert",
            description: "Please verify all items are in the trolley.",
            variant: "destructive",
          });
        }
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [weightVerified, toast]);

  const handleManualScan = async () => {
    const trimmed = manualBarcode.trim();
    if (!trimmed) {
      toast({
        title: "Barcode required",
        description: "Please enter a barcode number to add an item.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsAddingItem(true);
      const products = await getProducts();
      const product = products.find((p) => p.barcode === trimmed);

      if (!product) {
        toast({
          title: "Product not found",
          description: "No product was found with that barcode.",
          variant: "destructive",
        });
        return;
      }

      // If the same barcode was already added manually, mark it as removed
      // to mimic the "scan again to remove" behavior.
      setManualCartItems((prev) => {
        const index = prev.findIndex(
          (item) => item.product.barcode === product.barcode && item.status === "added",
        );

        if (index !== -1) {
          const next = [...prev];
          next[index] = {
            ...next[index],
            status: "removed",
          };
          return next;
        }

        const newItem: CartItem = {
          id: `manual-${Date.now()}`,
          product,
          status: "added",
          scannedAt: new Date(),
        };

        return [...prev, newItem];
      });

      setManualBarcode("");
    } catch (error) {
      console.error(error);
      toast({
        title: "Unable to add item",
        description: "There was a problem looking up that barcode.",
        variant: "destructive",
      });
    } finally {
      setIsAddingItem(false);
    }
  };

  const handlePayment = () => {
    if (!weightVerified) {
      toast({
        title: "Cannot Proceed",
        description: "Please resolve weight mismatch before payment.",
        variant: "destructive",
      });
      return;
    }
    navigate("/customer/payment", { state: { totalAmount, itemCount: activeItems.length } });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <span className="text-muted-foreground">Loading...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <CustomerHeader
        customerName={customerName}
        trolleyId={trolleyId}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Status Bar */}
        <div className="flex flex-wrap gap-3 mb-6">
          <StatusBadge variant="success" pulse>
            <Check className="h-3.5 w-3.5" /> Trolley Active
          </StatusBadge>
          {weightVerified ? (
            <StatusBadge variant="success">
              <Scale className="h-3.5 w-3.5" /> Weight Verified
            </StatusBadge>
          ) : (
            <StatusBadge variant="error" pulse>
              <AlertTriangle className="h-3.5 w-3.5" /> Weight Mismatch Alert
            </StatusBadge>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cart Items Section */}
          <div className="lg:col-span-2">
            <div className="bg-card rounded-xl shadow-card border border-border/50 overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <ShoppingBag className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-foreground">Cart Items</h2>
                      <p className="text-sm text-muted-foreground">{activeItems.length} items in cart</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm">Real-time updates</span>
                  </div>
                </div>
              </div>

              {/* Manual Barcode Entry + Items List */}
              <div className="divide-y divide-border">
                <div className="p-4 sm:px-6 bg-muted/30 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex-1 flex items-center gap-2">
                      <Scan className="h-4 w-4 text-muted-foreground" />
                      <Input
                        type="text"
                        inputMode="numeric"
                        placeholder="Enter barcode number manually"
                        value={manualBarcode}
                        onChange={(e) => setManualBarcode(e.target.value)}
                        className="bg-background"
                      />
                    </div>
                    <Button
                      size="sm"
                      className="w-full sm:w-auto"
                      onClick={handleManualScan}
                      disabled={isAddingItem || !manualBarcode.trim()}
                    >
                      {isAddingItem ? "Adding..." : "Add by Barcode"}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    You can type a barcode if the scanner is unavailable. Entering or scanning the same barcode again will remove it.
                  </p>
                </div>

                {combinedCartItems.length === 0 ? (
                  <div className="p-12 text-center">
                    <Scan className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No items scanned</h3>
                    <p className="text-muted-foreground">
                      Start scanning products or enter a barcode manually to add them to your cart
                    </p>
                  </div>
                ) : (
                  combinedCartItems.map((item, index) => (
                    <div
                      key={item.id}
                      className={`p-4 sm:px-6 flex items-center justify-between animate-slide-up ${item.status === 'removed' ? 'bg-muted/50' : ''
                        }`}
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${item.status === 'removed' ? 'bg-destructive/10' : 'bg-accent'
                          }`}>
                          <ShoppingBag className={`h-6 w-6 ${item.status === 'removed' ? 'text-destructive' : 'text-accent-foreground'
                            }`} />
                        </div>
                        <div>
                          <h3 className={`font-medium ${item.status === 'removed' ? 'text-muted-foreground line-through' : 'text-foreground'
                            }`}>
                            {item.product.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Scanned at {new Date(item.scannedAt).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`font-semibold ${item.status === 'removed' ? 'text-muted-foreground' : 'text-foreground'
                          }`}>
                          ₹{item.product.price.toFixed(2)}
                        </span>
                        <StatusBadge variant={item.status === 'added' ? 'success' : 'error'}>
                          {item.status === 'added' ? 'Added' : 'Removed'}
                        </StatusBadge>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Remove Item Notice */}
              <div className="p-4 bg-info/5 border-t border-info/20">
                <p className="text-sm text-info flex items-center gap-2">
                  <Scan className="h-4 w-4" />
                  To remove an item, please scan or enter the same product barcode again.
                </p>
              </div>
            </div>
          </div>

          {/* Bill Summary Section */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-xl shadow-card border border-border/50 overflow-hidden sticky top-24">
              <div className="p-4 sm:p-6 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-secondary/10 rounded-lg">
                    <CreditCard className="h-5 w-5 text-secondary" />
                  </div>
                  <h2 className="text-lg font-semibold text-foreground">Bill Summary</h2>
                </div>
              </div>

              <div className="p-4 sm:p-6 space-y-6">
                {/* Total */}
                <div className="text-center p-6 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl">
                  <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
                  <p className="text-4xl font-bold text-foreground">₹{totalAmount.toFixed(2)}</p>
                </div>

                {/* Summary Details */}
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Items in Cart</span>
                    <span className="font-medium text-foreground">{activeItems.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Removed Items</span>
                    <span className="font-medium text-foreground">
                      {cartItems.filter(i => i.status === 'removed').length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Trolley ID</span>
                    <span className="font-medium text-foreground">{trolleyId}</span>
                  </div>
                </div>

                {/* Status Indicators */}
                <div className="space-y-2">
                  <div className={`flex items-center gap-2 p-3 rounded-lg ${weightVerified ? 'bg-success/10' : 'bg-destructive/10'
                    }`}>
                    {weightVerified ? (
                      <>
                        <Check className="h-5 w-5 text-success" />
                        <span className="text-sm font-medium text-success">Weight Verified</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        <span className="text-sm font-medium text-destructive">Weight Mismatch</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Pay Button */}
                <Button
                  onClick={handlePayment}
                  className="w-full h-12 gradient-primary text-primary-foreground font-semibold hover:opacity-90 transition-all"
                  disabled={activeItems.length === 0}
                >
                  <CreditCard className="h-5 w-5 mr-2" />
                  Proceed to Payment
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
