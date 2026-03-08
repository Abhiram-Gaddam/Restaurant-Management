// types/index.ts
export interface TableData {
    _id: string;
    tableNumber: number;
    capacity: number;
    status: 'available' | 'booked';
    isActive: boolean;
  }
  
  export interface Category {
    _id: string;
    name: string;
    isActive: boolean;
  }
  
  export interface MenuItem {
    _id: string;
    name: string;
    description?: string;
    price: number;
    image?: string;
    isAvailable: boolean;
    category: Category;
    isActive: boolean;
  }
  
  export interface Booking {
    _id: string;
    user: string;
    table: TableData;
    date: string;
    time: string;
    status: 'pending' | 'confirmed' | 'cancelled';
    isActive: boolean;
  }
  
  export interface PreBooking {
    _id: string;
    user: string;
    table: TableData;
    date: string;
    time: string;
    status: 'requested' | 'approved' | 'rejected';
    isActive: boolean;
  }
  
  export interface OrderItem {
    menuItem: MenuItem;
    quantity: number;
    priceAtOrder: number;
  }
  
  export interface Order {
    _id: string;
    user: string;
    table: TableData;
    booking: string;
    items: OrderItem[];
    totalAmount: number;
    orderStatus: 'placed' | 'preparing' | 'served' | 'cancelled';
    isActive: boolean;
  }
  
  export interface Bill {
    _id: string;
    order: string;
    totalAmount: number;
    taxAmount: number;
    grandTotal: number;
    paymentStatus: 'pending' | 'paid';
    paymentMethod: 'cash' | 'upi' | 'card' | 'none';
    isActive: boolean;
  }