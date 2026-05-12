<template>
  <div>
    <h3 class="page-title">规格尺码管理</h3>
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span>颜色库</span>
              <el-button type="primary" size="small" @click="showColorDialog()">新增颜色</el-button>
            </div>
          </template>
          <el-table :data="colors" border>
            <el-table-column prop="name" label="颜色名称" />
            <el-table-column prop="code" label="颜色代码" width="120" />
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button size="small" type="danger" @click="deleteColor(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span>尺码库</span>
              <el-button type="primary" size="small" @click="showSizeDialog()">新增尺码</el-button>
            </div>
          </template>
          <el-table :data="sizes" border>
            <el-table-column prop="name" label="尺码名称" width="120" />
            <el-table-column prop="code" label="尺码代码" width="120" />
            <el-table-column prop="sort_order" label="排序" width="80" />
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button size="small" type="danger" @click="deleteSize(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="colorDialogVisible" title="新增颜色" width="400px">
      <el-form :model="colorForm" label-width="80px">
        <el-form-item label="颜色名称" required>
          <el-input v-model="colorForm.name" placeholder="如：黑色、白色" />
        </el-form-item>
        <el-form-item label="颜色代码">
          <el-input v-model="colorForm.code" placeholder="如：001" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="colorDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveColor">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="sizeDialogVisible" title="新增尺码" width="400px">
      <el-form :model="sizeForm" label-width="80px">
        <el-form-item label="尺码名称" required>
          <el-input v-model="sizeForm.name" placeholder="如：S、M、L" />
        </el-form-item>
        <el-form-item label="尺码代码">
          <el-input v-model="sizeForm.code" placeholder="如：S" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="sizeForm.sort_order" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="sizeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveSize">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/api'

const colors = ref([])
const sizes = ref([])
const colorDialogVisible = ref(false)
const sizeDialogVisible = ref(false)
const colorForm = ref({ name: '', code: '' })
const sizeForm = ref({ name: '', code: '', sort_order: 0 })

const loadData = async () => {
  try {
    const [colorsRes, sizesRes] = await Promise.all([api.getColors(), api.getSizes()])
    if (colorsRes.success) colors.value = colorsRes.data
    if (sizesRes.success) sizes.value = sizesRes.data
  } catch (error) {
    ElMessage.error('Failed to load data')
  }
}

const showColorDialog = () => {
  colorForm.value = { name: '', code: '' }
  colorDialogVisible.value = true
}

const showSizeDialog = () => {
  sizeForm.value = { name: '', code: '', sort_order: 0 }
  sizeDialogVisible.value = true
}

const saveColor = async () => {
  try {
    await api.createColor(colorForm.value)
    ElMessage.success('Created')
    colorDialogVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('Failed to create color')
  }
}

const saveSize = async () => {
  try {
    await api.createSize(sizeForm.value)
    ElMessage.success('Created')
    sizeDialogVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('Failed to create size')
  }
}

const deleteColor = async (color) => {
  try {
    await ElMessageBox.confirm('Are you sure?', 'Warning', { type: 'warning' })
    await api.deleteColor(color.id)
    ElMessage.success('Deleted')
    loadData()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('Failed to delete')
  }
}

const deleteSize = async (size) => {
  try {
    await ElMessageBox.confirm('Are you sure?', 'Warning', { type: 'warning' })
    await api.deleteSize(size.id)
    ElMessage.success('Deleted')
    loadData()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('Failed to delete')
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.page-title {
  margin-bottom: 20px;
  color: #333;
}
</style>