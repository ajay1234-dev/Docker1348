import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Grid, 
  Card, 
  CardContent, 
  CardHeader, 
  Button, 
  Tabs, 
  Tab,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert
} from '@mui/material';
import api from '../services/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form states for adding products
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    quantity: '',
    sku: '',
    images: [],
    minStockLevel: 10,
  });

  // Form states for updating products
  const [editingProduct, setEditingProduct] = useState(null);
  const [updatedProduct, setUpdatedProduct] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [productsRes, ordersRes] = await Promise.all([
          api.get('/api/inventory'),
          api.get('/api/orders')
        ]);
        
        setProducts(productsRes.data.products);
        setOrders(ordersRes.data);
        setError('');
      } catch (err) {
        setError('Failed to fetch data');
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/inventory', {
        ...newProduct,
        price: parseFloat(newProduct.price),
        quantity: parseInt(newProduct.quantity),
        minStockLevel: parseInt(newProduct.minStockLevel),
      });
      
      // Refresh products list
      const response = await api.get('/api/inventory');
      setProducts(response.data.products);
      
      // Reset form
      setNewProduct({
        name: '',
        description: '',
        price: '',
        category: '',
        quantity: '',
        sku: '',
        images: [],
        minStockLevel: 10,
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add product');
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/api/inventory/${editingProduct._id}`, {
        ...updatedProduct,
        price: parseFloat(updatedProduct.price),
        quantity: parseInt(updatedProduct.quantity),
        minStockLevel: parseInt(updatedProduct.minStockLevel),
      });
      
      // Refresh products list
      const response = await api.get('/api/inventory');
      setProducts(response.data.products);
      
      // Close edit form
      setEditingProduct(null);
      setUpdatedProduct({});
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update product');
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await api.delete(`/api/inventory/${productId}`);
      
      // Refresh products list
      const response = await api.get('/api/inventory');
      setProducts(response.data.products);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete product');
    }
  };

  const handleStartEdit = (product) => {
    setEditingProduct(product);
    setUpdatedProduct({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      quantity: product.quantity,
      sku: product.sku,
      minStockLevel: product.minStockLevel,
    });
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setUpdatedProduct({});
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography variant="h4" align="center">Loading dashboard...</Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom align="center">
        Admin Dashboard
      </Typography>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="admin dashboard tabs">
          <Tab label="Products" />
          <Tab label="Orders" />
          <Tab label="Inventory" />
        </Tabs>
      </Box>

      {activeTab === 0 && (
        <Box className="admin-panel">
          <Typography variant="h4" gutterBottom>Product Management</Typography>
          
          {/* Add Product Form */}
          <Card sx={{ mb: 3 }}>
            <CardHeader title="Add New Product" />
            <CardContent>
              <form onSubmit={handleAddProduct}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Product Name"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="SKU"
                      value={newProduct.sku}
                      onChange={(e) => setNewProduct({...newProduct, sku: e.target.value})}
                      required
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Description"
                      multiline
                      rows={3}
                      value={newProduct.description}
                      onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Price"
                      type="number"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Quantity"
                      type="number"
                      value={newProduct.quantity}
                      onChange={(e) => setNewProduct({...newProduct, quantity: e.target.value})}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Category"
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Minimum Stock Level"
                      type="number"
                      value={newProduct.minStockLevel}
                      onChange={(e) => setNewProduct({...newProduct, minStockLevel: e.target.value})}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Button type="submit" variant="contained" color="primary">
                      Add Product
                    </Button>
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>

          {/* Products List */}
          <Card className="admin-card">
            <CardHeader title="All Products" />
            <CardContent>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Product</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Price</TableCell>
                      <TableCell>Stock</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {products.map((product) => (
                      <React.Fragment key={product._id}>
                        {editingProduct?._id === product._id ? (
                          <TableRow>
                            <TableCell colSpan={5}>
                              <form onSubmit={handleUpdateProduct}>
                                <Grid container spacing={2} alignItems="center">
                                  <Grid item xs={3}>
                                    <TextField
                                      fullWidth
                                      label="Name"
                                      value={updatedProduct.name}
                                      onChange={(e) => setUpdatedProduct({...updatedProduct, name: e.target.value})}
                                    />
                                  </Grid>
                                  <Grid item xs={2}>
                                    <TextField
                                      fullWidth
                                      label="Category"
                                      value={updatedProduct.category}
                                      onChange={(e) => setUpdatedProduct({...updatedProduct, category: e.target.value})}
                                    />
                                  </Grid>
                                  <Grid item xs={2}>
                                    <TextField
                                      fullWidth
                                      label="Price"
                                      type="number"
                                      value={updatedProduct.price}
                                      onChange={(e) => setUpdatedProduct({...updatedProduct, price: e.target.value})}
                                    />
                                  </Grid>
                                  <Grid item xs={2}>
                                    <TextField
                                      fullWidth
                                      label="Quantity"
                                      type="number"
                                      value={updatedProduct.quantity}
                                      onChange={(e) => setUpdatedProduct({...updatedProduct, quantity: e.target.value})}
                                    />
                                  </Grid>
                                  <Grid item xs={3}>
                                    <Box>
                                      <Button type="submit" variant="contained" size="small" sx={{ mr: 1 }}>
                                        Save
                                      </Button>
                                      <Button variant="outlined" size="small" onClick={handleCancelEdit}>
                                        Cancel
                                      </Button>
                                    </Box>
                                  </Grid>
                                </Grid>
                              </form>
                            </TableCell>
                          </TableRow>
                        ) : (
                          <TableRow key={product._id}>
                            <TableCell>
                              <strong>{product.name}</strong>
                              <br />
                              <small>{product.sku}</small>
                            </TableCell>
                            <TableCell>{product.category}</TableCell>
                            <TableCell>${product.price.toFixed(2)}</TableCell>
                            <TableCell>{product.quantity}</TableCell>
                            <TableCell>
                              <Button 
                                variant="outlined" 
                                size="small" 
                                onClick={() => handleStartEdit(product)}
                                sx={{ mr: 1 }}
                              >
                                Edit
                              </Button>
                              <Button 
                                variant="outlined" 
                                color="error" 
                                size="small"
                                onClick={() => handleDeleteProduct(product._id)}
                              >
                                Delete
                              </Button>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Box>
      )}

      {activeTab === 1 && (
        <Box className="admin-panel">
          <Typography variant="h4" gutterBottom>Order Management</Typography>
          
          <Card className="admin-card">
            <CardHeader title="All Orders" />
            <CardContent>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Order ID</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Total</TableCell>
                      <TableCell>Customer</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order._id}>
                        <TableCell>#{order._id.substring(0, 8)}...</TableCell>
                        <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>{order.status}</TableCell>
                        <TableCell>${order.totalAmount.toFixed(2)}</TableCell>
                        <TableCell>{order.userId}</TableCell>
                        <TableCell>
                          <Button variant="outlined" size="small">
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Box>
      )}

      {activeTab === 2 && (
        <Box className="admin-panel">
          <Typography variant="h4" gutterBottom>Inventory Management</Typography>
          
          <Card className="admin-card">
            <CardHeader title="Low Stock Items" />
            <CardContent>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Product</TableCell>
                      <TableCell>Current Stock</TableCell>
                      <TableCell>Min Stock Level</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {products
                      .filter(product => product.quantity <= product.minStockLevel)
                      .map((product) => (
                        <TableRow key={product._id}>
                          <TableCell>{product.name}</TableCell>
                          <TableCell>{product.quantity}</TableCell>
                          <TableCell>{product.minStockLevel}</TableCell>
                          <TableCell>
                            <Typography color="error">Low Stock</Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Box>
      )}
    </Container>
  );
};

export default AdminDashboard;