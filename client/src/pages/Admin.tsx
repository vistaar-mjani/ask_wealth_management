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
  IonButton,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonAlert,
  IonSelect,
  IonSelectOption
} from '@ionic/react';
import { 
  peopleOutline, 
  analyticsOutline, 
  settingsOutline,
  refreshOutline,
  checkmarkCircleOutline,
  closeCircleOutline
} from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { protectedService, userService } from '../services/api';

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  is_active: boolean;
  created_at: string;
  last_login: string;
}

interface AdminStats {
  systemHealth: string;
  serverUptime: string;
  databaseSize: string;
  activeConnections: number;
  errorRate: number;
  lastBackup: string;
}

const Admin: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const { user } = useAuth();

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Load users and admin stats in parallel
      const [usersResponse, statsResponse] = await Promise.all([
        userService.getUsers(),
        protectedService.getAdminStats()
      ]);
      
      setUsers(usersResponse.users);
      setAdminStats(statsResponse.data);
    } catch (error) {
      console.error('Error loading admin data:', error);
      setAlertMessage('Failed to load admin data');
      setShowAlert(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRefresh = async (event: CustomEvent) => {
    await loadData();
    event.detail.complete();
  };

  const handleRoleChange = async (userId: number, newRole: string) => {
    try {
      await userService.updateUserRole(userId, newRole);
      setAlertMessage('User role updated successfully');
      setShowAlert(true);
      await loadData(); // Refresh data
    } catch (error) {
      console.error('Error updating user role:', error);
      setAlertMessage('Failed to update user role');
      setShowAlert(true);
    }
  };

  const handleStatusToggle = async (userId: number) => {
    try {
      await userService.updateUserStatus(userId);
      setAlertMessage('User status updated successfully');
      setShowAlert(true);
      await loadData(); // Refresh data
    } catch (error) {
      console.error('Error updating user status:', error);
      setAlertMessage('Failed to update user status');
      setShowAlert(true);
    }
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

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'danger';
      case 'manager':
        return 'warning';
      case 'user':
        return 'primary';
      default:
        return 'medium';
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'success' : 'danger';
  };

  const getStatusIcon = (isActive: boolean) => {
    return isActive ? checkmarkCircleOutline : closeCircleOutline;
  };

  // Only show admin page to admin users
  if (user?.role !== 'admin') {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonTitle>Access Denied</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent>
          <div style={{ padding: '16px', textAlign: 'center' }}>
            <IonCard>
              <IonCardContent>
                <h2>Access Denied</h2>
                <p>You don't have permission to access this page.</p>
              </IonCardContent>
            </IonCard>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Admin Panel</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div style={{ padding: '16px' }}>
          {/* System Stats */}
          {adminStats && (
            <IonCard>
              <IonCardHeader>
                <IonCardTitle>System Statistics</IonCardTitle>
              </IonCardHeader>
              <IonCardContent>
                <IonGrid>
                  <IonRow>
                    <IonCol size="6" sizeMd="3">
                      <div style={{ textAlign: 'center' }}>
                        <IonIcon 
                          icon={analyticsOutline} 
                          style={{ fontSize: '2rem', color: 'var(--ion-color-primary)' }}
                        />
                        <h3>{adminStats.systemHealth}</h3>
                        <p>System Health</p>
                      </div>
                    </IonCol>
                    <IonCol size="6" sizeMd="3">
                      <div style={{ textAlign: 'center' }}>
                        <IonIcon 
                          icon={settingsOutline} 
                          style={{ fontSize: '2rem', color: 'var(--ion-color-success)' }}
                        />
                        <h3>{adminStats.serverUptime}</h3>
                        <p>Server Uptime</p>
                      </div>
                    </IonCol>
                    <IonCol size="6" sizeMd="3">
                      <div style={{ textAlign: 'center' }}>
                        <IonIcon 
                          icon={peopleOutline} 
                          style={{ fontSize: '2rem', color: 'var(--ion-color-warning)' }}
                        />
                        <h3>{adminStats.activeConnections}</h3>
                        <p>Active Connections</p>
                      </div>
                    </IonCol>
                    <IonCol size="6" sizeMd="3">
                      <div style={{ textAlign: 'center' }}>
                        <IonIcon 
                          icon={refreshOutline} 
                          style={{ fontSize: '2rem', color: 'var(--ion-color-secondary)' }}
                        />
                        <h3>{adminStats.errorRate}%</h3>
                        <p>Error Rate</p>
                      </div>
                    </IonCol>
                  </IonRow>
                </IonGrid>
              </IonCardContent>
            </IonCard>
          )}

          {/* Users Management */}
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>User Management</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              {isLoading ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <IonSpinner name="crescent" />
                  <p>Loading users...</p>
                </div>
              ) : (
                <IonList>
                  {users.map((user) => (
                    <IonItem key={user.id}>
                      <IonLabel>
                        <h3>{user.name}</h3>
                        <p>{user.email}</p>
                        <p style={{ fontSize: '0.875rem', color: 'var(--ion-color-medium)' }}>
                          Created: {formatDate(user.created_at)}
                          {user.last_login && ` • Last login: ${formatDate(user.last_login)}`}
                        </p>
                      </IonLabel>
                      <div slot="end" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <IonChip color={getRoleColor(user.role)}>
                          {user.role}
                        </IonChip>
                        <IonChip color={getStatusColor(user.is_active)}>
                          <IonIcon icon={getStatusIcon(user.is_active)} />
                          <IonLabel>{user.is_active ? 'Active' : 'Inactive'}</IonLabel>
                        </IonChip>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <IonSelect
                            value={user.role}
                            onSelectionChange={(e) => handleRoleChange(user.id, e.detail.value)}
                            placeholder="Role"
                          >
                            <IonSelectOption value="user">User</IonSelectOption>
                            <IonSelectOption value="manager">Manager</IonSelectOption>
                            <IonSelectOption value="admin">Admin</IonSelectOption>
                          </IonSelect>
                          <IonButton
                            size="small"
                            fill="outline"
                            onClick={() => handleStatusToggle(user.id)}
                          >
                            {user.is_active ? 'Deactivate' : 'Activate'}
                          </IonButton>
                        </div>
                      </div>
                    </IonItem>
                  ))}
                </IonList>
              )}
            </IonCardContent>
          </IonCard>
        </div>

        <IonAlert
          isOpen={showAlert}
          onDidDismiss={() => setShowAlert(false)}
          header="Admin Action"
          message={alertMessage}
          buttons={['OK']}
        />
      </IonContent>
    </IonPage>
  );
};

export default Admin;
