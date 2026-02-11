import { useState, useEffect } from 'react';
import { auth, googleProvider } from './firebase';
import type { User } from 'firebase/auth';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { MigrationTool } from './components/MigrationTool';
import { getAuthorizedUserProfile } from './services/authService';
import type { UserProfile } from './services/authService';
import { DashboardLayout } from './components/DashboardLayout';
import { AuthoringStudio } from './components/AuthoringStudio';
import { UserManagement } from './components/UserManagement';
import { GroupManagement } from './components/GroupManagement';
import { UserSettings } from './components/UserSettings';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState('my-learning');

  const fetchProfile = async () => {
    if (user && user.email) {
      try {
        const userProfile = await getAuthorizedUserProfile(user.email);
        setProfile(userProfile);
        if (!userProfile) {
          setError('Account not found in the employee roster.');
        }
      } catch (err: any) {
        setError(err.message);
        signOut(auth);
      }
    } else {
      setProfile(null);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      setError(null);
      setLoading(true);

      if (user && user.email) {
        const userProfile = await getAuthorizedUserProfile(user.email);
        setProfile(userProfile);
        if (!userProfile) {
          setError('Account not found in the employee roster.');
        }
      } else {
        setProfile(null);
      }

      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const logout = () => signOut(auth);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p className="label-eyebrow">Loading Apex Learning Hub...</p>
      </div>
    );
  }

  if (!user || (!profile && error)) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, var(--soft-blush) 0%, #fff 100%)'
      }}>
        <div style={{
          padding: '3rem',
          backgroundColor: '#fff',
          borderRadius: '24px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.05)',
          maxWidth: '450px',
          width: '90%',
          textAlign: 'center'
        }}>
          <div style={{
            width: '60px',
            height: '60px',
            backgroundColor: 'var(--baires-orange)',
            borderRadius: '16px',
            margin: '0 auto 2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 800,
            fontSize: '1.5rem'
          }}>B</div>

          <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Apex Learning Hub</h1>
          <p style={{ color: 'var(--slate-grey)', marginBottom: '2rem' }}>
            Enter the premium learning experience designed for BairesDev team members.
          </p>

          {error && (
            <div style={{ padding: '1rem', backgroundColor: '#ffebee', color: '#c62828', borderRadius: '12px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              <strong>Access Denied:</strong> {error}
            </div>
          )}

          {!user ? (
            <button className="btn-primary" style={{ width: '100%', padding: '1rem' }} onClick={login}>
              Sign in with Google
            </button>
          ) : (
            <button className="btn-secondary" style={{ width: '100%', padding: '1rem' }} onClick={logout}>
              Sign Out
            </button>
          )}

          <p style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--slate-grey)' }}>
            Restricted to @bairesdev.com accounts
          </p>
        </div>

        {user && !profile && (
          <div style={{ marginTop: '2rem', maxWidth: '450px', width: '90%' }}>
            <MigrationTool />
          </div>
        )}
      </div>
    );
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'my-learning':
        return (
          <div className="card-placeholder">
            <h3>Active Enrollments</h3>
            <p>You have 3 active modules in progress. Continue where you left off.</p>
          </div>
        );
      case 'library':
        return (
          <div className="card-placeholder">
            <h3>Explore Content</h3>
            <p>Browse through hundreds of courses, workshops, and certifications.</p>
          </div>
        );
      case 'progress':
        return (
          <div className="card-placeholder">
            <h3>Your Achievements</h3>
            <p>View your badges, certificates, and skill tree progression.</p>
          </div>
        );
      case 'analytics':
        return (
          <div className="card-placeholder">
            <h3>Insights & Performance</h3>
            <p>Real-time data on your learning journey.</p>
          </div>
        );
      case 'user-provisioning':
        return (
          <UserManagement />
        );
      case 'groups':
        return (
          <GroupManagement />
        );
      case 'authoring':
        return (
          <AuthoringStudio />
        );
      case 'user-settings':
        return profile ? (
          <UserSettings profile={profile} onUpdate={fetchProfile} />
        ) : null;
      default:
        return <div>Select a section from the sidebar</div>;
    }
  };

  return (
    <DashboardLayout
      userProfile={profile}
      onLogout={logout}
      activeSection={activeSection}
      setActiveSection={setActiveSection}
    >
      {renderContent()}

      <style>{`
        .card-placeholder {
          background: #fff;
          padding: 2.5rem;
          border-radius: 20px;
          border: 1px solid #f0f0f0;
          box-shadow: 0 4px 6px rgba(0,0,0,0.02);
        }
        .card-placeholder h3 {
          margin-bottom: 1rem;
          font-size: 1.5rem;
        }
      `}</style>
    </DashboardLayout>
  );
}

export default App;
