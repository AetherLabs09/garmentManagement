<template>
  <div>
    <h3 class="page-title">仓库管理</h3>
    <el-card>
      <el-button type="success" style="margin-bottom: 15px;" @click="showDialog()">新增仓库</el-button>
      <el-table :data="warehouses" border>
        <el-table-column prop="name" label="仓库名称" />
        <el-table-column prop="code" label="仓库编码" width="150" />
        <el-table-column prop="address" label="地址" />
        <el-table-column prop="is_default" label="默认仓库" width="100">
          <template #default="{ row }">
            <el-tag :type="row.is_default ? 'success' : 'info'">
              {{ row.is_default ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" @click="showDialog(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteWarehouse(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="currentWarehouse?.id ? '编辑仓库' : '新增仓库'" width="400px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="仓库名称" required>
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="仓库编码" required>
          <el-input v-model="form.code" />
        </el-form-item>
        <el-form-item label="地址">
          <el-input v-model="form.address" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="默认仓库">
          <el-switch v-model="form.is_default" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/api'

const warehouses = ref([])
const dialogVisible = ref(false)
const currentWarehouse = ref(null)
const form = ref({
  name: '',
  code: '',
  address: '',
  is_default: 0
})

const loadWarehouses = async () => {
  try {
    const res = await api.getWarehouses()
    if (res.success) {
      warehouses.value = res.data
    }
  } catch (error) {
    ElMessage.error('Failed to load warehouses')
  }
}

const showDialog = (warehouse = null) => {
  currentWarehouse.value = warehouse
  if (warehouse) {
    form.value = { ...warehouse }
  } else {
    form.value = { name: '', code: '', address: '', is_default: 0 }
  }
  dialogVisible.value = true
}

const save = async () => {
  try {
    if (currentWarehouse.value?.id) {
      await api.updateWarehouse(currentWarehouse.value.id, form.value)
      ElMessage.success('Updated')
    } else {
      await api.createWarehouse(form.value)
      ElMessage.success('Created')
    }
    dialogVisible.value = false
    loadWarehouses()
  } catch (error) {
    ElMessage.error('Failed to save')
  }
}

const deleteWarehouse = async (warehouse) => {
  try {
    await ElMessageBox.confirm('Are you sure?', 'Warning', { type: 'warning' })
    await api.deleteWarehouse(warehouse.id)
    ElMessage.success('Deleted')
    loadWarehouses()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('Failed to delete')
  }
}

onMounted(() => {
  loadWarehouses()
})
</script>

<style scoped>
.page-title {
  margin-bottom: 20px;
  color: #333;
}
</style>