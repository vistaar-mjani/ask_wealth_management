const axios = require('axios');
const jwt = require('jsonwebtoken');
const jwksClient = require('jwks-client').default;

// Azure AD configuration
const AZURE_CONFIG = {
  tenantId: process.env.AZURE_TENANT_ID,
  clientId: process.env.AZURE_CLIENT_ID,
  clientSecret: process.env.AZURE_CLIENT_SECRET,
  scope: process.env.AZURE_SCOPE || 'openid profile',
  redirectUri: process.env.AZURE_REDIRECT_URI,
  authority: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID || 'common'}`,
  jwksUri: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/discovery/v2.0/keys`
};
console.log(AZURE_CONFIG);

// JWKS client for token validation
const client = jwksClient({
  jwksUri: AZURE_CONFIG.jwksUri,
  cache: true,
  cacheMaxAge: 600000, // 10 minutes
  rateLimit: true,
  jwksRequestsPerMinute: 5
});

// Get signing key for JWT verification
function getKey(header, callback) {
  client.getSigningKey(header.kid, (err, key) => {
    if (err) {
      callback(err);
      return;
    }
    const signingKey = key.publicKey || key.rsaPublicKey;
    callback(null, signingKey);
  });
}

// Verify Azure AD token
async function verifyAzureToken(token) {
  return new Promise((resolve, reject) => {
    jwt.verify(token, getKey, {
      audience: AZURE_CONFIG.clientId,
      issuer: `https://login.microsoftonline.com/${AZURE_CONFIG.tenantId}/v2.0`,
      algorithms: ['RS256']
    }, (err, decoded) => {
      if (err) {
        reject(err);
      } else {
        resolve(decoded);
      }
    });
  });
}

// Get access token using authorization code
async function getAccessToken(code) {
  try {
    const tokenEndpoint = `${AZURE_CONFIG.authority}/oauth2/v2.0/token`;
    
    const params = new URLSearchParams({
      client_id: AZURE_CONFIG.clientId,
      client_secret: AZURE_CONFIG.clientSecret,
      code: code,
      redirect_uri: AZURE_CONFIG.redirectUri,
      grant_type: 'authorization_code',
      scope: AZURE_CONFIG.scope
    });

    const response = await axios.post(tokenEndpoint, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error getting access token:', error.response?.data || error.message);
    throw error;
  }
}

// Get user info from Azure AD
async function getUserInfo(accessToken) {
  try {
    const response = await axios.get('https://graph.microsoft.com/v1.0/me', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error getting user info:', error.response?.data || error.message);
    throw error;
  }
}

module.exports = {
  AZURE_CONFIG,
  verifyAzureToken,
  getAccessToken,
  getUserInfo
};
