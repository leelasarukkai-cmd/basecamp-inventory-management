// Shared domain types for the Factory Inventory Management System.

export type OrderStatus = 'Delivered' | 'Shipped' | 'Processing' | 'Backordered'
export type Priority = 'high' | 'medium' | 'low'
export type Theme = 'light' | 'dark'

export interface InventoryItem {
  id: string
  sku: string
  name: string
  category: string
  warehouse: string
  quantity_on_hand: number
  reorder_point: number
  unit_cost: number
  location: string
  last_updated: string
}

export interface OrderLine {
  sku: string
  name: string
  quantity: number
  unit_price: number
}

export interface Order {
  id: string
  order_number: string
  customer: string
  items: OrderLine[]
  status: OrderStatus
  order_date: string
  expected_delivery: string
  total_value: number
  actual_delivery?: string | null
  warehouse?: string | null
  category?: string | null
}

export interface DemandForecast {
  id: string
  item_sku: string
  item_name: string
  current_demand: number
  forecasted_demand: number
  trend: string
  period: string
}

export interface BacklogItem {
  id: string
  order_id: string
  item_sku: string
  item_name: string
  quantity_needed: number
  quantity_available: number
  days_delayed: number
  priority: Priority
  has_purchase_order?: boolean
  purchase_order_id?: string
}

export interface DashboardSummary {
  total_inventory_value: number
  low_stock_items: number
  pending_orders: number
  total_backlog_items: number
  total_orders_value: number
}

export interface Filters {
  warehouse?: string
  category?: string
  status?: string
  month?: string
}

export interface Task {
  id: string
  title: string
  priority: Priority
  dueDate: string
  status: 'pending' | 'completed'
}
