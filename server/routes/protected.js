const express = require('express');
const { requireAdmin, requireManagerOrAdmin } = require('../middleware/auth');

const router = express.Router();

// Example protected route - accessible to all authenticated users
router.get('/dashboard', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the dashboard',
    user: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role
    },
    data: {
      totalUsers: 150,
      activeUsers: 120,
      revenue: 250000,
      growth: 15.5
    }
  });
});

// Manager and Admin only routes
router.get('/analytics', requireManagerOrAdmin, (req, res) => {
  res.json({
    success: true,
    message: 'Analytics data',
    data: {
      userEngagement: 85.2,
      conversionRate: 12.8,
      topPerformingFeatures: ['Portfolio', 'Reports', 'Alerts'],
      monthlyTrends: [
        { month: 'Jan', value: 100 },
        { month: 'Feb', value: 120 },
        { month: 'Mar', value: 135 },
        { month: 'Apr', value: 150 }
      ]
    }
  });
});

// Admin only routes
router.get('/admin/stats', requireAdmin, (req, res) => {
  res.json({
    success: true,
    message: 'Admin statistics',
    data: {
      systemHealth: 'Excellent',
      serverUptime: '99.9%',
      databaseSize: '2.5GB',
      activeConnections: 45,
      errorRate: 0.1,
      lastBackup: '2024-01-15T10:30:00Z'
    }
  });
});

// Example business logic routes
router.get('/portfolio', (req, res) => {
  res.json({
    success: true,
    message: 'Portfolio data',
    portfolio: {
      totalValue: 125000,
      assets: [
        { name: 'Stocks', value: 75000, percentage: 60 },
        { name: 'Bonds', value: 30000, percentage: 24 },
        { name: 'Cash', value: 20000, percentage: 16 }
      ],
      performance: {
        daily: 1.2,
        weekly: 3.5,
        monthly: 8.2,
        yearly: 15.8
      }
    }
  });
});

router.get('/transactions', (req, res) => {
  res.json({
    success: true,
    message: 'Transaction history',
    transactions: [
      {
        id: 1,
        type: 'Buy',
        symbol: 'AAPL',
        quantity: 10,
        price: 150.00,
        date: '2024-01-15T09:30:00Z',
        status: 'Completed'
      },
      {
        id: 2,
        type: 'Sell',
        symbol: 'GOOGL',
        quantity: 5,
        price: 2800.00,
        date: '2024-01-14T14:20:00Z',
        status: 'Completed'
      }
    ]
  });
});

// Role-based feature access
router.get('/features', (req, res) => {
  const baseFeatures = ['portfolio', 'transactions', 'reports'];
  const managerFeatures = ['analytics', 'user-management'];
  const adminFeatures = ['system-admin', 'user-roles', 'audit-logs'];

  let availableFeatures = [...baseFeatures];

  if (req.user.role === 'manager' || req.user.role === 'admin') {
    availableFeatures = [...availableFeatures, ...managerFeatures];
  }

  if (req.user.role === 'admin') {
    availableFeatures = [...availableFeatures, ...adminFeatures];
  }

  res.json({
    success: true,
    features: availableFeatures,
    userRole: req.user.role
  });
});

module.exports = router;
