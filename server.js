const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();

const dataFile = path.join(__dirname, 'data.json');

app.use(express.static('public'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Data merchandise dengan foto berkualitas
const merchandise = [
  {
    id: 1,
    name: "T-Shirt Lokal",
    band: "Slank",
    priceNumeric: 150000,
    price: "Rp 150.000",
    image: "https://images.unsplash.com/photo-1577720643272-265a6f253eac?w=400&h=400&fit=crop",
    category: "Clothing",
    description: "Kaos berkualitas premium dengan logo Slank. Material 100% cotton, nyaman dan tahan lama.",
    stock: 50
  },
  {
    id: 2,
    name: "Hoodie Limited Edition",
    band: "Navicula",
    priceNumeric: 350000,
    price: "Rp 350.000",
    image: "https://images.unsplash.com/photo-1520394645244-81cfa9c90908?w=400&h=400&fit=crop",
    category: "Clothing",
    description: "Hoodie edisi terbatas Navicula dengan desain eksklusif. Tersedia ukuran S-XXL.",
    stock: 30
  },
  {
    id: 3,
    name: "Vinyl Record",
    band: "Gigi",
    priceNumeric: 400000,
    price: "Rp 400.000",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop",
    category: "Music",
    description: "Rekaman vinyl berkualitas tinggi dengan sound terbaik. Cocok untuk kolektor musik.",
    stock: 20
  },
  {
    id: 4,
    name: "Topi Snapback",
    band: "Java Jive",
    priceNumeric: 120000,
    price: "Rp 120.000",
    image: "https://images.unsplash.com/photo-1562889335-ccaee141d2b1?w=400&h=400&fit=crop",
    category: "Accessories",
    description: "Topi snapback dengan desain eksklusif dan breathable material.",
    stock: 60
  },
  {
    id: 5,
    name: "Gelang Rubber",
    band: "Sheila On 7",
    priceNumeric: 50000,
    price: "Rp 50.000",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop",
    category: "Accessories",
    description: "Gelang rubber dengan warna cerah dan durabel. Set 2 pcs.",
    stock: 100
  },
  {
    id: 6,
    name: "Poster A1",
    band: "Slank",
    priceNumeric: 80000,
    price: "Rp 80.000",
    image: "https://images.unsplash.com/photo-1594177316848-37526cf285de?w=400&h=400&fit=crop",
    category: "Posters",
    description: "Poster A1 premium dengan kualitas cetak terbaik. Perfect untuk dekorasi kamar.",
    stock: 40
  },
  {
    id: 7,
    name: "Totebag Canvas",
    band: "Badai",
    priceNumeric: 180000,
    price: "Rp 180.000",
    image: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=400&h=400&fit=crop",
    category: "Accessories",
    description: "Totebag canvas dengan logo bordir dan desain minimalis yang stylish.",
    stock: 35
  },
  {
    id: 8,
    name: "Mug Ceramic",
    band: "Efek Rumah Kaca",
    priceNumeric: 100000,
    price: "Rp 100.000",
    image: "https://images.unsplash.com/photo-1572365992253-3cb3e56dd362?w=400&h=400&fit=crop",
    category: "Merchandise",
    description: "Mug keramik berkualitas tinggi dengan print desain band favorit Anda.",
    stock: 55
  },
  {
    id: 9,
    name: "Stiker Pack",
    band: "Padi",
    priceNumeric: 35000,
    price: "Rp 35.000",
    image: "https://images.unsplash.com/photo-1559056199-641a0ac8b3f4?w=400&h=400&fit=crop",
    category: "Merchandise",
    description: "Set 5 stiker waterproof dengan desain unik. Cocok untuk laptop atau ponsel.",
    stock: 80
  }
];

// Data storage functions
let appData = {
  merchandise: merchandise,
  orders: [],
  categories: ['Clothing', 'Music', 'Accessories', 'Posters', 'Merchandise']
};

// Load data from file jika ada
function loadData() {
  try {
    if (fs.existsSync(dataFile)) {
      const data = fs.readFileSync(dataFile, 'utf8');
      const loadedData = JSON.parse(data);
      appData.merchandise = loadedData.merchandise || merchandise;
      appData.orders = loadedData.orders || [];
      appData.categories = loadedData.categories || ['Clothing', 'Music', 'Accessories', 'Posters', 'Merchandise'];
      console.log('✅ Data loaded from file: ' + loadedData.merchandise.length + ' items');
    } else {
      console.log('ℹ️  Using default data');
    }
  } catch (error) {
    console.log('❌ Error loading data, using default:', error.message);
  }
}

// Save data to file
function saveData() {
  try {
    fs.writeFileSync(dataFile, JSON.stringify(appData, null, 2), 'utf8');
  } catch (error) {
    console.error('Error saving data:', error);
  }
}

// Generate tracking number
function generateTrackingNumber() {
  return 'TRK-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

loadData();

// Routes
app.get('/api/merchandise', (req, res) => {
  res.json(appData.merchandise);
});

app.get('/api/merchandise/:id', (req, res) => {
  const item = appData.merchandise.find(m => m.id === parseInt(req.params.id));
  if (!item) {
    return res.status(404).json({ error: 'Merchandise tidak ditemukan' });
  }
  res.json(item);
});

app.get('/api/categories', (req, res) => {
  const categories = [...new Set(appData.merchandise.map(m => m.category))];
  res.json(categories);
});

// Checkout endpoint
app.post('/api/checkout', (req, res) => {
  const { items, customer, paymentMethod } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Keranjang kosong' });
  }

  if (!customer || !customer.name || !customer.email || !customer.phone) {
    return res.status(400).json({ error: 'Data pelanggan tidak lengkap' });
  }

  const totalAmount = items.reduce((sum, item) => sum + item.priceNumeric * item.quantity, 0);
  const trackingNumber = generateTrackingNumber();

  const order = {
    id: 'ORD-' + Date.now(),
    trackingNumber: trackingNumber,
    timestamp: new Date().toISOString(),
    items: items,
    customer: customer,
    paymentMethod: paymentMethod,
    totalAmount: totalAmount,
    status: 'pending',
    shippingStatus: 'Menunggu Konfirmasi Pembayaran'
  };

  appData.orders.push(order);
  saveData();

  res.json({
    success: true,
    orderId: order.id,
    trackingNumber: trackingNumber,
    totalAmount: totalAmount,
    message: 'Pesanan berhasil dibuat'
  });
});

// Get all orders
app.get('/api/orders', (req, res) => {
  res.json(appData.orders);
});

// Get order by ID
app.get('/api/orders/:id', (req, res) => {
  const order = appData.orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Pesanan tidak ditemukan' });
  }
  res.json(order);
});

// Update order status
app.put('/api/orders/:id/status', (req, res) => {
  const { status, shippingStatus } = req.body;
  const order = appData.orders.find(o => o.id === req.params.id);

  if (!order) {
    return res.status(404).json({ error: 'Pesanan tidak ditemukan' });
  }

  if (status) order.status = status;
  if (shippingStatus) order.shippingStatus = shippingStatus;

  saveData();
  res.json(order);
});

// Get dashboard stats
app.get('/api/stats', (req, res) => {
  const totalOrders = appData.orders.length;
  const totalRevenue = appData.orders.reduce((sum, order) => sum + order.totalAmount, 0);
  const totalProducts = merchandise.length;
  const totalCategories = appData.categories.length;

  res.json({
    totalOrders,
    totalRevenue,
    totalProducts,
    totalCategories,
    orders: appData.orders
  });
});

// ==== KATEGORI MANAGEMENT ====

// Get all categories
app.get('/api/categories-all', (req, res) => {
  res.json(appData.categories);
});

// Add new category
app.post('/api/categories', (req, res) => {
  const { name } = req.body;

  if (!name || name.trim() === '') {
    return res.status(400).json({ error: 'Nama kategori tidak boleh kosong' });
  }

  if (appData.categories.includes(name)) {
    return res.status(400).json({ error: 'Kategori sudah ada' });
  }

  appData.categories.push(name);
  saveData();

  res.json({
    success: true,
    message: 'Kategori berhasil ditambahkan',
    categories: appData.categories
  });
});

// Delete category
app.delete('/api/categories/:name', (req, res) => {
  const index = appData.categories.indexOf(req.params.name);

  if (index === -1) {
    return res.status(404).json({ error: 'Kategori tidak ditemukan' });
  }

  appData.categories.splice(index, 1);
  saveData();

  res.json({
    success: true,
    message: 'Kategori berhasil dihapus',
    categories: appData.categories
  });
});

// ==== MERCHANDISE MANAGEMENT ====

// Add new product
app.post('/api/merchandise', (req, res) => {
  const { name, band, price, priceNumeric, image, category, description, stock } = req.body;

  if (!name || !band || !priceNumeric || !category) {
    return res.status(400).json({ error: 'Data produk tidak lengkap' });
  }

  const newProduct = {
    id: Math.max(...appData.merchandise.map(m => m.id), 0) + 1,
    name,
    band,
    priceNumeric,
    price: `Rp ${priceNumeric.toLocaleString('id-ID')}`,
    image: image || 'https://via.placeholder.com/300x300?text=' + encodeURIComponent(name),
    category,
    description: description || '',
    stock: stock || 50
  };

  appData.merchandise.push(newProduct);
  saveData();

  res.json({
    success: true,
    message: 'Produk berhasil ditambahkan',
    product: newProduct
  });
});

// Update product
app.put('/api/merchandise/:id', (req, res) => {
  const product = appData.merchandise.find(m => m.id === parseInt(req.params.id));

  if (!product) {
    return res.status(404).json({ error: 'Produk tidak ditemukan' });
  }

  const { name, band, priceNumeric, image, category, description, stock } = req.body;

  if (name) product.name = name;
  if (band) product.band = band;
  if (priceNumeric) {
    product.priceNumeric = priceNumeric;
    product.price = `Rp ${priceNumeric.toLocaleString('id-ID')}`;
  }
  if (image) product.image = image;
  if (category) product.category = category;
  if (description) product.description = description;
  if (stock !== undefined) product.stock = stock;

  saveData();

  res.json({
    success: true,
    message: 'Produk berhasil diupdate',
    product
  });
});

// Delete product
app.delete('/api/merchandise/:id', (req, res) => {
  const index = appData.merchandise.findIndex(m => m.id === parseInt(req.params.id));

  if (index === -1) {
    return res.status(404).json({ error: 'Produk tidak ditemukan' });
  }

  const deleted = appData.merchandise.splice(index, 1);
  saveData();

  res.json({
    success: true,
    message: 'Produk berhasil dihapus',
    product: deleted[0]
  });
});

app.listen(3000, () => {
  console.log('🎵 Galeri Merchandise Band Indonesia berjalan di http://localhost:3000');
});
