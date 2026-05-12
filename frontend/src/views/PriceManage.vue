<template>
  <div>
    <h3 class="page-title">价格体系管理</h3>
    <el-card>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="价格等级" name="levels">
          <el-button type="success" style="margin-bottom: 15px;" @click="showLevelDialog()">新增价格等级</el-button>
          <el-table :data="priceLevels" border>
            <el-table-column prop="name" label="等级名称" />
            <el-table-column prop="discount" label="折扣率" width="120">
              <template #default="{ row }">{{ (row.discount * 100).toFixed(0) }}%</template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="{ row }">
                <el-button size="small" @click="editLevel(row)">编辑</el-button>
                <el-button size="small" type="danger" @click="deleteLevel(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="商品价格" name="productPrices">
          <el-form inline style="margin-bottom: 15px;">
            <el-form-item label="商品">
              <el-select v-model="selectedProductId" placeholder="选择商品" clearable filterable style="width: 300px;" @change="loadProductPrices">
                <el-option v-for="p in products" :key="p.id" :label="p.name + ' (' + p.style_number + ')'" :value="p.id" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="loadProductPrices">查询</el-button>
            </el-form-item>
          </el-form>
          <el-table :data="productPrices" border>
            <el-table-column prop="style_number" label="款号" width="120" />
            <el-table-column prop="product_name" label="商品名称" />
            <el-table-column prop="level_name" label="价格等级" width="120" />
            <el-table-column prop="price" label="价格" width="120">
              <template #default="{ row }">¥{{ row.price?.toFixed(2) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="批量调价" name="batchPrice">
          <el-form inline>
            <el-form-item label="调价方式">
              <el-select v-model="batchForm.type" style="width: 150px;">
                <el-option label="单款调价" value="product" />
                <el-option label="按分类批量调价" value="category" />
              </el-select>
            </el-form-item>
            <el-form-item v-if="batchForm.type === 'product'" label="选择商品">
              <el-select v-model="batchForm.targetId" placeholder="选择商品" filterable style="width: 250px;">
                <el-option v-for="p in products" :key="p.id" :label="p.name + ' (' + p.style_number + ')'" :value="p.id" />
              </el-select>
            </el-form-item>
            <el-form-item v-if="batchForm.type === 'category'" label="选择分类">
              <el-select v-model="batchForm.targetId" placeholder="选择分类" style="width: 200px;">
                <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="参考价格">
              <el-select v-model="batchForm.priceType" style="width: 150px;">
                <el-option label="吊牌价" value="tag_price" />
                <el-option label="零售价" value="retail_price" />
                <el-option label="成本价" value="cost_price" />
              </el-select>
            </el-form-item>
            <el-form-item label="调价系数">
              <el-input-number v-model="batchForm.rate" :min="0.1" :max="10" :step="0.1" :precision="2" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="applyBatchPrice">应用调价</el-button>
            </el-form-item>
          </el-form>
          <el-alert v-if="batchResult.length > 0" type="success" style="margin-top: 15px;">
            <template #title>
              已完成调价，共处理 {{ batchResult.length }} 个商品
            </template>
          </el-alert>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="levelDialogVisible" :title="currentLevel?.id ? '编辑价格等级' : '新增价格等级'" width="400px">
      <el-form :model="levelForm" label-width="80px">
        <el-form-item label="等级名称" required>
          <el-input v-model="levelForm.name" />
        </el-form-item>
        <el-form-item label="折扣率">
          <el-input-number v-model="levelForm.discount" :min="0.01" :max="1" :step="0.01" :precision="2" />
          <span style="margin-left: 10px;">{{ (levelForm.discount * 100).toFixed(0) }}%</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="levelDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveLevel">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/api'

const activeTab = ref('levels')
const priceLevels = ref([])
const productPrices = ref([])
const products = ref([])
const categories = ref([])
const selectedProductId = ref('')
const levelDialogVisible = ref(false)
const currentLevel = ref(null)
const levelForm = ref({ name: '', discount: 1 })
const batchForm = ref({ type: 'product', targetId: '', priceType: 'retail_price', rate: 1 })
const batchResult = ref([])

const loadPriceLevels = async () => {
  try {
    const res = await api.getPriceLevels()
    if (res.success) priceLevels.value = res.data
  } catch (error) {
    ElMessage.error('Failed to load price levels')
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

const loadCategories = async () => {
  try {
    const res = await api.getCategories()
    if (res.success) categories.value = res.data
  } catch (error) {
    ElMessage.error('Failed to load categories')
  }
}

const loadProductPrices = async () => {
  if (!selectedProductId.value) {
    productPrices.value = []
    return
  }
  try {
    const res = await api.getProductPrices({ product_id: selectedProductId.value })
    if (res.success) productPrices.value = res.data
  } catch (error) {
    ElMessage.error('Failed to load product prices')
  }
}

const showLevelDialog = () => {
  currentLevel.value = null
  levelForm.value = { name: '', discount: 1 }
  levelDialogVisible.value = true
}

const editLevel = (level) => {
  currentLevel.value = level
  levelForm.value = { ...level }
  levelDialogVisible.value = true
}

const saveLevel = async () => {
  try {
    if (currentLevel.value?.id) {
      await api.updatePriceLevel(currentLevel.value.id, levelForm.value)
      ElMessage.success('Updated')
    } else {
      await api.createPriceLevel(levelForm.value)
      ElMessage.success('Created')
    }
    levelDialogVisible.value = false
    loadPriceLevels()
  } catch (error) {
    ElMessage.error('Failed to save')
  }
}

const deleteLevel = async (level) => {
  try {
    await ElMessageBox.confirm('Are you sure?', 'Warning', { type: 'warning' })
    await api.deletePriceLevel(level.id)
    ElMessage.success('Deleted')
    loadPriceLevels()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('Failed to delete')
  }
}

const applyBatchPrice = async () => {
  if (!batchForm.value.targetId) {
    ElMessage.warning('Please select target')
    return
  }
  try {
    let res
    if (batchForm.value.type === 'product') {
      res = await api.batchUpdateProductPrice(batchForm.value.targetId, {
        price_type: batchForm.value.priceType,
        rate: batchForm.value.rate
      })
    } else {
      res = await api.batchUpdateCategoryPrice(batchForm.value.targetId, {
        price_type: batchForm.value.priceType,
        rate: batchForm.value.rate
      })
    }
    if (res.success) {
      batchResult.value = res.data || []
      ElMessage.success('Price updated')
    }
  } catch (error) {
    ElMessage.error('Failed to update price')
  }
}

onMounted(() => {
  loadPriceLevels()
  loadProducts()
  loadCategories()
})
</script>

<style scoped>
.page-title {
  margin-bottom: 20px;
  color: #333;
}
</style>