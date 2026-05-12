<template>
  <div>
    <h3 class="page-title">采购入库管理</h3>
    <el-card>
      <el-row :gutter="20" style="margin-bottom: 15px;">
        <el-col :span="12">
          <el-button type="success" @click="showSupplierDialog()">供应商管理</el-button>
          <el-button type="primary" @click="showOrderDialog()">新建采购单</el-button>
        </el-col>
      </el-row>
      <el-table :data="orders" border>
        <el-table-column prop="order_no" label="订单号" width="180" />
        <el-table-column prop="supplier_name" label="供应商" />
        <el-table-column prop="total_amount" label="总金额" width="120">
          <template #default="{ row }">¥{{ row.total_amount?.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'pending' ? 'warning' : row.status === 'completed' ? 'success' : 'info'">
              {{ row.status === 'pending' ? '待入库' : row.status === 'completed' ? '已完成' : row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="160" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" @click="viewOrder(row)">查看</el-button>
            <el-button size="small" type="success" v-if="row.status === 'pending'" @click="completeOrder(row)">入库</el-button>
            <el-button size="small" type="danger" v-if="row.status === 'pending'" @click="deleteOrder(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="supplierDialogVisible" title="供应商管理" width="600px">
      <el-button type="primary" size="small" style="margin-bottom: 15px;" @click="showSupplierForm()">新增供应商</el-button>
      <el-table :data="suppliers" border>
        <el-table-column prop="name" label="供应商名称" />
        <el-table-column prop="contact" label="联系人" width="100" />
        <el-table-column prop="phone" label="电话" width="130" />
        <el-table-column prop="address" label="地址" />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button size="small" @click="editSupplier(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteSupplier(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="supplierFormVisible" :title="currentSupplier?.id ? '编辑供应商' : '新增供应商'" width="400px">
      <el-form :model="supplierForm" label-width="80px">
        <el-form-item label="名称" required>
          <el-input v-model="supplierForm.name" />
        </el-form-item>
        <el-form-item label="联系人">
          <el-input v-model="supplierForm.contact" />
        </el-form-item>
        <el-form-item label="电话">
          <el-input v-model="supplierForm.phone" />
        </el-form-item>
        <el-form-item label="地址">
          <el-input v-model="supplierForm.address" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="supplierFormVisible = false">取消</el-button>
        <el-button type="primary" @click="saveSupplier">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="orderDialogVisible" title="新建采购单" width="900px">
      <el-form :model="orderForm" label-width="100px">
        <el-form-item label="供应商" required>
          <el-select v-model="orderForm.supplier_id" placeholder="选择供应商" style="width: 100%;">
            <el-option v-for="s in suppliers" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <el-divider>采购明细</el-divider>
      <el-button type="primary" size="small" @click="showAddItemDialog()" style="margin-bottom: 15px;">添加货品</el-button>
      <el-table :data="orderForm.items" border>
        <el-table-column prop="sku_code" label="SKU编码" width="150" />
        <el-table-column prop="product_name" label="商品名称" />
        <el-table-column prop="color_name" label="颜色" width="80" />
        <el-table-column prop="size_name" label="尺码" width="60" />
        <el-table-column prop="quantity" label="数量" width="100">
          <template #default="{ row, $index }">
            <el-input-number v-model="row.quantity" :min="1" size="small" @change="calcTotal" />
          </template>
        </el-table-column>
        <el-table-column prop="cost_price" label="成本价" width="120">
          <template #default="{ row, $index }">
            <el-input-number v-model="row.cost_price" :min="0" :precision="2" size="small" @change="calcTotal" />
          </template>
        </el-table-column>
        <el-table-column prop="subtotal" label="小计" width="100">
          <template #default="{ row }">¥{{ (row.quantity * row.cost_price).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="80">
          <template #default="{ row, $index }">
            <el-button size="small" type="danger" @click="removeItem($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div style="text-align: right; margin-top: 20px; font-size: 18px;">
        总计: <span style="color: #f56c6c; font-weight: bold;">¥{{ orderForm.total_amount.toFixed(2) }}</span>
      </div>
      <template #footer>
        <el-button @click="orderDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="createOrder">创建采购单</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="addItemDialogVisible" title="添加货品" width="600px">
      <el-form :model="itemForm" label-width="100px">
        <el-form-item label="选择商品SKU" required>
          <el-select v-model="itemForm.sku_id" placeholder="选择SKU" style="width: 100%;" filterable @change="onSkuChange">
            <el-option v-for="s in allSkus" :key="s.id" :label="s.sku_code + ' - ' + s.product_name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="进货数量">
          <el-input-number v-model="itemForm.quantity" :min="1" />
        </el-form-item>
        <el-form-item label="成本价">
          <el-input-number v-model="itemForm.cost_price" :min="0" :precision="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addItemDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="addItem">添加</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="viewDialogVisible" title="采购单详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单号">{{ currentOrder?.order_no }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentOrder?.supplier_name }}</el-descriptions-item>
        <el-descriptions-item label="总金额">¥{{ currentOrder?.total_amount?.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag>{{ currentOrder?.status === 'pending' ? '待入库' : '已完成' }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>
      <el-divider>采购明细</el-divider>
      <el-table :data="currentOrder?.items || []" border>
        <el-table-column prop="style_number" label="款号" width="100" />
        <el-table-column prop="product_name" label="商品名称" />
        <el-table-column prop="color_name" label="颜色" width="80" />
        <el-table-column prop="size_name" label="尺码" width="60" />
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column prop="cost_price" label="成本价" width="100">
          <template #default="{ row }">¥{{ row.cost_price }}</template>
        </el-table-column>
        <el-table-column prop="subtotal" label="小计" width="100">
          <template #default="{ row }">¥{{ row.subtotal?.toFixed(2) }}</template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/api'

const orders = ref([])
const suppliers = ref([])
const allSkus = ref([])
const supplierDialogVisible = ref(false)
const supplierFormVisible = ref(false)
const orderDialogVisible = ref(false)
const addItemDialogVisible = ref(false)
const viewDialogVisible = ref(false)
const currentSupplier = ref(null)
const currentOrder = ref(null)
const supplierForm = ref({ name: '', contact: '', phone: '', address: '' })
const orderForm = ref({ supplier_id: '', items: [], total_amount: 0 })
const itemForm = ref({ sku_id: '', quantity: 1, cost_price: 0 })

const loadOrders = async () => {
  try {
    const res = await api.getPurchaseOrders()
    if (res.success) orders.value = res.data
  } catch (error) {
    ElMessage.error('Failed to load orders')
  }
}

const loadSuppliers = async () => {
  try {
    const res = await api.getSuppliers()
    if (res.success) suppliers.value = res.data
  } catch (error) {
    ElMessage.error('Failed to load suppliers')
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

const showSupplierDialog = () => {
  supplierDialogVisible.value = true
}

const showSupplierForm = () => {
  currentSupplier.value = null
  supplierForm.value = { name: '', contact: '', phone: '', address: '' }
  supplierFormVisible.value = true
}

const editSupplier = (supplier) => {
  currentSupplier.value = supplier
  supplierForm.value = { ...supplier }
  supplierFormVisible.value = true
}

const saveSupplier = async () => {
  try {
    if (currentSupplier.value?.id) {
      await api.updateSupplier(currentSupplier.value.id, supplierForm.value)
      ElMessage.success('Updated')
    } else {
      await api.createSupplier(supplierForm.value)
      ElMessage.success('Created')
    }
    supplierFormVisible.value = false
    loadSuppliers()
  } catch (error) {
    ElMessage.error('Failed to save')
  }
}

const deleteSupplier = async (supplier) => {
  try {
    await ElMessageBox.confirm('Are you sure?', 'Warning', { type: 'warning' })
    await api.deleteSupplier(supplier.id)
    ElMessage.success('Deleted')
    loadSuppliers()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('Failed to delete')
  }
}

const showOrderDialog = () => {
  orderForm.value = { supplier_id: '', items: [], total_amount: 0 }
  orderDialogVisible.value = true
}

const showAddItemDialog = () => {
  itemForm.value = { sku_id: '', quantity: 1, cost_price: 0 }
  addItemDialogVisible.value = true
}

const onSkuChange = (skuId) => {
  const sku = allSkus.value.find(s => s.id === skuId)
  if (sku) {
    itemForm.value.cost_price = sku.cost || 0
  }
}

const addItem = () => {
  if (!itemForm.value.sku_id) {
    ElMessage.warning('Please select SKU')
    return
  }
  const sku = allSkus.value.find(s => s.id === itemForm.value.sku_id)
  const exists = orderForm.value.items.find(i => i.sku_id === itemForm.value.sku_id)
  if (exists) {
    ElMessage.warning('SKU already added')
    return
  }
  orderForm.value.items.push({
    sku_id: itemForm.value.sku_id,
    sku_code: sku?.sku_code || '',
    product_name: sku?.product_name || '',
    color_name: sku?.color_name || '',
    size_name: sku?.size_name || '',
    quantity: itemForm.value.quantity,
    cost_price: itemForm.value.cost_price
  })
  calcTotal()
  addItemDialogVisible.value = false
}

const removeItem = (index) => {
  orderForm.value.items.splice(index, 1)
  calcTotal()
}

const calcTotal = () => {
  orderForm.value.total_amount = orderForm.value.items.reduce((sum, item) => {
    return sum + (item.quantity * item.cost_price)
  }, 0)
}

const createOrder = async () => {
  if (!orderForm.value.supplier_id) {
    ElMessage.warning('Please select supplier')
    return
  }
  if (orderForm.value.items.length === 0) {
    ElMessage.warning('Please add items')
    return
  }
  try {
    await api.createPurchaseOrder(orderForm.value)
    ElMessage.success('Purchase order created')
    orderDialogVisible.value = false
    loadOrders()
  } catch (error) {
    ElMessage.error('Failed to create order')
  }
}

const viewOrder = async (order) => {
  try {
    const res = await api.getPurchaseOrder(order.id)
    if (res.success) {
      currentOrder.value = res.data
      viewDialogVisible.value = true
    }
  } catch (error) {
    ElMessage.error('Failed to load order details')
  }
}

const completeOrder = async (order) => {
  try {
    await ElMessageBox.confirm('Confirm stock in?', 'Warning', { type: 'warning' })
    await api.updatePurchaseOrder(order.id, { status: 'completed' })
    ElMessage.success('Stock in completed')
    loadOrders()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('Failed to complete order')
  }
}

const deleteOrder = async (order) => {
  try {
    await ElMessageBox.confirm('Are you sure?', 'Warning', { type: 'warning' })
    await api.deletePurchaseOrder(order.id)
    ElMessage.success('Deleted')
    loadOrders()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('Failed to delete')
  }
}

onMounted(() => {
  loadOrders()
  loadSuppliers()
  loadAllSkus()
})
</script>

<style scoped>
.page-title {
  margin-bottom: 20px;
  color: #333;
}
</style>