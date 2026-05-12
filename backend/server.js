const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, '../frontend')));

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};
ensureDir(path.join(__dirname, 'uploads'));

function generateCode(prefix) {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${prefix}${dateStr}${random}`;
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Clothing Management System API is running' });
});

app.get('/api/categories', (req, res) => {
  try {
    const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order, id').all();
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/categories', (req, res) => {
  try {
    const { name, parent_id = 0, sort_order = 0, is_hidden = 0 } = req.body;
    const result = db.prepare('INSERT INTO categories (name, parent_id, sort_order, is_hidden) VALUES (?, ?, ?, ?)').run(name, parent_id, sort_order, is_hidden);
    res.json({ success: true, data: { id: result.lastInsertRowid, name, parent_id, sort_order, is_hidden } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/categories/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, parent_id, sort_order, is_hidden } = req.body;
    db.prepare('UPDATE categories SET name = ?, parent_id = ?, sort_order = ?, is_hidden = ? WHERE id = ?').run(name, parent_id, sort_order, is_hidden, id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/categories/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/colors', (req, res) => {
  try {
    const colors = db.prepare('SELECT * FROM colors ORDER BY id').all();
    res.json({ success: true, data: colors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/colors', (req, res) => {
  try {
    const { name, code } = req.body;
    const result = db.prepare('INSERT INTO colors (name, code) VALUES (?, ?)').run(name, code);
    res.json({ success: true, data: { id: result.lastInsertRowid, name, code } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/colors/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM colors WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/sizes', (req, res) => {
  try {
    const sizes = db.prepare('SELECT * FROM sizes ORDER BY sort_order, id').all();
    res.json({ success: true, data: sizes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/sizes', (req, res) => {
  try {
    const { name, code, sort_order = 0 } = req.body;
    const result = db.prepare('INSERT INTO sizes (name, code, sort_order) VALUES (?, ?, ?)').run(name, code, sort_order);
    res.json({ success: true, data: { id: result.lastInsertRowid, name, code, sort_order } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/sizes/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM sizes WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/products', (req, res) => {
  try {
    const { status, search } = req.query;
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    if (search) {
      sql += ' AND (style_number LIKE ? OR name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    sql += ' ORDER BY id DESC';
    const products = db.prepare(sql).all(...params);
    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    const skus = db.prepare('SELECT ps.*, c.name as color_name, s.name as size_name FROM product_skus ps LEFT JOIN colors c ON ps.color_id = c.id LEFT JOIN sizes s ON ps.size_id = s.id WHERE ps.product_id = ?').all(id);
    res.json({ success: true, data: { ...product, skus } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/products', (req, res) => {
  try {
    const { style_number, name, year, season, style_type, target_group, tag_price, cost_price, retail_price, description } = req.body;
    const result = db.prepare(`INSERT INTO products (style_number, name, year, season, style_type, target_group, tag_price, cost_price, retail_price, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(style_number, name, year, season, style_type, target_group, tag_price || 0, cost_price || 0, retail_price || 0, description);
    res.json({ success: true, data: { id: result.lastInsertRowid } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { style_number, name, year, season, style_type, target_group, tag_price, cost_price, retail_price, description, status } = req.body;
    db.prepare(`UPDATE products SET style_number = ?, name = ?, year = ?, season = ?, style_type = ?, target_group = ?, tag_price = ?, cost_price = ?, retail_price = ?, description = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(style_number, name, year, season, style_type, target_group, tag_price, cost_price, retail_price, description, status, id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM product_skus WHERE product_id = ?').run(id);
    db.prepare('DELETE FROM products WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/products/:id/skus', (req, res) => {
  try {
    const { id } = req.params;
    const { skus } = req.body;
    const errors = [];
    skus.forEach(sku => {
      const skuCode = sku.sku_code || `${id}-${sku.color_id}-${sku.size_id}`;
      try {
        const result = db.prepare('INSERT INTO product_skus (product_id, color_id, size_id, sku_code, price, cost) VALUES (?, ?, ?, ?, ?, ?)').run(id, sku.color_id, sku.size_id, skuCode, sku.price || 0, sku.cost || 0);
        errors.push({ skuCode, success: true, id: result.lastInsertRowid });
      } catch (e) {
        errors.push({ skuCode, success: false, error: e.message });
      }
    });
    res.json({ success: true, data: errors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/products/:id/skus', (req, res) => {
  try {
    const { id } = req.params;
    const skus = db.prepare(`SELECT ps.*, c.name as color_name, c.code as color_code, s.name as size_name, s.code as size_code FROM product_skus ps LEFT JOIN colors c ON ps.color_id = c.id LEFT JOIN sizes s ON ps.size_id = s.id WHERE ps.product_id = ?`).all(id);
    res.json({ success: true, data: skus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/skus/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM product_skus WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/warehouses', (req, res) => {
  try {
    const warehouses = db.prepare('SELECT * FROM warehouses ORDER BY is_default DESC, id').all();
    res.json({ success: true, data: warehouses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/warehouses', (req, res) => {
  try {
    const { name, code, address, is_default = 0 } = req.body;
    const result = db.prepare('INSERT INTO warehouses (name, code, address, is_default) VALUES (?, ?, ?, ?)').run(name, code, address, is_default);
    res.json({ success: true, data: { id: result.lastInsertRowid, name, code, address, is_default } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/warehouses/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, address, is_default } = req.body;
    if (is_default === 1) {
      db.prepare('UPDATE warehouses SET is_default = 0').run();
    }
    db.prepare('UPDATE warehouses SET name = ?, code = ?, address = ?, is_default = ? WHERE id = ?').run(name, code, address, is_default, id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/warehouses/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM warehouses WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/inventory', (req, res) => {
  try {
    const { warehouse_id, product_id } = req.query;
    let sql = `SELECT i.*, w.name as warehouse_name, ps.sku_code, p.name as product_name, p.style_number, c.name as color_name, s.name as size_name FROM inventory i JOIN warehouses w ON i.warehouse_id = w.id JOIN product_skus ps ON i.sku_id = ps.id JOIN products p ON ps.product_id = p.id LEFT JOIN colors c ON ps.color_id = c.id LEFT JOIN sizes s ON ps.size_id = s.id WHERE 1=1`;
    const params = [];
    if (warehouse_id) {
      sql += ' AND i.warehouse_id = ?';
      params.push(warehouse_id);
    }
    if (product_id) {
      sql += ' AND ps.product_id = ?';
      params.push(product_id);
    }
    const inventory = db.prepare(sql).all(...params);
    res.json({ success: true, data: inventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/inventory/summary', (req, res) => {
  try {
    const inventory = db.prepare(`SELECT i.*, w.name as warehouse_name, ps.sku_code, p.name as product_name, p.style_number, c.name as color_name, s.name as size_name FROM inventory i JOIN warehouses w ON i.warehouse_id = w.id JOIN product_skus ps ON i.sku_id = ps.id JOIN products p ON ps.product_id = p.id LEFT JOIN colors c ON ps.color_id = c.id LEFT JOIN sizes s ON ps.size_id = s.id WHERE i.quantity <= i.warning_threshold`).all();
    res.json({ success: true, data: inventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/inventory', (req, res) => {
  try {
    const { warehouse_id, sku_id, quantity, warning_threshold = 10 } = req.body;
    const existing = db.prepare('SELECT id, quantity FROM inventory WHERE warehouse_id = ? AND sku_id = ?').get(warehouse_id, sku_id);
    if (existing) {
      db.prepare('UPDATE inventory SET quantity = quantity + ?, warning_threshold = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(quantity, warning_threshold, existing.id);
    } else {
      db.prepare('INSERT INTO inventory (warehouse_id, sku_id, quantity, warning_threshold) VALUES (?, ?, ?, ?)').run(warehouse_id, sku_id, quantity, warning_threshold);
    }
    db.prepare('INSERT INTO inventory_records (warehouse_id, sku_id, type, quantity, remark) VALUES (?, ?, ?, ?, ?)').run(warehouse_id, sku_id, 'adjust', quantity, 'Manual adjustment');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/inventory/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, warning_threshold } = req.body;
    db.prepare('UPDATE inventory SET quantity = ?, warning_threshold = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(quantity, warning_threshold, id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/inventory/records', (req, res) => {
  try {
    const { warehouse_id, sku_id } = req.query;
    let sql = `SELECT ir.*, w.name as warehouse_name, ps.sku_code, p.name as product_name, c.name as color_name, s.name as size_name FROM inventory_records ir JOIN warehouses w ON ir.warehouse_id = w.id JOIN product_skus ps ON ir.sku_id = ps.id JOIN products p ON ps.product_id = p.id LEFT JOIN colors c ON ps.color_id = c.id LEFT JOIN sizes s ON ps.size_id = s.id WHERE 1=1`;
    const params = [];
    if (warehouse_id) {
      sql += ' AND ir.warehouse_id = ?';
      params.push(warehouse_id);
    }
    if (sku_id) {
      sql += ' AND ir.sku_id = ?';
      params.push(sku_id);
    }
    sql += ' ORDER BY ir.created_at DESC LIMIT 100';
    const records = db.prepare(sql).all(...params);
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/suppliers', (req, res) => {
  try {
    const suppliers = db.prepare('SELECT * FROM suppliers ORDER BY id DESC').all();
    res.json({ success: true, data: suppliers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/suppliers', (req, res) => {
  try {
    const { name, contact, phone, address } = req.body;
    const result = db.prepare('INSERT INTO suppliers (name, contact, phone, address) VALUES (?, ?, ?, ?)').run(name, contact, phone, address);
    res.json({ success: true, data: { id: result.lastInsertRowid, name, contact, phone, address } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/suppliers/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, contact, phone, address } = req.body;
    db.prepare('UPDATE suppliers SET name = ?, contact = ?, phone = ?, address = ? WHERE id = ?').run(name, contact, phone, address, id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/suppliers/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM suppliers WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/purchase-orders', (req, res) => {
  try {
    const orders = db.prepare(`SELECT po.*, s.name as supplier_name FROM purchase_orders po LEFT JOIN suppliers s ON po.supplier_id = s.id ORDER BY po.created_at DESC`).all();
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/purchase-orders/:id', (req, res) => {
  try {
    const { id } = req.params;
    const order = db.prepare(`SELECT po.*, s.name as supplier_name, s.contact, s.phone FROM purchase_orders po LEFT JOIN suppliers s ON po.supplier_id = s.id WHERE po.id = ?`).get(id);
    const items = db.prepare(`SELECT poi.*, ps.sku_code, p.name as product_name, p.style_number, c.name as color_name, s.name as size_name FROM purchase_order_items poi JOIN product_skus ps ON poi.sku_id = ps.id JOIN products p ON ps.product_id = p.id LEFT JOIN colors c ON ps.color_id = c.id LEFT JOIN sizes s ON ps.size_id = s.id WHERE poi.order_id = ?`).all(id);
    res.json({ success: true, data: { ...order, items } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/purchase-orders', (req, res) => {
  try {
    const { supplier_id, items } = req.body;
    const orderNo = generateCode('PO');
    let totalAmount = 0;
    items.forEach(item => {
      totalAmount += item.quantity * item.cost_price;
    });
    const result = db.prepare('INSERT INTO purchase_orders (order_no, supplier_id, total_amount, status) VALUES (?, ?, ?, ?)').run(orderNo, supplier_id, totalAmount, 'pending');
    const orderId = result.lastInsertRowid;
    items.forEach(item => {
      db.prepare('INSERT INTO purchase_order_items (order_id, sku_id, quantity, cost_price, subtotal) VALUES (?, ?, ?, ?, ?)').run(orderId, item.sku_id, item.quantity, item.cost_price, item.quantity * item.cost_price);
    });
    res.json({ success: true, data: { id: orderId, order_no: orderNo } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/purchase-orders/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (status === 'completed') {
      const order = db.prepare('SELECT * FROM purchase_orders WHERE id = ?').get(id);
      const items = db.prepare('SELECT * FROM purchase_order_items WHERE order_id = ?').all(id);
      const warehouse = db.prepare('SELECT id FROM warehouses WHERE is_default = 1').get();
      if (warehouse && items.length > 0) {
        items.forEach(item => {
          const existing = db.prepare('SELECT id, quantity FROM inventory WHERE warehouse_id = ? AND sku_id = ?').get(warehouse.id, item.sku_id);
          if (existing) {
            db.prepare('UPDATE inventory SET quantity = quantity + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(item.quantity, existing.id);
          } else {
            db.prepare('INSERT INTO inventory (warehouse_id, sku_id, quantity) VALUES (?, ?, ?)').run(warehouse.id, item.sku_id, item.quantity);
          }
          db.prepare('INSERT INTO inventory_records (warehouse_id, sku_id, type, quantity, remark) VALUES (?, ?, ?, ?, ?)').run(warehouse.id, item.sku_id, 'purchase', item.quantity, `Purchase Order: ${order.order_no}`);
        });
      }
    }
    db.prepare('UPDATE purchase_orders SET status = ? WHERE id = ?').run(status, id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/purchase-orders/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM purchase_order_items WHERE order_id = ?').run(id);
    db.prepare('DELETE FROM purchase_orders WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/price-levels', (req, res) => {
  try {
    const levels = db.prepare('SELECT * FROM price_levels ORDER BY id').all();
    res.json({ success: true, data: levels });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/price-levels', (req, res) => {
  try {
    const { name, discount } = req.body;
    const result = db.prepare('INSERT INTO price_levels (name, discount) VALUES (?, ?)').run(name, discount);
    res.json({ success: true, data: { id: result.lastInsertRowid, name, discount } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/price-levels/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, discount } = req.body;
    db.prepare('UPDATE price_levels SET name = ?, discount = ? WHERE id = ?').run(name, discount, id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/price-levels/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM price_levels WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/product-prices', (req, res) => {
  try {
    const { product_id } = req.query;
    let sql = `SELECT pp.*, pl.name as level_name, pl.discount, p.style_number, p.name as product_name FROM product_prices pp JOIN price_levels pl ON pp.price_level_id = pl.id JOIN products p ON pp.product_id = p.id`;
    const params = [];
    if (product_id) {
      sql += ' WHERE pp.product_id = ?';
      params.push(product_id);
    }
    const prices = db.prepare(sql).all(...params);
    res.json({ success: true, data: prices });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/product-prices', (req, res) => {
  try {
    const { product_id, price_level_id, price } = req.body;
    const existing = db.prepare('SELECT id FROM product_prices WHERE product_id = ? AND price_level_id = ?').get(product_id, price_level_id);
    if (existing) {
      db.prepare('UPDATE product_prices SET price = ? WHERE id = ?').run(price, existing.id);
    } else {
      db.prepare('INSERT INTO product_prices (product_id, price_level_id, price) VALUES (?, ?, ?)').run(product_id, price_level_id, price);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/products/:id/price-batch', (req, res) => {
  try {
    const { id } = req.params;
    const { price_type, rate } = req.body;
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    let basePrice = 0;
    if (price_type === 'tag_price') basePrice = product.tag_price;
    else if (price_type === 'retail_price') basePrice = product.retail_price;
    else basePrice = product.cost_price;
    const newPrice = basePrice * rate;
    db.prepare('UPDATE products SET retail_price = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newPrice, id);
    res.json({ success: true, data: { new_price: newPrice } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/categories/:id/price-batch', (req, res) => {
  try {
    const { id } = req.params;
    const { price_type, rate } = req.body;
    const categoryProducts = db.prepare('SELECT * FROM products WHERE id IN (SELECT id FROM products)').all();
    const updates = [];
    categoryProducts.forEach(product => {
      let basePrice = 0;
      if (price_type === 'tag_price') basePrice = product.tag_price;
      else if (price_type === 'retail_price') basePrice = product.retail_price;
      else basePrice = product.cost_price;
      const newPrice = basePrice * rate;
      db.prepare('UPDATE products SET retail_price = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newPrice, product.id);
      updates.push({ id: product.id, new_price: newPrice });
    });
    res.json({ success: true, data: updates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/color-templates', (req, res) => {
  try {
    const templates = db.prepare('SELECT * FROM color_templates ORDER BY id DESC').all();
    res.json({ success: true, data: templates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/color-templates', (req, res) => {
  try {
    const { name, colors } = req.body;
    const result = db.prepare('INSERT INTO color_templates (name, colors) VALUES (?, ?)').run(name, JSON.stringify(colors));
    res.json({ success: true, data: { id: result.lastInsertRowid, name, colors } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/size-templates', (req, res) => {
  try {
    const templates = db.prepare('SELECT * FROM size_templates ORDER BY id DESC').all();
    res.json({ success: true, data: templates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/size-templates', (req, res) => {
  try {
    const { name, sizes } = req.body;
    const result = db.prepare('INSERT INTO size_templates (name, sizes) VALUES (?, ?)').run(name, JSON.stringify(sizes));
    res.json({ success: true, data: { id: result.lastInsertRowid, name, sizes } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/dashboard/stats', (req, res) => {
  try {
    const productCount = db.prepare('SELECT COUNT(*) as count FROM products WHERE status = ?').get('active').count;
    const skuCount = db.prepare('SELECT COUNT(*) as count FROM product_skus').get().count;
    const warehouseCount = db.prepare('SELECT COUNT(*) as count FROM warehouses').get().count;
    const lowStockCount = db.prepare('SELECT COUNT(*) as count FROM inventory WHERE quantity <= warning_threshold').get().count;
    const pendingOrderCount = db.prepare('SELECT COUNT(*) as count FROM purchase_orders WHERE status = ?').get('pending').count;
    const todayPurchase = db.prepare("SELECT COALESCE(SUM(total_amount), 0) as total FROM purchase_orders WHERE DATE(created_at) = DATE('now') AND status = 'completed'").get().total;
    res.json({
      success: true,
      data: {
        productCount,
        skuCount,
        warehouseCount,
        lowStockCount,
        pendingOrderCount,
        todayPurchase
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Clothing Management System API running on port ${PORT}`);
});