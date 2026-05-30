import { Product, CartItem, Trolley, Alert, DashboardStats, SalesData } from '@/types';

export const mockProducts: Product[] = [
  { id: '1', barcode: '8901234567890', name: 'Organic Milk 1L', price: 4.99, weight: 1050, category: 'Dairy' },
  { id: '2', barcode: '8901234567891', name: 'Whole Wheat Bread', price: 3.49, weight: 450, category: 'Bakery' },
  { id: '3', barcode: '8901234567892', name: 'Fresh Apples 1kg', price: 5.99, weight: 1020, category: 'Produce' },
  { id: '4', barcode: '8901234567893', name: 'Chicken Breast 500g', price: 8.99, weight: 520, category: 'Meat' },
  { id: '5', barcode: '8901234567894', name: 'Orange Juice 2L', price: 6.49, weight: 2100, category: 'Beverages' },
  { id: '6', barcode: '8901234567895', name: 'Greek Yogurt 500g', price: 4.29, weight: 510, category: 'Dairy' },
  { id: '7', barcode: '8901234567896', name: 'Pasta 500g', price: 2.99, weight: 505, category: 'Pantry' },
  { id: '8', barcode: '8901234567897', name: 'Olive Oil 750ml', price: 12.99, weight: 780, category: 'Pantry' },
  { id: '9', barcode: '8901234567898', name: 'Fresh Eggs 12pcs', price: 5.49, weight: 720, category: 'Dairy' },
  { id: '10', barcode: '8901234567899', name: 'Tomatoes 500g', price: 3.29, weight: 510, category: 'Produce' },
];

export const mockCartItems: CartItem[] = [
  { id: 'ci1', product: mockProducts[0], status: 'added', scannedAt: new Date('2024-01-15T10:30:00') },
  { id: 'ci2', product: mockProducts[2], status: 'added', scannedAt: new Date('2024-01-15T10:31:00') },
  { id: 'ci3', product: mockProducts[4], status: 'added', scannedAt: new Date('2024-01-15T10:32:00') },
  { id: 'ci4', product: mockProducts[1], status: 'added', scannedAt: new Date('2024-01-15T10:33:00') },
  { id: 'ci5', product: mockProducts[6], status: 'removed', scannedAt: new Date('2024-01-15T10:34:00') },
];

export const mockTrolleys: Trolley[] = [
  {
    id: 'TRL-001',
    status: 'active',
    customerId: 'cust1',
    customerName: 'Naga Akhila',
    items: mockCartItems,
    totalAmount: 20.96,
    weightVerified: true,
    lastActivity: new Date(),
  },
  {
    id: 'TRL-002',
    status: 'active',
    customerId: 'cust2',
    customerName: 'Sai',
    items: [mockCartItems[0], mockCartItems[1]],
    totalAmount: 10.98,
    weightVerified: true,
    lastActivity: new Date(),
  },
  {
    id: 'TRL-003',
    status: 'payment_pending',
    customerId: 'cust3',
    customerName: 'Rasi',
    items: mockCartItems.slice(0, 3),
    totalAmount: 17.47,
    weightVerified: false,
    lastActivity: new Date(),
  },
];

export const mockAlerts: Alert[] = [
  {
    id: 'alt1',
    type: 'weight_mismatch',
    trolleyId: 'TRL-003',
    message: 'Weight mismatch detected. Expected: 4170g, Actual: 3650g',
    severity: 'high',
    timestamp: new Date('2024-01-15T10:45:00'),
    resolved: false,
  },
  {
    id: 'alt2',
    type: 'unpaid_exit',
    trolleyId: 'TRL-005',
    message: 'Unpaid exit attempt at Gate 2',
    severity: 'high',
    timestamp: new Date('2024-01-15T09:30:00'),
    resolved: true,
  },
  {
    id: 'alt3',
    type: 'system',
    trolleyId: 'TRL-007',
    message: 'Low battery warning for trolley sensor',
    severity: 'low',
    timestamp: new Date('2024-01-15T08:15:00'),
    resolved: false,
  },
];

export const mockDashboardStats: DashboardStats = {
  totalSalesToday: 15847.50,
  activeTrolleys: 24,
  unpaidExitAttempts: 3,
  weightMismatchAlerts: 7,
};

export const mockSalesData: SalesData[] = [
  { date: '2024-01-09', totalSales: 12450.00, transactionCount: 156 },
  { date: '2024-01-10', totalSales: 14230.50, transactionCount: 178 },
  { date: '2024-01-11', totalSales: 11890.25, transactionCount: 142 },
  { date: '2024-01-12', totalSales: 18560.75, transactionCount: 234 },
  { date: '2024-01-13', totalSales: 21340.00, transactionCount: 267 },
  { date: '2024-01-14', totalSales: 19875.50, transactionCount: 248 },
  { date: '2024-01-15', totalSales: 15847.50, transactionCount: 198 },
];

export const currentCustomer = {
  id: 'cust1',
  email: 'john.smith@email.com',
  name: 'Sarah',
  role: 'customer' as const,
};

export const currentTrolley = mockTrolleys[0];
