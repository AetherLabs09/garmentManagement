import axios from 'axios'

const api = axios.create({
  baseURL: '/api'
})

api.interceptors.response.use(
  response => response.data,
  error => {
    ElementPlus.ElMessage.error(error.message || 'Request failed')
    return Promise.reject(error)
  }
)

import { ElMessage } from 'element-plus'

export default {
  health: () => api.get('/health'),
  getCategories: () => api.get('/categories'),
  createCategory: (data) => api.post('/categories', data),
  updateCategory: (id, data) => api.put(`/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
  getColors: () => api.get('/colors'),
  createColor: (data) => api.post('/colors', data),
  deleteColor: (id) => api.delete(`/colors/${id}`),
  getSizes: () => api.get('/sizes'),
  createSize: (data) => api.post('/sizes', data),
  deleteSize: (id) => api.delete(`/sizes/${id}`),
  getProducts: (params) => api.get('/products', { params }),
  getProduct: (id) => api.get(`/products/${id}`),
  createProduct: (data) => api.post('/products', data),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`),
  getProductSkus: (id) => api.get(`/products/${id}/skus`),
  createProductSkus: (id, data) => api.post(`/products/${id}/skus`, data),
  deleteSku: (id) => api.delete(`/skus/${id}`),
  getWarehouses: () => api.get('/warehouses'),
  createWarehouse: (data) => api.post('/warehouses', data),
  updateWarehouse: (id, data) => api.put(`/warehouses/${id}`, data),
  deleteWarehouse: (id) => api.delete(`/warehouses/${id}`),
  getInventory: (params) => api.get('/inventory', { params }),
  getInventorySummary: () => api.get('/inventory/summary'),
  createInventory: (data) => api.post('/inventory', data),
  updateInventory: (id, data) => api.put(`/inventory/${id}`, data),
  getInventoryRecords: (params) => api.get('/inventory/records', { params }),
  getSuppliers: () => api.get('/suppliers'),
  createSupplier: (data) => api.post('/suppliers', data),
  updateSupplier: (id, data) => api.put(`/suppliers/${id}`, data),
  deleteSupplier: (id) => api.delete(`/suppliers/${id}`),
  getPurchaseOrders: () => api.get('/purchase-orders'),
  getPurchaseOrder: (id) => api.get(`/purchase-orders/${id}`),
  createPurchaseOrder: (data) => api.post('/purchase-orders', data),
  updatePurchaseOrder: (id, data) => api.put(`/purchase-orders/${id}`, data),
  deletePurchaseOrder: (id) => api.delete(`/purchase-orders/${id}`),
  getPriceLevels: () => api.get('/price-levels'),
  createPriceLevel: (data) => api.post('/price-levels', data),
  updatePriceLevel: (id, data) => api.put(`/price-levels/${id}`, data),
  deletePriceLevel: (id) => api.delete(`/price-levels/${id}`),
  getProductPrices: (params) => api.get('/product-prices', { params }),
  createProductPrice: (data) => api.post('/product-prices', data),
  batchUpdateProductPrice: (id, data) => api.put(`/products/${id}/price-batch`, data),
  batchUpdateCategoryPrice: (id, data) => api.put(`/categories/${id}/price-batch`, data),
  getColorTemplates: () => api.get('/color-templates'),
  createColorTemplate: (data) => api.post('/color-templates', data),
  getSizeTemplates: () => api.get('/size-templates'),
  createSizeTemplate: (data) => api.post('/size-templates', data),
  getDashboardStats: () => api.get('/dashboard/stats')
}