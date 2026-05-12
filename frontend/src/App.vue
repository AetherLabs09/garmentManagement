<template>
  <el-container class="app-container">
    <el-aside width="200px" class="sidebar">
      <div class="logo">服装管理系统</div>
      <el-menu :default-active="$route.path" router class="sidebar-menu">
        <el-menu-item index="/">
          <el-icon><DataAnalysis /></el-icon>
          <span>首页概览</span>
        </el-menu-item>
        <el-menu-item index="/products">
          <el-icon><Goods /></el-icon>
          <span>商品档案</span>
        </el-menu-item>
        <el-menu-item index="/categories">
          <el-icon><Folder /></el-icon>
          <span>商品分类</span>
        </el-menu-item>
        <el-menu-item index="/sizes-colors">
          <el-icon><Grid /></el-icon>
          <span>规格尺码</span>
        </el-menu-item>
        <el-menu-item index="/warehouses">
          <el-icon><OfficeBuilding /></el-icon>
          <span>仓库管理</span>
        </el-menu-item>
        <el-menu-item index="/inventory">
          <el-icon><Box /></el-icon>
          <span>库存管理</span>
        </el-menu-item>
        <el-menu-item index="/purchase">
          <el-icon><ShoppingCart /></el-icon>
          <span>采购入库</span>
        </el-menu-item>
        <el-menu-item index="/prices">
          <el-icon><Money /></el-icon>
          <span>价格体系</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <h2>服装商品管理软件系统</h2>
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { DataAnalysis, Goods, Folder, Grid, OfficeBuilding, Box, ShoppingCart, Money } from '@element-plus/icons-vue'
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
html, body, #app {
  height: 100%;
}
.app-container {
  height: 100%;
}
.sidebar {
  background: #304156;
  color: #fff;
}
.logo {
  height: 60px;
  line-height: 60px;
  text-align: center;
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  background: #263445;
}
.sidebar-menu {
  border: none;
  background: #304156;
}
.sidebar-menu .el-menu-item {
  color: #bfcbd9;
}
.sidebar-menu .el-menu-item:hover,
.sidebar-menu .el-menu-item.is-active {
  background: #263445;
  color: #409eff;
}
.header {
  background: #fff;
  display: flex;
  align-items: center;
  box-shadow: 0 1px 4px rgba(0,0,0,0.1);
}
.header h2 {
  color: #333;
  font-size: 20px;
}
.main-content {
  background: #f0f2f5;
  padding: 20px;
}
</style>