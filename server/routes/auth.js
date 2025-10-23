const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { AZURE_CONFIG, getAccessToken, getUserInfo } = require('../config/azure');

const router = express.Router();

// Generate Azure AD login URL
router.get('/login', (req, res) => {
  const loginUrl = `${AZURE_CONFIG.authority}/oauth2/v2.0/authorize?` +
    `client_id=${AZURE_CONFIG.clientId}&` +
    `response_type=code&` +
    `redirect_uri=${encodeURIComponent(AZURE_CONFIG.redirectUri)}&` +
    `response_mode=query&` +
    `scope=${encodeURIComponent(AZURE_CONFIG.scope)}&` +
    `state=12345`;
  
  console.log(loginUrl);

  res.json({ loginUrl });
});

// Handle Azure AD callback
router.post('/callback', [
  body('code').notEmpty().withMessage('Authorization code is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { code } = req.body;

    // Exchange authorization code for access token
    const tokenResponse = await getAccessToken(code);
    const { access_token, id_token } = tokenResponse;

    // Get user information from Microsoft Graph
    const userInfo = await getUserInfo(access_token);

    // Check if user exists in database
    let userResult = await pool.query(
      'SELECT id, email, role, is_active FROM users WHERE email = $1',
      [userInfo.mail || userInfo.userPrincipalName]
    );

    let user;
    if (userResult.rows.length === 0) {
      // Create new user
      const newUserResult = await pool.query(
        'INSERT INTO users (email, name, azure_id, role, is_active) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, role, is_active',
        [
          userInfo.mail || userInfo.userPrincipalName,
          userInfo.displayName,
          userInfo.id,
          'user', // default role
          true
        ]
      );
      user = newUserResult.rows[0];
    } else {
      user = userResult.rows[0];
      
      if (!user.is_active) {
        return res.status(401).json({ error: 'User account is inactive' });
      }

      // Update last login
      await pool.query(
        'UPDATE users SET last_login = NOW() WHERE id = $1',
        [user.id]
      );
    }

    // Generate JWT token
    const jwtToken = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.json({
      success: true,
      token: jwtToken,
      user: {
        id: user.id,
        email: user.email,
        name: userInfo.displayName,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ 
      error: 'Authentication failed',
      details: error.message 
    });
  }
});

// Logout endpoint
router.post('/logout', (req, res) => {
  // In a stateless JWT system, logout is handled client-side
  // You could implement token blacklisting here if needed
  res.json({ success: true, message: 'Logged out successfully' });
});

// Verify token endpoint
router.get('/verify', (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ 
      valid: true, 
      user: {
        id: decoded.userId,
        email: decoded.email,
        role: decoded.role
      }
    });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router;
