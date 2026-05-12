import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import ProductManage from '../views/ProductManage.vue'
import CategoryManage from '../views/CategoryManage.vue'
import SizeColorManage from '../views/SizeColorManage.vue'
import WarehouseManage from '../views/WarehouseManage.vue'
import InventoryManage from '../views/InventoryManage.vue'
import PurchaseManage from '../views/PurchaseManage.vue'
import PriceManage from '../views/PriceManage.vue'

const routes = [
  { path: '/', name: 'Dashboard', component: Dashboard },
  { path: '/products', name: 'ProductManage', component: ProductManage },
  { path: '/categories', name: 'CategoryManage', component: CategoryManage },
  { path: '/sizes-colors', name: 'SizeColorManage', component: SizeColorManage },
  { path: '/warehouses', name: 'WarehouseManage', component: WarehouseManage },
  { path: '/inventory', name: 'InventoryManage', component: InventoryManage },
  { path: '/purchase', name: 'PurchaseManage', component: PurchaseManage },
  { path: '/prices', name: 'PriceManage', component: PriceManage }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router