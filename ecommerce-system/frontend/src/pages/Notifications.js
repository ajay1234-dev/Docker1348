import React, { useState } from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Card, 
  CardContent, 
  CardHeader, 
  Button, 
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Divider,
  Alert
} from '@mui/material';
import { MarkunreadMailbox, Mail, Delete } from '@mui/icons-material';
import { useNotification } from '../contexts/NotificationContext';

const Notifications = () => {
  const { notifications, loading, markAsRead, markAllAsRead } = useNotification();
  const [error, setError] = useState('');

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markAsRead(notificationId);
    } catch (err) {
      setError('Failed to mark notification as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
    } catch (err) {
      setError('Failed to mark all notifications as read');
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'order_created':
        return 'primary';
      case 'order_updated':
        return 'info';
      case 'low_stock':
        return 'warning';
      case 'product_added':
        return 'success';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography variant="h4" align="center">Loading notifications...</Typography>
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h3" component="h1">
          Notifications
        </Typography>
        <Button 
          variant="outlined" 
          startIcon={<MarkunreadMailbox />}
          onClick={handleMarkAllAsRead}
          disabled={notifications.every(n => n.read)}
        >
          Mark All as Read
        </Button>
      </Box>

      {notifications.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h5" color="text.secondary">
            You have no notifications
          </Typography>
        </Box>
      ) : (
        <List>
          {notifications.map((notification) => (
            <React.Fragment key={notification._id}>
              <ListItem 
                sx={{ 
                  backgroundColor: notification.read ? 'inherit' : 'background.paper',
                  borderLeft: notification.read ? 'none' : '4px solid',
                  borderLeftColor: notification.read ? 'inherit' : 'primary.main',
                }}
              >
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="h6" component="span">
                        {notification.message}
                      </Typography>
                      <Chip 
                        label={notification.type.replace('_', ' ')} 
                        color={getTypeColor(notification.type)} 
                        size="small" 
                      />
                    </Box>
                  }
                  secondary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="caption" color="textSecondary">
                        {new Date(notification.createdAt).toLocaleString()}
                      </Typography>
                      <Box>
                        {!notification.read && (
                          <IconButton 
                            size="small" 
                            onClick={() => handleMarkAsRead(notification._id)}
                            title="Mark as read"
                          >
                            <Mail />
                          </IconButton>
                        )}
                        <IconButton 
                          size="small" 
                          color="error"
                          title="Delete"
                        >
                          <Delete />
                        </IconButton>
                      </Box>
                    </Box>
                  }
                />
              </ListItem>
              <Divider />
            </React.Fragment>
          ))}
        </List>
      )}
    </Container>
  );
};

export default Notifications;