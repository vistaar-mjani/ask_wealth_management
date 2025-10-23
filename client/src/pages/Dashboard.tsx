import React, { useState, useEffect } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonButton,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  IonChip,
  IonLabel
} from '@ionic/react';
import {
  personCircleOutline,
  logOutOutline,
  refreshOutline,
  trendingUpOutline,
  peopleOutline,
  cashOutline,
  analyticsOutline
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { protectedService } from '../services/api';

interface DashboardData {
  totalUsers: number;
  activeUsers: number;
  revenue: number;
  growth: number;
}

const Dashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user, logout } = useAuth();
  const history = useHistory();

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const response = await protectedService.getDashboard();
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleLogout = async () => {
    await logout();
    history.replace('/login');
  };

  const handleRefresh = async (event: CustomEvent) => {
    await loadDashboardData();
    event.detail.complete();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Dashboard</IonTitle>
          <div slot="end" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <IonChip color="primary">
              <IonLabel>{user?.role}</IonLabel>
            </IonChip>
            <IonButton fill="clear" onClick={handleLogout}>
              <IonIcon icon={logOutOutline} />
            </IonButton>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div style={{ padding: '16px' }}>
          {/* Welcome Section */}
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>
                Welcome back, {user?.name || user?.email}!
              </IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <p>Here's an overview of your wealth management portal.</p>
            </IonCardContent>
          </IonCard>

          {/* Stats Grid */}
          <IonGrid>
            <IonRow>
              <IonCol size="6" sizeMd="3">
                <IonCard>
                  <IonCardContent style={{ textAlign: 'center' }}>
                    <IonIcon 
                      icon={peopleOutline} 
                      style={{ fontSize: '2rem', color: 'var(--ion-color-primary)' }}
                    />
                    <h3>{dashboardData?.totalUsers || 0}</h3>
                    <p>Total Users</p>
                  </IonCardContent>
                </IonCard>
              </IonCol>
              
              <IonCol size="6" sizeMd="3">
                <IonCard>
                  <IonCardContent style={{ textAlign: 'center' }}>
                    <IonIcon 
                      icon={personCircleOutline} 
                      style={{ fontSize: '2rem', color: 'var(--ion-color-success)' }}
                    />
                    <h3>{dashboardData?.activeUsers || 0}</h3>
                    <p>Active Users</p>
                  </IonCardContent>
                </IonCard>
              </IonCol>
              
              <IonCol size="6" sizeMd="3">
                <IonCard>
                  <IonCardContent style={{ textAlign: 'center' }}>
                    <IonIcon 
                      icon={cashOutline} 
                      style={{ fontSize: '2rem', color: 'var(--ion-color-warning)' }}
                    />
                    <h3>{dashboardData ? formatCurrency(dashboardData.revenue) : '$0'}</h3>
                    <p>Revenue</p>
                  </IonCardContent>
                </IonCard>
              </IonCol>
              
              <IonCol size="6" sizeMd="3">
                <IonCard>
                  <IonCardContent style={{ textAlign: 'center' }}>
                    <IonIcon 
                      icon={trendingUpOutline} 
                      style={{ fontSize: '2rem', color: 'var(--ion-color-secondary)' }}
                    />
                    <h3>{dashboardData ? formatPercentage(dashboardData.growth) : '0%'}</h3>
                    <p>Growth</p>
                  </IonCardContent>
                </IonCard>
              </IonCol>
            </IonRow>
          </IonGrid>

          {/* Quick Actions */}
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>Quick Actions</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <IonGrid>
                <IonRow>
                  <IonCol size="6" sizeMd="4">
                    <IonButton 
                      expand="block" 
                      fill="outline"
                      onClick={() => history.push('/portfolio')}
                    >
                      View Portfolio
                    </IonButton>
                  </IonCol>
                  <IonCol size="6" sizeMd="4">
                    <IonButton 
                      expand="block" 
                      fill="outline"
                      onClick={() => history.push('/transactions')}
                    >
                      View Transactions
                    </IonButton>
                  </IonCol>
                  <IonCol size="6" sizeMd="4">
                    <IonButton 
                      expand="block" 
                      fill="outline"
                      onClick={() => history.push('/profile')}
                    >
                      Profile Settings
                    </IonButton>
                  </IonCol>
                </IonRow>
              </IonGrid>
            </IonCardContent>
          </IonCard>

          {/* Loading State */}
          {isLoading && (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <IonSpinner name="crescent" />
              <p>Loading dashboard data...</p>
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Dashboard;
