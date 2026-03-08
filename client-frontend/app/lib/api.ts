// src/services/api.ts

const API_BASE_URL = "https://restaurant-service-y2n5.onrender.com/api"

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || `API Error: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`Network Error fetching ${endpoint}:`, error);
    throw new Error("Failed to connect to the server. Please check if the backend is running.");
  }
}

// ==========================================
// AUTHENTICATION
// ==========================================
export const AuthService = {
  register: (data: any) => fetchAPI("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  login: (data: any) => fetchAPI("/auth/login", { method: "POST", body: JSON.stringify(data) }),
  getMe: () => fetchAPI("/auth/me"),
  resetPassword: (data: any) => fetchAPI("/auth/reset-password", { method: "POST", body: JSON.stringify(data) }),
  getUsers: () => fetchAPI("/auth/users"),
};

// ==========================================
// TABLES
// ==========================================
export const TableService = {
  create: (data: any) => fetchAPI("/tables", { method: "POST", body: JSON.stringify(data) }),
  getAll: () => fetchAPI("/tables"),
  getAvailable: (date: string, time: string) => fetchAPI(`/tables/available?date=${date}&time=${time}`),
  getById: (id: string) => fetchAPI(`/tables/${id}`),
  update: (id: string, data: any) => fetchAPI(`/tables/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) => fetchAPI(`/tables/${id}`, { method: "DELETE" }),
};

// ==========================================
// CATEGORIES & MENU ITEMS
// ==========================================
export const CategoryService = {
  create: (data: any) => fetchAPI("/categories", { method: "POST", body: JSON.stringify(data) }),
  getAll: () => fetchAPI("/categories"),
  getById: (id: string) => fetchAPI(`/categories/${id}`),
  update: (id: string, data: any) => fetchAPI(`/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) => fetchAPI(`/categories/${id}`, { method: "DELETE" }),
};

export const MenuService = {
  create: (data: any) => fetchAPI("/menu-items", { method: "POST", body: JSON.stringify(data) }),
  getAll: () => fetchAPI("/menu-items"),
  getByCategory: (categoryId: string) => fetchAPI(`/menu-items/category/${categoryId}`),
  getById: (id: string) => fetchAPI(`/menu-items/${id}`),
  update: (id: string, data: any) => fetchAPI(`/menu-items/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) => fetchAPI(`/menu-items/${id}`, { method: "DELETE" }),
};

// ==========================================
// BOOKINGS & PRE-BOOKINGS
// ==========================================
export const BookingService = {
  create: (data: any) => fetchAPI("/bookings", { method: "POST", body: JSON.stringify(data) }),
  getUserBookings: () => fetchAPI("/bookings/user"),
  getAdminBookings: (page = 1, limit = 10, status = "") => 
    fetchAPI(`/bookings/admin?page=${page}&limit=${limit}${status ? `&status=${status}` : ""}`),
  getById: (id: string) => fetchAPI(`/bookings/${id}`),
  updateStatus: (id: string, status: string) => fetchAPI(`/bookings/${id}/status`, { method: "PUT", body: JSON.stringify({ status }) }),
  cancel: (id: string) => fetchAPI(`/bookings/${id}/cancel`, { method: "PUT" }),
};

export const PreBookingService = {
  create: (data: any) => fetchAPI("/prebookings", { method: "POST", body: JSON.stringify(data) }),
  getUserPreBookings: () => fetchAPI("/prebookings/user"),
  getAdminPreBookings: (page = 1, limit = 10, status = "") => 
    fetchAPI(`/prebookings/admin?page=${page}&limit=${limit}${status ? `&status=${status}` : ""}`),
  updateStatus: (id: string, status: string) => fetchAPI(`/prebookings/${id}/status`, { method: "PUT", body: JSON.stringify({ status }) }),
};

// ==========================================
// ORDERS & BILLS
// ==========================================
export const OrderService = {
  create: (data: any) => fetchAPI("/orders", { method: "POST", body: JSON.stringify(data) }),
  getUserOrders: () => fetchAPI("/orders/user"),
  getAdminOrders: (page = 1, limit = 10, status = "") => 
    fetchAPI(`/orders/admin?page=${page}&limit=${limit}${status ? `&status=${status}` : ""}`),
  getById: (id: string) => fetchAPI(`/orders/${id}`),
  updateItems: (id: string, items: any[]) => fetchAPI(`/orders/${id}/items`, { method: "PUT", body: JSON.stringify({ items }) }),
  updateStatus: (id: string, status: string) => fetchAPI(`/orders/${id}/status`, { method: "PUT", body: JSON.stringify({ status }) }),
};

export const BillService = {
  generateManual: (orderId: string) => fetchAPI(`/bills/order/${orderId}`, { method: "POST" }),
  getByOrder: (orderId: string) => fetchAPI(`/bills/order/${orderId}`),
  getUserBills: () => fetchAPI("/bills/user"),
  getAdminBills: () => fetchAPI("/bills/admin"),
  pay: (id: string, paymentMethod: string) => fetchAPI(`/bills/${id}/pay`, { method: "PUT", body: JSON.stringify({ paymentMethod }) }),
};

// ==========================================
// ANALYTICS
// ==========================================
export const AnalyticsService = {
  getDashboard: () => fetchAPI("/analytics/dashboard"),
};