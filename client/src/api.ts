import axios from 'axios'
import type {
  BacklogItem,
  DashboardSummary,
  DemandForecast,
  Filters,
  InventoryItem,
  Order,
  Task,
} from './types'

const API_BASE_URL = 'http://localhost:8001/api'

function toParams(filters: Filters = {}): string {
  const params = new URLSearchParams()
  if (filters.warehouse && filters.warehouse !== 'all') params.append('warehouse', filters.warehouse)
  if (filters.category && filters.category !== 'all') params.append('category', filters.category)
  if (filters.status && filters.status !== 'all') params.append('status', filters.status)
  if (filters.month && filters.month !== 'all') params.append('month', filters.month)
  return params.toString()
}

export const api = {
  async getInventory(filters: Filters = {}): Promise<InventoryItem[]> {
    const { data } = await axios.get(`${API_BASE_URL}/inventory?${toParams(filters)}`)
    return data
  },

  async getInventoryItem(id: string): Promise<InventoryItem> {
    const { data } = await axios.get(`${API_BASE_URL}/inventory/${id}`)
    return data
  },

  async getOrders(filters: Filters = {}): Promise<Order[]> {
    const { data } = await axios.get(`${API_BASE_URL}/orders?${toParams(filters)}`)
    return data
  },

  async getOrder(id: string): Promise<Order> {
    const { data } = await axios.get(`${API_BASE_URL}/orders/${id}`)
    return data
  },

  async getDemandForecasts(): Promise<DemandForecast[]> {
    const { data } = await axios.get(`${API_BASE_URL}/demand`)
    return data
  },

  async getBacklog(): Promise<BacklogItem[]> {
    const { data } = await axios.get(`${API_BASE_URL}/backlog`)
    return data
  },

  async getDashboardSummary(filters: Filters = {}): Promise<DashboardSummary> {
    const { data } = await axios.get(`${API_BASE_URL}/dashboard/summary?${toParams(filters)}`)
    return data
  },

  async getSpendingSummary() {
    const { data } = await axios.get(`${API_BASE_URL}/spending/summary`)
    return data
  },

  async getMonthlySpending() {
    const { data } = await axios.get(`${API_BASE_URL}/spending/monthly`)
    return data
  },

  async getCategorySpending() {
    const { data } = await axios.get(`${API_BASE_URL}/spending/categories`)
    return data
  },

  async getTransactions() {
    const { data } = await axios.get(`${API_BASE_URL}/spending/transactions`)
    return data
  },

  async getTasks(): Promise<Task[]> {
    const { data } = await axios.get(`${API_BASE_URL}/tasks`)
    return data
  },

  async createTask(taskData: Omit<Task, 'id' | 'status'>): Promise<Task> {
    const { data } = await axios.post(`${API_BASE_URL}/tasks`, taskData)
    return data
  },

  async deleteTask(taskId: string): Promise<void> {
    await axios.delete(`${API_BASE_URL}/tasks/${taskId}`)
  },

  async toggleTask(taskId: string): Promise<Task> {
    const { data } = await axios.patch(`${API_BASE_URL}/tasks/${taskId}`)
    return data
  },

  async createPurchaseOrder(purchaseOrderData: Record<string, unknown>) {
    const { data } = await axios.post(`${API_BASE_URL}/purchase-orders`, purchaseOrderData)
    return data
  },

  async getPurchaseOrderByBacklogItem(backlogItemId: string) {
    const { data } = await axios.get(`${API_BASE_URL}/purchase-orders/${backlogItemId}`)
    return data
  },
}
