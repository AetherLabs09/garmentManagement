<template>
  <div>
    <h3 class="page-title">库存管理</h3>
    <el-card>
      <el-form inline>
        <el-form-item label="仓库">
          <el-select v-model="warehouseId" placeholder="全部仓库" clearable @change="loadInventory">
            <el-option v-for="w in warehouses" :key="w.id" :label="w.name" :value="w.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="商品">
          <el-select v-model="productId" placeholder="全部商品" clearable filterable @change="loadInventory">
            <el-option v-for="p in products" :key="p.id" :label="p.name + ' (' + p.style_number + ')'" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadInventory">搜索</el-button>
          <el-button type="success" @click="showAdjustDialog()">手动调整</el-button>
          <el-button type="warning" @click="showWarningDialog()">库存预警</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="inventory" border style="margin-top: 20px;">
        <el-table-column prop="warehouse_name" label="仓库" width="120" />
        <el-table-column prop="style_number" label="款号" width="120" />
        <el-table-column prop="product_name" label="商品名称" />
        <el-table-column prop="color_name" label="颜色" width="80" />
        <el-table-column prop="size_name" label="尺码" width="60" />
        <el-table-column prop="sku_code" label="SKU编码" width="150" />
        <el-table-column prop="quantity" label="库存数量" width="100">
          <template #default="{ row }">
            <span :style="{ color: row.quantity <= row.warning_threshold ? '#f56c6c' : '#67c23a' }">
              {{ row.quantity }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="warning_threshold" label="预警阈值" width="100" />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button size="small" @click="showAdjustDialog(row)">调整</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="adjustDialogVisible" title="库存调整" width="500px">
      <el-form :model="adjustForm" label-width="100px">
        <el-form-item label="仓库">
          <el-select v-model="adjustForm.warehouse_id" style="width: 100%;">
            <el-option v-for="w in warehouses" :key="w.id" :label="w.name" :value="w.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="SKU">
          <el-select v-model="adjustForm.sku_id" style="width: 100%;" filterable>
            <el-option v-for="s in allSkus" :key="s.id" :label="s.sku_code + ' - ' + s.product_name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="调整数量">
          <el-input-number v-model="adjustForm.quantity" :min="-9999" />
        </el-form-item>
        <el-form-item label="预警阈值">
          <el-input-number v-model="adjustForm.warning_threshold" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="adjustDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="adjustInventory">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="warningDialogVisible" title="库存预警" width="800px">
      <el-table :data="warningItems" border max-height="400">
        <el-table-column prop="warehouse_name" label="仓库" width="120" />
        <el-table-column prop="style_number" label="款号" width="100" />
        <el-table-column prop="product_name" label="商品名称" />
        <el-table-column prop="color_name" label="颜色" width="80" />
        <el-table-column prop="size_name" label="尺码" width="60" />
        <el-table-column prop="quantity" label="当前库存" width="100">
          <template #default="{ row }">
            <span style="color: #f56c6c;">{{ row.quantity }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="warning_threshold" label="预警阈值" width="100" />
      </el-table>
    </el-dialog>

    <el-dialog v-model="recordsDialogVisible" title="库存记录" width="800px">
      <el-table :data="records" border max-height="400">
        <el-table-column prop="created_at" label="时间" width="160" />
        <el-table-column prop="warehouse_name" label="仓库" width="100" />
        <el-table-column prop="sku_code" label="SKU" width="150" />
        <el-table-column prop="product_name" label="商品" />
        <el-table-column prop="type" label="类型" width="80">
          <template #default="{ row }">
            <el-tag>{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column prop="remark" label="备注" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import api from '@/api'

const inventory = ref([])
const warehouses = ref([])
const products = ref([])
const allSkus = ref([])
const warehouseId = ref('')
const productId = ref('')
const adjustDialogVisible = ref(false)
const warningDialogVisible = ref(false)
const recordsDialogVisible = ref(false)
const warningItems = ref([])
const records = ref([])
const adjustForm = ref({
  warehouse_id: '',
  sku_id: '',
  quantity: 0,
  warning_threshold: 10
})

const loadInventory = async () => {
  try {
    const res = await api.getInventory({ warehouse_id: warehouseId.value, product_id: productId.value })
    if (res.success) {
      inventory.value = res.data
    }
  } catch (error) {
    ElMessage.error('Failed to load inventory')
  }
}

const loadWarehouses = async () => {
  try {
    const res = await api.getWarehouses()
    if (res.success) warehouses.value = res.data
  } catch (error) {
    ElMessage.error('Failed to load warehouses')
  }
}

const loadProducts = async () => {
  try {
    const res = await api.getProducts({ status: 'active' })
    if (res.success) products.value = res.data
  } catch (error) {
    ElMessage.error('Failed to load products')
  }
}

const loadAllSkus = async () => {
  try {
    const res = await api.getProducts()
    if (res.success) {
      const skuPromises = res.data.map(p => api.getProductSkus(p.id))
      const skuResults = await Promise.all(skuPromises)
      allSkus.value = skuResults.flatMap(r => r.success ? r.data.map(s => ({ ...s, product_name: res.data.find(p => p.id === s.product_id)?.name || '' })) : [])
    }
  } catch (error) {
    ElMessage.error('Failed to load SKUs')
  }
}

const showAdjustDialog = (item = null) => {
  if (item) {
    adjustForm.value = {
      warehouse_id: item.warehouse_id,
      sku_id: item.sku_id,
      quantity: 0,
      warning_threshold: item.warning_threshold
    }
  } else {
    adjustForm.value = {
      warehouse_id: warehouses.value[0]?.id || '',
      sku_id: '',
      quantity: 0,
      warning_threshold: 10
    }
  }
  adjustDialogVisible.value = true
}

const adjustInventory = async () => {
  try {
    if (adjustForm.value.sku_id) {
      await api.createInventory(adjustForm.value)
    }
    ElMessage.success('Inventory adjusted')
    adjustDialogVisible.value = false
    loadInventory()
  } catch (error) {
    ElMessage.error('Failed to adjust inventory')
  }
}

const showWarningDialog = async () => {
  try {
    const res = await api.getInventorySummary()
    if (res.success) {
      warningItems.value = res.data
    }
    warningDialogVisible.value = true
  } catch (error) {
    ElMessage.error('Failed to load warning items')
  }
}

onMounted(() => {
  loadInventory()
  loadWarehouses()
  loadProducts()
  loadAllSkus()
})
</script>

<style scoped>
.page-title {
  margin-bottom: 20px;
  color: #333;
}
</style>