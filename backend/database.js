const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'db', 'clothing.db');
const db = new Database(dbPath);

db.exec(`
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  parent_id INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  is_hidden INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_id) REFERENCES categories(id)
);

CREATE TABLE IF NOT EXISTS colors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  code TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sizes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  code TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  style_number TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  year INTEGER,
  season TEXT,
  style_type TEXT,
  target_group TEXT,
  tag_price REAL DEFAULT 0,
  cost_price REAL DEFAULT 0,
  retail_price REAL DEFAULT 0,
  description TEXT,
  status TEXT DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_skus (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  color_id INTEGER,
  size_id INTEGER,
  sku_code TEXT UNIQUE,
  price REAL DEFAULT 0,
  cost REAL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (color_id) REFERENCES colors(id),
  FOREIGN KEY (size_id) REFERENCES sizes(id)
);

CREATE TABLE IF NOT EXISTS warehouses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  code TEXT UNIQUE,
  address TEXT,
  is_default INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  warehouse_id INTEGER NOT NULL,
  sku_id INTEGER NOT NULL,
  quantity INTEGER DEFAULT 0,
  warning_threshold INTEGER DEFAULT 10,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id),
  FOREIGN KEY (sku_id) REFERENCES product_skus(id),
  UNIQUE(warehouse_id, sku_id)
);

CREATE TABLE IF NOT EXISTS suppliers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  contact TEXT,
  phone TEXT,
  address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS purchase_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no TEXT UNIQUE NOT NULL,
  supplier_id INTEGER,
  total_amount REAL DEFAULT 0,
  status TEXT DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

CREATE TABLE IF NOT EXISTS purchase_order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  sku_id INTEGER NOT NULL,
  quantity INTEGER DEFAULT 0,
  cost_price REAL DEFAULT 0,
  subtotal REAL DEFAULT 0,
  FOREIGN KEY (order_id) REFERENCES purchase_orders(id),
  FOREIGN KEY (sku_id) REFERENCES product_skus(id)
);

CREATE TABLE IF NOT EXISTS inventory_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  warehouse_id INTEGER NOT NULL,
  sku_id INTEGER NOT NULL,
  type TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  remark TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(id),
  FOREIGN KEY (sku_id) REFERENCES product_skus(id)
);

CREATE TABLE IF NOT EXISTS price_levels (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  discount REAL DEFAULT 1.0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_prices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  price_level_id INTEGER,
  price REAL DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (price_level_id) REFERENCES price_levels(id)
);

CREATE TABLE IF NOT EXISTS color_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  colors TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS size_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  sizes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

const initColors = [
  { name: '黑色', code: '001' },
  { name: '白色', code: '002' },
  { name: '红色', code: '003' },
  { name: '蓝色', code: '004' },
  { name: '灰色', code: '005' },
  { name: '卡其色', code: '006' }
];

const initSizes = [
  { name: 'XS', code: 'XS', sort_order: 1 },
  { name: 'S', code: 'S', sort_order: 2 },
  { name: 'M', code: 'M', sort_order: 3 },
  { name: 'L', code: 'L', sort_order: 4 },
  { name: 'XL', code: 'XL', sort_order: 5 },
  { name: 'XXL', code: 'XXL', sort_order: 6 }
];

const initCategories = [
  { name: '男装', parent_id: 0, sort_order: 1 },
  { name: '女装', parent_id: 0, sort_order: 2 },
  { name: '童装', parent_id: 0, sort_order: 3 },
  { name: '内衣', parent_id: 0, sort_order: 4 }
];

const checkColors = db.prepare('SELECT COUNT(*) as count FROM colors').get();
if (checkColors.count === 0) {
  const insertColor = db.prepare('INSERT INTO colors (name, code) VALUES (?, ?)');
  initColors.forEach(c => insertColor.run(c.name, c.code));
}

const checkSizes = db.prepare('SELECT COUNT(*) as count FROM sizes').get();
if (checkSizes.count === 0) {
  const insertSize = db.prepare('INSERT INTO sizes (name, code, sort_order) VALUES (?, ?, ?)');
  initSizes.forEach(s => insertSize.run(s.name, s.code, s.sort_order));
}

const checkCategories = db.prepare('SELECT COUNT(*) as count FROM categories').get();
if (checkCategories.count === 0) {
  db.prepare('PRAGMA foreign_keys = OFF').run();
  const insertCategory = db.prepare('INSERT INTO categories (name, parent_id, sort_order) VALUES (?, ?, ?)');
  initCategories.forEach(c => insertCategory.run(c.name, c.parent_id, c.sort_order));
  db.prepare('PRAGMA foreign_keys = ON').run();
}

const checkWarehouses = db.prepare('SELECT COUNT(*) as count FROM warehouses').get();
if (checkWarehouses.count === 0) {
  const insertWarehouse = db.prepare('INSERT INTO warehouses (name, code, is_default) VALUES (?, ?, ?)');
  insertWarehouse.run('总店仓库', 'WH001', 1);
  insertWarehouse.run('分店仓库', 'WH002', 0);
}

const checkPriceLevels = db.prepare('SELECT COUNT(*) as count FROM price_levels').get();
if (checkPriceLevels.count === 0) {
  const insertPriceLevel = db.prepare('INSERT INTO price_levels (name, discount) VALUES (?, ?)');
  insertPriceLevel.run('会员价', 0.9);
  insertPriceLevel.run('批发价', 0.75);
  insertPriceLevel.run('换季促销价', 0.65);
}

module.exports = db;