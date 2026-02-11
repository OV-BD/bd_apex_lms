import React, { useState, useEffect } from 'react';
import {
    Plus,
    Search,
    X,
    UserPlus,
    Trash2,
    Layers,
    Layout,
    Box
} from 'lucide-react';
import {
    getGroups,
    createGroup,
    deleteGroup,
    assignUsersToGroup,
    removeUsersFromGroup
} from '../services/groupService';
import type { Group, GroupType } from '../services/groupService';
import { getAllUserProfiles } from '../services/authService';
import type { UserProfile } from '../services/authService';

export const GroupManagement: React.FC = () => {
    const [activeTab, setActiveTab] = useState<GroupType>('Group');
    const [groups, setGroups] = useState<Group[]>([]);
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState<Group | null>(null);
    const [newGroupName, setNewGroupName] = useState('');
    const [parentGroupId, setParentGroupId] = useState('');
    const [userSearchTerm, setUserSearchTerm] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [groupsData, usersData] = await Promise.all([
                getGroups(),
                getAllUserProfiles()
            ]);
            setGroups(groupsData);
            setUsers(usersData);
        } catch (error) {
            console.error("Error fetching groups data:", error);
        }
        setLoading(false);
    };

    const handleCreateGroup = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createGroup(newGroupName, activeTab, parentGroupId || undefined);
            setNewGroupName('');
            setParentGroupId('');
            setShowAddModal(false);
            fetchData();
        } catch (error) {
            alert("Error creating " + activeTab);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this " + activeTab.toLowerCase() + "?")) return;
        try {
            await deleteGroup(id);
            fetchData();
        } catch (error) {
            alert("Error deleting group.");
        }
    };

    const handleAssignUser = async (userEmail: string) => {
        if (!showAssignModal) return;
        try {
            await assignUsersToGroup(showAssignModal.id, [userEmail]);
            fetchData();
            // Keep modal open to assign more
        } catch (error) {
            alert("Error assigning user.");
        }
    };

    const handleRemoveUser = async (groupId: string, userEmail: string) => {
        try {
            await removeUsersFromGroup(groupId, [userEmail]);
            fetchData();
        } catch (error) {
            alert("Error removing user.");
        }
    };

    const filteredGroups = groups.filter(g => g.type === activeTab);
    const filteredUsers = users.filter(u =>
        (u['Employee Name']?.toLowerCase() || '').includes(userSearchTerm.toLowerCase()) ||
        (u['Work Email']?.toLowerCase() || '').includes(userSearchTerm.toLowerCase())
    );

    const getParentName = (parentId?: string) => {
        if (!parentId) return 'None';
        return groups.find(g => g.id === parentId)?.name || 'Unknown';
    };

    return (
        <div style={{ padding: '0 1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Group Orchestration</h2>
                    <p style={{ color: 'var(--slate-grey)' }}>Manage organizational units, cohorts, and onboarding waves.</p>
                </div>
                <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={() => setShowAddModal(true)}>
                    <Plus size={18} /> New {activeTab}
                </button>
            </div>

            {/* Tabs */}
            <div style={{
                display: 'flex',
                gap: '1rem',
                marginBottom: '2rem',
                borderBottom: '1px solid #eee',
                paddingBottom: '1rem'
            }}>
                <TabButton title="Groups" id="Group" activeId={activeTab} onClick={setActiveTab} icon={Layout} />
                <TabButton title="Classes" id="Class" activeId={activeTab} onClick={setActiveTab} icon={Layers} />
                <TabButton title="Waves" id="Wave" activeId={activeTab} onClick={setActiveTab} icon={Box} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    <p>Loading groups...</p>
                ) : filteredGroups.length === 0 ? (
                    <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem', color: 'var(--slate-grey)' }}>
                        No {activeTab.toLowerCase()}s created yet.
                    </p>
                ) : (
                    filteredGroups.map(group => (
                        <div key={group.id} className="group-card" style={{
                            backgroundColor: '#fff',
                            borderRadius: '20px',
                            padding: '1.5rem',
                            border: '1px solid #eee',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                            position: 'relative'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                <div>
                                    <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{group.name}</h4>
                                    {activeTab !== 'Group' && (
                                        <p style={{ fontSize: '0.75rem', color: 'var(--slate-grey)', marginTop: '0.25rem' }}>
                                            Parent: {getParentName(group.parentId)}
                                        </p>
                                    )}
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button onClick={() => setShowAssignModal(group)} style={iconBtnStyle} title="Assign Users"><UserPlus size={16} /></button>
                                    <button onClick={() => handleDelete(group.id)} style={iconBtnStyle} title="Delete"><Trash2 size={16} /></button>
                                </div>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <p style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--slate-grey)', marginBottom: '0.75rem' }}>
                                    Members ({group.members?.length || 0})
                                </p>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                    {group.members && group.members.slice(0, 5).map(email => (
                                        <div key={email} style={{
                                            padding: '4px 10px',
                                            borderRadius: '6px',
                                            backgroundColor: '#f8f9fa',
                                            fontSize: '0.7rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem'
                                        }}>
                                            {email.split('@')[0]}
                                            <X size={10} style={{ cursor: 'pointer' }} onClick={() => handleRemoveUser(group.id, email)} />
                                        </div>
                                    ))}
                                    {group.members && group.members.length > 5 && (
                                        <div style={{ fontSize: '0.7rem', color: 'var(--baires-orange)', fontWeight: 600 }}>
                                            +{group.members.length - 5} more
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add Modal */}
            {showAddModal && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Create New {activeTab}</h3>
                        <form onSubmit={handleCreateGroup}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                                <div style={fieldGroupStyle}>
                                    <label style={labelStyle}>{activeTab} Name</label>
                                    <input
                                        style={inputStyle}
                                        required
                                        value={newGroupName}
                                        onChange={e => setNewGroupName(e.target.value)}
                                        placeholder={`e.g. ${activeTab === 'Group' ? 'Engineering' : activeTab === 'Class' ? 'Q1 Onboarding' : 'Wave Alpha'}`}
                                    />
                                </div>
                                {activeTab !== 'Group' && (
                                    <div style={fieldGroupStyle}>
                                        <label style={labelStyle}>Parent {activeTab === 'Class' ? 'Group' : 'Class'}</label>
                                        <select
                                            style={inputStyle}
                                            value={parentGroupId}
                                            onChange={e => setParentGroupId(e.target.value)}
                                        >
                                            <option value="">Select Parent...</option>
                                            {groups.filter(g => g.type === (activeTab === 'Class' ? 'Group' : 'Class')).map(pg => (
                                                <option key={pg.id} value={pg.id}>{pg.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary">Create {activeTab}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* User Assignment Modal */}
            {showAssignModal && (
                <div style={modalOverlayStyle}>
                    <div style={{ ...modalContentStyle, maxWidth: '600px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: 0 }}>Assign Users to {showAssignModal.name}</h3>
                            <button onClick={() => setShowAssignModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
                        </div>

                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            backgroundColor: '#f8f9fa',
                            padding: '0.75rem 1rem',
                            borderRadius: '12px',
                            border: '1px solid #eee',
                            marginBottom: '1.5rem'
                        }}>
                            <Search size={18} color="var(--slate-grey)" style={{ marginRight: '0.75rem' }} />
                            <input
                                type="text"
                                placeholder="Search users by name or email..."
                                value={userSearchTerm}
                                onChange={(e) => setUserSearchTerm(e.target.value)}
                                style={{ background: 'none', border: 'none', outline: 'none', width: '100%', fontSize: '0.9rem' }}
                            />
                        </div>

                        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                            {filteredUsers.map(user => {
                                const isAssigned = showAssignModal.members?.includes(user['Work Email']);
                                return (
                                    <div key={user['Work Email']} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '0.75rem 0',
                                        borderBottom: '1px solid #eee'
                                    }}>
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user['Employee Name']}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--slate-grey)' }}>{user['Work Email']}</div>
                                        </div>
                                        <button
                                            onClick={() => !isAssigned && handleAssignUser(user['Work Email'])}
                                            style={{
                                                padding: '6px 14px',
                                                borderRadius: '8px',
                                                border: '1px solid ' + (isAssigned ? '#ddd' : 'var(--baires-orange)'),
                                                backgroundColor: isAssigned ? '#f8f9fa' : 'transparent',
                                                color: isAssigned ? '#ccc' : 'var(--baires-orange)',
                                                fontSize: '0.8rem',
                                                fontWeight: 600,
                                                cursor: isAssigned ? 'default' : 'pointer',
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            {isAssigned ? 'Assigned' : 'Assign'}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .group-card:hover {
                    box-shadow: 0 8px 30px rgba(0,0,0,0.06) !important;
                    border-color: var(--baires-orange) !important;
                }
            `}</style>
        </div>
    );
};

const TabButton = ({ title, id, activeId, onClick, icon: Icon }: any) => {
    const isActive = id === activeId;
    return (
        <button
            onClick={() => onClick(id)}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1.25rem',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: isActive ? 'rgba(242, 90, 41, 0.1)' : 'transparent',
                color: isActive ? 'var(--baires-orange)' : 'var(--slate-grey)',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer',
                transition: 'all 0.3s'
            }}
        >
            <Icon size={18} /> {title}
        </button>
    );
};

const iconBtnStyle: React.CSSProperties = {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '0.4rem',
    borderRadius: '8px',
    color: 'var(--slate-grey)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa'
};

const modalOverlayStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)'
};

const modalContentStyle: React.CSSProperties = {
    backgroundColor: '#fff',
    padding: '2.5rem',
    borderRadius: '24px',
    width: '90%',
    maxWidth: '450px',
    boxShadow: '0 25px 50px rgba(0,0,0,0.1)'
};

const fieldGroupStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem'
};

const labelStyle: React.CSSProperties = {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--slate-grey)',
    textTransform: 'uppercase'
};

const inputStyle: React.CSSProperties = {
    padding: '0.75rem 1rem',
    borderRadius: '10px',
    border: '1px solid #ddd',
    fontSize: '0.9rem',
    outline: 'none'
};
