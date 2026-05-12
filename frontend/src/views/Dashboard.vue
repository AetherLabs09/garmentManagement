<template>
  <div>
    <h3 class="page-title">首页概览</h3>
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background: #409eff;">
            <el-icon :size="30"><Goods /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.productCount }}</div>
            <div class="stat-label">商品数量</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background: #67c23a;">
            <el-icon :size="30"><Box /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.skuCount }}</div>
            <div class="stat-label">SKU数量</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background: #e6a23c;">
            <el-icon :size="30"><OfficeBuilding /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.warehouseCount }}</div>
            <div class="stat-label">仓库数量</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background: #f56c6c;">
            <el-icon :size="30"><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.lowStockCount }}</div>
            <div class="stat-label">库存预警</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>待处理采购单</span>
          </template>
          <el-table :data="pendingOrders" max-height="300">
            <el-table-column prop="order_no" label="订单号" width="150" />
            <el-table-column prop="supplier_name" label="供应商" />
            <el-table-column prop="total_amount" label="金额" width="100">
              <template #default="{ row }">
                ¥{{ row.total_amount?.toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="row.status === 'pending' ? 'warning' : 'success'">
                  {{ row.status === 'pending' ? '待入库' : row.status }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>库存预警商品</span>
          </template>
          <el-table :data="lowStockItems" max-height="300">
            <el-table-column prop="style_number" label="款号" width="100" />
            <el-table-column prop="product_name" label="商品名称" />
            <el-table-column prop="color_name" label="颜色" width="80" />
            <el-table-column prop="size_name" label="尺码" width="60" />
            <el-table-column prop="quantity" label="库存" width="60" />
            <el-table-column prop="warehouse_name" label="仓库" width="80" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import api from '@/api'
import { Goods, Box, OfficeBuilding, Warning } from '@element-plus/icons-vue'

const stats = ref({
  productCount: 0,
  skuCount: 0,
  warehouseCount: 0,
  lowStockCount: 0,
  pendingOrderCount: 0,
  todayPurchase: 0
})

const pendingOrders = ref([])
const lowStockItems = ref([])

const loadStats = async () => {
  try {
    const res = await api.getDashboardStats()
    if (res.success) {
      stats.value = res.data
    }
  } catch (error) {
    ElMessage.error('Failed to load stats')
  }
}

const loadPendingOrders = async () => {
  try {
    const res = await api.getPurchaseOrders()
    if (res.success) {
      pendingOrders.value = res.data.filter(o => o.status === 'pending').slice(0, 5)
    }
  } catch (error) {
    ElMessage.error('Failed to load orders')
  }
}

const loadLowStock = async () => {
  try {
    const res = await api.getInventorySummary()
    if (res.success) {
      lowStockItems.value = res.data.slice(0, 5)
    }
  } catch (error) {
    ElMessage.error('Failed to load low stock')
  }
}

onMounted(() => {
  loadStats()
  loadPendingOrders()
  loadLowStock()
})
</script>

<style scoped>
.page-title {
  margin-bottom: 20px;
  color: #333;
}
.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
}
.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  margin-right: 20px;
}
.stat-info {
  flex: 1;
}
.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
}
.stat-label {
  color: #999;
  font-size: 14px;
  margin-top: 5px;
}
</style>