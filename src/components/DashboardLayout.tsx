import React from 'react';
import {
    BookOpen,
    Folder,
    BarChart2,
    TrendingUp,
    UserPlus,
    Edit3,
    LogOut,
    ChevronRight,
    Bell,
    Users
} from 'lucide-react';
import type { UserProfile } from '../services/authService';

interface LayoutProps {
    userProfile: UserProfile | null;
    onLogout: () => void;
    children: React.ReactNode;
    activeSection: string;
    setActiveSection: (section: string) => void;
}

export const DashboardLayout: React.FC<LayoutProps> = ({
    userProfile,
    onLogout,
    children,
    activeSection,
    setActiveSection
}) => {
    const isAdmin = userProfile?.role === 'Admin';

    const NavItem = ({ id, icon: Icon, label, isAdminOnly = false }: any) => {
        if (isAdminOnly && !isAdmin) return null;

        const isActive = activeSection === id;

        return (
            <button
                onClick={() => setActiveSection(id)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    padding: '0.875rem 1.25rem',
                    marginBottom: '0.5rem',
                    borderRadius: '12px',
                    backgroundColor: isActive ? 'var(--baires-orange)' : 'transparent',
                    color: isActive ? 'var(--pure-white)' : 'var(--slate-grey)',
                    transition: 'var(--transition-smooth)',
                    textAlign: 'left'
                }}
            >
                <Icon size={20} style={{ marginRight: '1rem' }} />
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{label}</span>
                {isActive && <ChevronRight size={16} style={{ marginLeft: 'auto' }} />}
            </button>
        );
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--pure-white)' }}>
            {/* Sidebar */}
            <aside style={{
                width: 'var(--sidebar-width)',
                borderRight: '1px solid #eee',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                position: 'fixed',
                height: '100vh',
                backgroundColor: 'var(--pure-white)',
                zIndex: 10
            }}>
                <div style={{ marginBottom: '2.5rem', display: 'flex', alignItems: 'center' }}>
                    <div style={{
                        width: '32px',
                        height: '32px',
                        backgroundColor: 'var(--baires-orange)',
                        borderRadius: '6px',
                        marginRight: '0.75rem'
                    }}></div>
                    <span style={{ fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>
                        Apex Learning<span style={{ color: 'var(--baires-orange)' }}>.</span>
                    </span>
                </div>

                <nav style={{ flex: 1 }}>
                    <p className="label-eyebrow" style={{ margin: '1rem 1.25rem', fontSize: '0.65rem' }}>Main Menu</p>
                    <NavItem id="my-learning" icon={BookOpen} label="My Learning" />
                    <NavItem id="library" icon={Folder} label="Learning Library" />
                    <NavItem id="progress" icon={TrendingUp} label="My Progress" />
                    <NavItem id="analytics" icon={BarChart2} label="Data Analytics" />

                    {isAdmin && (
                        <>
                            <p className="label-eyebrow" style={{ margin: '2rem 1.25rem 1rem', fontSize: '0.65rem' }}>Studio</p>
                            <NavItem id="user-provisioning" icon={UserPlus} label="User Provisioning" isAdminOnly />
                            <NavItem id="groups" icon={Users} label="Manage Groups" isAdminOnly />
                            <NavItem id="authoring" icon={Edit3} label="Authoring" isAdminOnly />
                        </>
                    )}
                </nav>

                <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid #eee' }}>
                    <button
                        onClick={() => setActiveSection('user-settings')}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            marginBottom: '1.5rem',
                            padding: '0.75rem 0.5rem',
                            width: '100%',
                            border: 'none',
                            background: activeSection === 'user-settings' ? 'rgba(242, 90, 41, 0.05)' : 'transparent',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            transition: 'var(--transition-smooth)',
                            textAlign: 'left'
                        }}
                        className="profile-btn"
                    >
                        <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--soft-blush)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: '0.75rem',
                            fontWeight: 700,
                            color: 'var(--baires-orange)',
                            flexShrink: 0,
                            overflow: 'hidden'
                        }}>
                            {userProfile?.['Profile Picture'] ? (
                                <img src={userProfile['Profile Picture']} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="P" />
                            ) : (
                                (userProfile?.name?.charAt(0) || 'U')
                            )}
                        </div>
                        <div style={{ overflow: 'hidden', flex: 1 }}>
                            <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', color: activeSection === 'user-settings' ? 'var(--baires-orange)' : 'var(--midnight-black)' }}>
                                {userProfile?.name}
                            </p>
                            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--slate-grey)' }}>{userProfile?.role}</p>
                        </div>
                    </button>
                    <button
                        onClick={onLogout}
                        className="btn-secondary"
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0.6rem',
                            fontSize: '0.85rem'
                        }}
                    >
                        <LogOut size={16} style={{ marginRight: '0.5rem' }} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{
                flex: 1,
                marginLeft: 'var(--sidebar-width)',
                padding: '2rem 3rem',
                backgroundColor: '#fafbfc',
                minHeight: '100vh'
            }}>
                {/* Header */}
                <header style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '3rem'
                }}>
                    <div>
                        <h1 style={{ margin: 0, fontSize: '1.8rem' }}>
                            {activeSection.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                        </h1>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ position: 'relative', cursor: 'pointer' }}>
                            <Bell size={22} color="var(--slate-grey)" />
                            <div style={{
                                position: 'absolute',
                                top: '-2px',
                                right: '-2px',
                                width: '10px',
                                height: '10px',
                                backgroundColor: 'var(--baires-orange)',
                                borderRadius: '50%',
                                border: '2px solid white'
                            }}></div>
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
                    {children}
                </div>
            </main>

            <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .profile-btn:hover {
            background-color: #f8f9fa !important;
        }
      `}</style>
        </div>
    );
};
