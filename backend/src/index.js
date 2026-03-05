const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { db, auth } = require('./firebase');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

const productRoutes = require('./routes/product.routes');
const categoryRoutes = require('./routes/category.routes');
const uploadRoutes = require('./routes/upload.routes');

app.use(cors());
app.use(express.json());

app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/upload', uploadRoutes);

// Basic route
app.get('/', (req, res) => {
  res.send('Zed Cart Backend is running!');
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
