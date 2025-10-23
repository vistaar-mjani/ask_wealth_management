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
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  IonProgressBar,
  IonChip,
  IonIcon
} from '@ionic/react';
import { trendingUpOutline, trendingDownOutline } from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { protectedService } from '../services/api';

interface Asset {
  name: string;
  value: number;
  percentage: number;
}

interface PortfolioData {
  totalValue: number;
  assets: Asset[];
  performance: {
    daily: number;
    weekly: number;
    monthly: number;
    yearly: number;
  };
}

const Portfolio: React.FC = () => {
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  const loadPortfolioData = async () => {
    try {
      setIsLoading(true);
      const response = await protectedService.getPortfolio();
      setPortfolioData(response.portfolio);
    } catch (error) {
      console.error('Error loading portfolio:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPortfolioData();
  }, []);

  const handleRefresh = async (event: CustomEvent) => {
    await loadPortfolioData();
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

  const getPerformanceColor = (value: number) => {
    return value >= 0 ? 'success' : 'danger';
  };

  const getPerformanceIcon = (value: number) => {
    return value >= 0 ? trendingUpOutline : trendingDownOutline;
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Portfolio</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div style={{ padding: '16px' }}>
          {/* Total Portfolio Value */}
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>Total Portfolio Value</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <h1 style={{ fontSize: '2.5rem', margin: '0', textAlign: 'center' }}>
                {portfolioData ? formatCurrency(portfolioData.totalValue) : '$0'}
              </h1>
            </IonCardContent>
          </IonCard>

          {/* Performance Overview */}
          {portfolioData && (
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Performance</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonGrid>
                  <IonRow>
                    <IonCol size="6" sizeMd="3">
                      <div style={{ textAlign: 'center' }}>
                        <IonChip color={getPerformanceColor(portfolioData.performance.daily)}>
                          <IonIcon icon={getPerformanceIcon(portfolioData.performance.daily)} />
                          <IonLabel>{formatPercentage(portfolioData.performance.daily)}</IonLabel>
                        </IonChip>
                        <p>Daily</p>
                      </div>
                    </IonCol>
                    <IonCol size="6" sizeMd="3">
                      <div style={{ textAlign: 'center' }}>
                        <IonChip color={getPerformanceColor(portfolioData.performance.weekly)}>
                          <IonIcon icon={getPerformanceIcon(portfolioData.performance.weekly)} />
                          <IonLabel>{formatPercentage(portfolioData.performance.weekly)}</IonLabel>
                        </IonChip>
                        <p>Weekly</p>
                      </div>
                    </IonCol>
                    <IonCol size="6" sizeMd="3">
                      <div style={{ textAlign: 'center' }}>
                        <IonChip color={getPerformanceColor(portfolioData.performance.monthly)}>
                          <IonIcon icon={getPerformanceIcon(portfolioData.performance.monthly)} />
                          <IonLabel>{formatPercentage(portfolioData.performance.monthly)}</IonLabel>
                        </IonChip>
                        <p>Monthly</p>
                      </div>
                    </IonCol>
                    <IonCol size="6" sizeMd="3">
                      <div style={{ textAlign: 'center' }}>
                        <IonChip color={getPerformanceColor(portfolioData.performance.yearly)}>
                          <IonIcon icon={getPerformanceIcon(portfolioData.performance.yearly)} />
                          <IonLabel>{formatPercentage(portfolioData.performance.yearly)}</IonLabel>
                        </IonChip>
                        <p>Yearly</p>
                      </div>
                    </IonCol>
                  </IonRow>
                </IonGrid>
              </IonCardContent>
            </IonCard>
          )}

          {/* Asset Allocation */}
          {portfolioData && (
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Asset Allocation</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                {portfolioData.assets.map((asset, index) => (
                  <div key={index} style={{ marginBottom: '1rem' }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '0.5rem'
                    }}>
                      <span style={{ fontWeight: 'bold' }}>{asset.name}</span>
                      <span>{formatCurrency(asset.value)} ({asset.percentage}%)</span>
                    </div>
                    <IonProgressBar 
                      value={asset.percentage / 100} 
                      color="primary"
                    />
                  </div>
                ))}
              </IonCardContent>
            </IonCard>
          )}

          {/* Loading State */}
          {isLoading && (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <IonSpinner name="crescent" />
              <p>Loading portfolio data...</p>
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Portfolio;
