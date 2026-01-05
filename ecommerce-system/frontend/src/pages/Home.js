import React from 'react';
import { Container, Typography, Box, Grid, Card, CardContent, CardMedia, Button } from '@mui/material';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h2" component="h1" gutterBottom>
          Welcome to E-Commerce Store
        </Typography>
        <Typography variant="h5" color="text.secondary" paragraph>
          Discover amazing products at great prices
        </Typography>
      </Box>

      <Box sx={{ mb: 6 }}>
        <Typography variant="h4" component="h2" gutterBottom align="center">
          Featured Products
        </Typography>
        <Grid container spacing={3}>
          {/* Sample product cards - in a real app, these would come from an API */}
          {[1, 2, 3, 4].map((item) => (
            <Grid item xs={12} sm={6} md={3} key={item}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={`https://via.placeholder.com/300x200?text=Product+${item}`}
                  alt={`Product ${item}`}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography gutterBottom variant="h6" component="h3">
                    Product {item}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    This is a sample product description for product {item}.
                  </Typography>
                  <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
                    $49.99
                  </Typography>
                </CardContent>
                <Box sx={{ p: 2 }}>
                  <Button 
                    variant="contained" 
                    fullWidth
                    component={Link}
                    to="/products"
                  >
                    View Product
                  </Button>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h4" component="h2" gutterBottom>
          Why Shop With Us?
        </Typography>
        <Grid container spacing={4} sx={{ mt: 2 }}>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" gutterBottom>Fast Shipping</Typography>
            <Typography color="text.secondary">
              Get your products delivered quickly with our express shipping options.
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" gutterBottom>Secure Payment</Typography>
            <Typography color="text.secondary">
              Your payment information is always protected with industry-standard encryption.
            </Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" gutterBottom>Easy Returns</Typography>
            <Typography color="text.secondary">
              Not satisfied? Return your items within 30 days for a full refund.
            </Typography>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default Home;