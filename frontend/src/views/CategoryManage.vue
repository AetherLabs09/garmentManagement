<template>
  <div>
    <h3 class="page-title">商品分类管理</h3>
    <el-card>
      <el-button type="success" style="margin-bottom: 15px;" @click="showDialog()">新增分类</el-button>
      <el-table :data="categories" row-key="id" border default-expand-all>
        <el-table-column prop="name" label="分类名称" />
        <el-table-column prop="sort_order" label="排序" width="100" />
        <el-table-column prop="is_hidden" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.is_hidden ? 'info' : 'success'">
              {{ row.is_hidden ? '隐藏' : '显示' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" @click="showDialog(row)">编辑</el-button>
            <el-button size="small" :type="row.is_hidden ? 'success' : 'warning'" @click="toggleHide(row)">
              {{ row.is_hidden ? '显示' : '隐藏' }}
            </el-button>
            <el-button size="small" type="danger" @click="deleteCategory(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="currentCategory?.id ? '编辑分类' : '新增分类'" width="400px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="分类名称" required>
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="上级分类">
          <el-select v-model="form.parent_id" placeholder="顶级分类" clearable style="width: 100%;">
            <el-option v-for="c in flatCategories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort_order" :min="0" />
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
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/api'

const categories = ref([])
const dialogVisible = ref(false)
const currentCategory = ref(null)
const form = ref({
  name: '',
  parent_id: 0,
  sort_order: 0,
  is_hidden: 0
})

const flatCategories = computed(() => {
  const result = []
  const flatten = (items, prefix = '') => {
    items.forEach(item => {
      result.push({ ...item, name: prefix + item.name })
      if (item.children?.length) {
        flatten(item.children, prefix + '  ')
      }
    })
  }
  flatten(categories.value)
  return result
})

const loadCategories = async () => {
  try {
    const res = await api.getCategories()
    if (res.success) {
      categories.value = buildTree(res.data)
    }
  } catch (error) {
    ElMessage.error('Failed to load categories')
  }
}

const buildTree = (data) => {
  const map = {}
  const roots = []
  data.forEach(item => {
    map[item.id] = { ...item, children: [] }
  })
  data.forEach(item => {
    if (item.parent_id && map[item.parent_id]) {
      map[item.parent_id].children.push(map[item.id])
    } else {
      roots.push(map[item.id])
    }
  })
  return roots
}

const showDialog = (category = null) => {
  currentCategory.value = category
  if (category) {
    form.value = { ...category }
  } else {
    form.value = { name: '', parent_id: 0, sort_order: 0, is_hidden: 0 }
  }
  dialogVisible.value = true
}

const save = async () => {
  try {
    if (currentCategory.value?.id) {
      await api.updateCategory(currentCategory.value.id, form.value)
      ElMessage.success('Updated')
    } else {
      await api.createCategory(form.value)
      ElMessage.success('Created')
    }
    dialogVisible.value = false
    loadCategories()
  } catch (error) {
    ElMessage.error('Failed to save')
  }
}

const toggleHide = async (category) => {
  try {
    await api.updateCategory(category.id, { ...category, is_hidden: category.is_hidden ? 0 : 1 })
    ElMessage.success('Updated')
    loadCategories()
  } catch (error) {
    ElMessage.error('Failed to update')
  }
}

const deleteCategory = async (category) => {
  try {
    await ElMessageBox.confirm('Are you sure?', 'Warning', { type: 'warning' })
    await api.deleteCategory(category.id)
    ElMessage.success('Deleted')
    loadCategories()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('Failed to delete')
  }
}

onMounted(() => {
  loadCategories()
})
</script>

<style scoped>
.page-title {
  margin-bottom: 20px;
  color: #333;
}
</style>