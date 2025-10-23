import React, { useState, useEffect } from 'react';
import {
  IonPage,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonSpinner,
  IonAlert,
  IonIcon
} from '@ionic/react';
import { logInOutline, businessOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';

const Login: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const { isAuthenticated, login } = useAuth();
  const history = useHistory();

  useEffect(() => {
    if (isAuthenticated) {
      history.replace('/dashboard');
    }
  }, [isAuthenticated, history]);

  const handleAzureLogin = async () => {
    try {
      setIsLoading(true);
      
      // Get Azure AD login URL
      const loginUrl = await authService.getLoginUrl();
      console.log(loginUrl);
      
      // Open Azure AD login in a popup
      const popup = window.open(
        loginUrl,
        'azure-login',
        'width=500,height=600,scrollbars=yes,resizable=yes'
      );

      // Listen for the popup to close and check for authorization code
      const checkClosed = setInterval(() => {
        if (popup?.closed) {
          clearInterval(checkClosed);
          setIsLoading(false);
          
          // Check if we have the authorization code in the URL
          const urlParams = new URLSearchParams(window.location.search);
          const code = urlParams.get('code');
          
          if (code) {
            handleCallback(code);
          }
        }
      }, 1000);

    } catch (error) {
      console.error('Login error:', error);
      setAlertMessage('Failed to initiate login. Please try again.');
      setShowAlert(true);
      setIsLoading(false);
    }
  };

  const handleCallback = async (code: string) => {
    try {
      setIsLoading(true);
      
      const response = await authService.handleCallback(code);
      
      if (response.success) {
        await login(response.token, response.user);
        history.replace('/dashboard');
      } else {
        setAlertMessage('Login failed. Please try again.');
        setShowAlert(true);
      }
    } catch (error) {
      console.error('Callback error:', error);
      setAlertMessage('Login failed. Please try again.');
      setShowAlert(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div className="login-container" style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'center', 
          alignItems: 'center', 
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}>
          <IonCard style={{ width: '100%', maxWidth: '400px', margin: '0 auto' }}>
            <IonCardHeader>
              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <IonIcon 
                  icon={businessOutline} 
                  style={{ fontSize: '4rem', color: 'var(--ion-color-primary)' }}
                />
              </div>
              <IonCardTitle style={{ textAlign: 'center', fontSize: '1.5rem' }}>
                ASK Wealth Management
              </IonCardTitle>
            </IonCardHeader>
            
            <IonCardContent>
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <p style={{ color: 'var(--ion-color-medium)', margin: '0' }}>
                  Sign in with your Azure account to access your portfolio
                </p>
              </div>

              <IonButton
                expand="block"
                size="large"
                onClick={handleAzureLogin}
                disabled={isLoading}
                style={{ marginBottom: '1rem' }}
              >
                {isLoading ? (
                  <IonSpinner name="crescent" />
                ) : (
                  <>
                    <IonIcon icon={logInOutline} slot="start" />
                    Sign in with Azure AD
                  </>
                )}
              </IonButton>

              <div style={{ 
                textAlign: 'center', 
                fontSize: '0.875rem', 
                color: 'var(--ion-color-medium)',
                marginTop: '1rem'
              }}>
                <p>Secure authentication powered by Microsoft Azure Entra ID</p>
              </div>
            </IonCardContent>
          </IonCard>
        </div>

        <IonAlert
          isOpen={showAlert}
          onDidDismiss={() => setShowAlert(false)}
          header="Login Error"
          message={alertMessage}
          buttons={['OK']}
        />
      </IonContent>
    </IonPage>
  );
};

export default Login;
