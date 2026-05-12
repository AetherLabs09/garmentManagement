<template>
  <div>
    <h3 class="page-title">商品档案管理</h3>
    <el-card>
      <el-form inline>
        <el-form-item label="搜索">
          <el-input v-model="searchText" placeholder="款号/名称" clearable @clear="loadProducts" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="statusFilter" placeholder="全部" clearable @change="loadProducts">
            <el-option label="启用" value="active" />
            <el-option label="停用" value="inactive" />
            <el-option label="归档" value="archived" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadProducts">搜索</el-button>
          <el-button type="success" @click="showProductDialog()">新增商品</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="products" border style="margin-top: 20px;">
        <el-table-column prop="style_number" label="款号" width="120" />
        <el-table-column prop="name" label="商品名称" />
        <el-table-column prop="year" label="年份" width="80" />
        <el-table-column prop="season" label="季节" width="80" />
        <el-table-column prop="style_type" label="风格版型" width="100" />
        <el-table-column prop="target_group" label="适用人群" width="100" />
        <el-table-column prop="tag_price" label="吊牌价" width="100">
          <template #default="{ row }">¥{{ row.tag_price }}</template>
        </el-table-column>
        <el-table-column prop="cost_price" label="成本价" width="100">
          <template #default="{ row }">¥{{ row.cost_price }}</template>
        </el-table-column>
        <el-table-column prop="retail_price" label="零售价" width="100">
          <template #default="{ row }">¥{{ row.retail_price }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : row.status === 'inactive' ? 'info' : 'warning'">
              {{ row.status === 'active' ? '启用' : row.status === 'inactive' ? '停用' : '归档' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="showSkuDialog(row)">SKU管理</el-button>
            <el-button size="small" type="primary" @click="showProductDialog(row)">编辑</el-button>
            <el-button size="small" :type="row.status === 'active' ? 'warning' : 'success'" @click="toggleStatus(row)">
              {{ row.status === 'active' ? '停用' : '启用' }}
            </el-button>
            <el-button size="small" type="danger" @click="deleteProduct(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="productDialogVisible" :title="currentProduct?.id ? '编辑商品' : '新增商品'" width="600px">
      <el-form :model="productForm" label-width="100px">
        <el-form-item label="款号" required>
          <el-input v-model="productForm.style_number" placeholder="唯一编码" />
        </el-form-item>
        <el-form-item label="商品名称" required>
          <el-input v-model="productForm.name" />
        </el-form-item>
        <el-form-item label="年份">
          <el-input v-model="productForm.year" type="number" />
        </el-form-item>
        <el-form-item label="季节">
          <el-input v-model="productForm.season" placeholder="如：春季、夏季" />
        </el-form-item>
        <el-form-item label="风格版型">
          <el-input v-model="productForm.style_type" />
        </el-form-item>
        <el-form-item label="适用人群">
          <el-input v-model="productForm.target_group" placeholder="如：男装、女装、童装" />
        </el-form-item>
        <el-form-item label="吊牌价">
          <el-input-number v-model="productForm.tag_price" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="成本价">
          <el-input-number v-model="productForm.cost_price" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="零售价">
          <el-input-number v-model="productForm.retail_price" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="商品描述">
          <el-input v-model="productForm.description" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="productDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveProduct">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="skuDialogVisible" title="SKU管理" width="800px">
      <div style="margin-bottom: 15px;">
        <el-button type="primary" @click="showBatchSkuDialog">批量生成SKU</el-button>
      </div>
      <el-table :data="skus" border>
        <el-table-column prop="sku_code" label="SKU编码" width="150" />
        <el-table-column prop="color_name" label="颜色" width="100" />
        <el-table-column prop="size_name" label="尺码" width="80" />
        <el-table-column prop="price" label="售价" width="100">
          <template #default="{ row }">¥{{ row.price }}</template>
        </el-table-column>
        <el-table-column prop="cost" label="成本" width="100">
          <template #default="{ row }">¥{{ row.cost }}</template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button size="small" type="danger" @click="deleteSku(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="batchSkuDialogVisible" title="批量生成SKU" width="600px">
      <el-form label-width="80px">
        <el-form-item label="颜色">
          <el-select v-model="batchSkuForm.colorIds" multiple placeholder="选择颜色" style="width: 100%;">
            <el-option v-for="c in colors" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="尺码">
          <el-select v-model="batchSkuForm.sizeIds" multiple placeholder="选择尺码" style="width: 100%;">
            <el-option v-for="s in sizes" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="售价">
          <el-input-number v-model="batchSkuForm.price" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="成本">
          <el-input-number v-model="batchSkuForm.cost" :min="0" :precision="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="batchSkuDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="batchGenerateSkus">生成</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/api'

const searchText = ref('')
const statusFilter = ref('')
const products = ref([])
const productDialogVisible = ref(false)
const currentProduct = ref(null)
const productForm = ref({
  style_number: '',
  name: '',
  year: '',
  season: '',
  style_type: '',
  target_group: '',
  tag_price: 0,
  cost_price: 0,
  retail_price: 0,
  description: ''
})

const skuDialogVisible = ref(false)
const skus = ref([])
const colors = ref([])
const sizes = ref([])
const batchSkuDialogVisible = ref(false)
const batchSkuForm = ref({
  colorIds: [],
  sizeIds: [],
  price: 0,
  cost: 0
})

const loadProducts = async () => {
  try {
    const res = await api.getProducts({ search: searchText.value, status: statusFilter.value })
    if (res.success) {
      products.value = res.data
    }
  } catch (error) {
    ElMessage.error('Failed to load products')
  }
}

const showProductDialog = (product = null) => {
  currentProduct.value = product
  if (product) {
    productForm.value = { ...product }
  } else {
    productForm.value = {
      style_number: '',
      name: '',
      year: '',
      season: '',
      style_type: '',
      target_group: '',
      tag_price: 0,
      cost_price: 0,
      retail_price: 0,
      description: ''
    }
  }
  productDialogVisible.value = true
}

const saveProduct = async () => {
  try {
    if (currentProduct.value?.id) {
      await api.updateProduct(currentProduct.value.id, productForm.value)
      ElMessage.success('Product updated')
    } else {
      await api.createProduct(productForm.value)
      ElMessage.success('Product created')
    }
    productDialogVisible.value = false
    loadProducts()
  } catch (error) {
    ElMessage.error('Failed to save product')
  }
}

const toggleStatus = async (product) => {
  const newStatus = product.status === 'active' ? 'inactive' : 'active'
  try {
    await api.updateProduct(product.id, { ...product, status: newStatus })
    ElMessage.success('Status updated')
    loadProducts()
  } catch (error) {
    ElMessage.error('Failed to update status')
  }
}

const deleteProduct = async (product) => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this product?', 'Warning', { type: 'warning' })
    await api.deleteProduct(product.id)
    ElMessage.success('Deleted')
    loadProducts()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('Failed to delete')
  }
}

const loadSkuData = async () => {
  try {
    const [colorsRes, sizesRes] = await Promise.all([api.getColors(), api.getSizes()])
    if (colorsRes.success) colors.value = colorsRes.data
    if (sizesRes.success) sizes.value = sizesRes.data
  } catch (error) {
    ElMessage.error('Failed to load data')
  }
}

const showSkuDialog = async (product) => {
  currentProduct.value = product
  try {
    const res = await api.getProductSkus(product.id)
    if (res.success) {
      skus.value = res.data
    }
    skuDialogVisible.value = true
  } catch (error) {
    ElMessage.error('Failed to load SKUs')
  }
}

const showBatchSkuDialog = () => {
  batchSkuForm.value = { colorIds: [], sizeIds: [], price: currentProduct.value.retail_price || 0, cost: currentProduct.value.cost_price || 0 }
  batchSkuDialogVisible.value = true
}

const batchGenerateSkus = async () => {
  try {
    const skus = []
    batchSkuForm.value.colorIds.forEach(colorId => {
      batchSkuForm.value.sizeIds.forEach(sizeId => {
        skus.push({
          color_id: colorId,
          size_id: sizeId,
          price: batchSkuForm.value.price,
          cost: batchSkuForm.value.cost,
          sku_code: `${currentProduct.value.style_number}-C${colorId}-S${sizeId}`
        })
      })
    })
    await api.createProductSkus(currentProduct.value.id, { skus })
    ElMessage.success('SKUs generated')
    batchSkuDialogVisible.value = false
    showSkuDialog(currentProduct.value)
  } catch (error) {
    ElMessage.error('Failed to generate SKUs')
  }
}

const deleteSku = async (sku) => {
  try {
    await api.deleteSku(sku.id)
    ElMessage.success('Deleted')
    showSkuDialog(currentProduct.value)
  } catch (error) {
    ElMessage.error('Failed to delete SKU')
  }
}

onMounted(() => {
  loadProducts()
  loadSkuData()
})
</script>

<style scoped>
.page-title {
  margin-bottom: 20px;
  color: #333;
}
</style>