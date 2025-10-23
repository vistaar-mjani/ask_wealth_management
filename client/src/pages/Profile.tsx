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
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonSpinner,
  IonAlert,
  IonChip,
  IonIcon
} from '@ionic/react';
import { personCircleOutline, saveOutline } from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';

const Profile: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const { user, refreshUser } = useAuth();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const response = await userService.getProfile();
      const profileData = response.user;
      
      setName(profileData.name || '');
      setEmail(profileData.email || '');
      setRole(profileData.role || '');
    } catch (error) {
      console.error('Error loading profile:', error);
      setAlertMessage('Failed to load profile data');
      setShowAlert(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      
      await userService.updateProfile({ name });
      await refreshUser();
      
      setAlertMessage('Profile updated successfully');
      setShowAlert(true);
    } catch (error) {
      console.error('Error updating profile:', error);
      setAlertMessage('Failed to update profile');
      setShowAlert(true);
    } finally {
      setIsSaving(false);
    }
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

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Profile</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div style={{ padding: '16px' }}>
          {/* Profile Header */}
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>Profile Information</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <IonIcon 
                  icon={personCircleOutline} 
                  style={{ fontSize: '4rem', color: 'var(--ion-color-primary)' }}
                />
                <h2>{user?.name || 'User'}</h2>
                <IonChip color={getRoleColor(role)}>
                  {role.toUpperCase()}
                </IonChip>
              </div>
            </IonCardContent>
          </IonCard>

          {/* Profile Form */}
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>Edit Profile</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              {isLoading ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <IonSpinner name="crescent" />
                  <p>Loading profile...</p>
                </div>
              ) : (
                <>
                  <IonItem>
                    <IonLabel position="stacked">Name</IonLabel>
                    <IonInput
                      value={name}
                      onIonInput={(e) => setName(e.detail.value!)}
                      placeholder="Enter your name"
                    />
                  </IonItem>

                  <IonItem>
                    <IonLabel position="stacked">Email</IonLabel>
                    <IonInput
                      value={email}
                      disabled
                      placeholder="Email address"
                    />
                  </IonItem>

                  <IonItem>
                    <IonLabel position="stacked">Role</IonLabel>
                    <IonInput
                      value={role}
                      disabled
                      placeholder="User role"
                    />
                  </IonItem>

                  <div style={{ marginTop: '2rem' }}>
                    <IonButton
                      expand="block"
                      onClick={handleSave}
                      disabled={isSaving}
                    >
                      {isSaving ? (
                        <IonSpinner name="crescent" />
                      ) : (
                        <>
                          <IonIcon icon={saveOutline} slot="start" />
                          Save Changes
                        </>
                      )}
                    </IonButton>
                  </div>
                </>
              )}
            </IonCardContent>
          </IonCard>

          {/* Account Information */}
          <IonCard>
            <IonCardHeader>
              <IonCardTitle>Account Information</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <IonItem>
                <IonLabel>
                  <h3>Authentication</h3>
                  <p>Azure Entra ID (Active Directory)</p>
                </IonLabel>
              </IonItem>
              
              <IonItem>
                <IonLabel>
                  <h3>Account Status</h3>
                  <p>Active</p>
                </IonLabel>
              </IonItem>
              
              <IonItem>
                <IonLabel>
                  <h3>Last Login</h3>
                  <p>Recently</p>
                </IonLabel>
              </IonItem>
            </IonCardContent>
          </IonCard>
        </div>

        <IonAlert
          isOpen={showAlert}
          onDidDismiss={() => setShowAlert(false)}
          header="Profile Update"
          message={alertMessage}
          buttons={['OK']}
        />
      </IonContent>
    </IonPage>
  );
};

export default Profile;
