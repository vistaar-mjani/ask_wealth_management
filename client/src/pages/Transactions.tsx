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
  IonList,
  IonItem,
  IonLabel,
  IonChip,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  IonIcon
} from '@ionic/react';
import { arrowUpOutline, arrowDownOutline } from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { protectedService } from '../services/api';

interface Transaction {
  id: number;
  type: 'Buy' | 'Sell';
  symbol: string;
  quantity: number;
  price: number;
  date: string;
  status: string;
}

const Transactions: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  const loadTransactions = async () => {
    try {
      setIsLoading(true);
      const response = await protectedService.getTransactions();
      setTransactions(response.transactions);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const handleRefresh = async (event: CustomEvent) => {
    await loadTransactions();
    event.detail.complete();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTransactionColor = (type: string) => {
    return type === 'Buy' ? 'success' : 'danger';
  };

  const getTransactionIcon = (type: string) => {
    return type === 'Buy' ? arrowUpOutline : arrowDownOutline;
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'failed':
        return 'danger';
      default:
        return 'medium';
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Transactions</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div style={{ padding: '16px' }}>
          {/* Summary Card */}
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>Transaction Summary</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <p>Total Transactions: {transactions.length}</p>
              <p>Recent Activity: {transactions.filter(t => 
                new Date(t.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
              ).length} in the last 7 days</p>
            </IonCardContent>
          </IonCard>

          {/* Transactions List */}
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>Recent Transactions</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              {isLoading ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <IonSpinner name="crescent" />
                  <p>Loading transactions...</p>
                </div>
              ) : transactions.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <p>No transactions found</p>
                </div>
              ) : (
                <IonList>
                  {transactions.map((transaction) => (
                    <IonItem key={transaction.id}>
                      <IonLabel>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <IonIcon 
                            icon={getTransactionIcon(transaction.type)}
                            color={getTransactionColor(transaction.type)}
                          />
                          <div>
                            <h3>{transaction.type} {transaction.symbol}</h3>
                            <p>
                              {transaction.quantity} shares @ {formatCurrency(transaction.price)}
                            </p>
                            <p style={{ fontSize: '0.875rem', color: 'var(--ion-color-medium)' }}>
                              {formatDate(transaction.date)}
                            </p>
                          </div>
                        </div>
                      </IonLabel>
                      <div slot="end" style={{ textAlign: 'right' }}>
                        <IonChip color={getStatusColor(transaction.status)}>
                          {transaction.status}
                        </IonChip>
                        <p style={{ 
                          fontSize: '0.875rem', 
                          color: 'var(--ion-color-medium)',
                          margin: '0.5rem 0 0 0'
                        }}>
                          Total: {formatCurrency(transaction.quantity * transaction.price)}
                        </p>
                      </div>
                    </IonItem>
                  ))}
                </IonList>
              )}
            </IonCardContent>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Transactions;
