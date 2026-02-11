import React, { useState, useEffect } from 'react';
import {
    Search,
    UserPlus,
    Upload,
    Edit2,
    X
} from 'lucide-react';
import { getAllUserProfiles, createUserProfile, updateUserProfile } from '../services/authService';
import type { UserProfile, UserRole } from '../services/authService';
import { MigrationTool } from './MigrationTool';

export const UserManagement: React.FC = () => {
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showBulkModal, setShowBulkModal] = useState(false);
    const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
    const [newUser, setNewUser] = useState<Partial<UserProfile>>({
        'LMS Role': 'Learner'
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await getAllUserProfiles();
            setUsers(data);
        } catch (error) {
            console.error("Error fetching users:", error);
        }
        setLoading(false);
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createUserProfile(newUser as UserProfile);
            setShowAddModal(false);
            setNewUser({ 'LMS Role': 'Learner' });
            fetchUsers();
        } catch (error) {
            alert("Error creating user. Make sure all fields are correct.");
        }
    };

    const handleUpdateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;
        try {
            await updateUserProfile(editingUser['Work Email'], editingUser);
            setEditingUser(null);
            fetchUsers();
        } catch (error) {
            alert("Error updating user.");
        }
    };

    const filteredUsers = users.filter(user =>
        user['Employee Name']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user['Work Email']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user['Employee ID']?.toString().includes(searchTerm)
    );

    return (
        <div style={{ padding: '0 1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>User Provisioning</h2>
                    <p style={{ color: 'var(--slate-grey)' }}>Manage your organization's learning community.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={() => setShowBulkModal(true)}>
                        <Upload size={18} /> Bulk Import
                    </button>
                    <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={() => setShowAddModal(true)}>
                        <UserPlus size={18} /> Add New User
                    </button>
                </div>
            </div>

            <div style={{
                backgroundColor: '#fff',
                borderRadius: '20px',
                border: '1px solid #eee',
                overflow: 'hidden',
                boxShadow: '0 4px 20px rgba(0,0,0,0.03)'
            }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid #eee', display: 'flex', gap: '1rem' }}>
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        backgroundColor: '#f8f9fa',
                        padding: '0.75rem 1rem',
                        borderRadius: '12px',
                        border: '1px solid #eee'
                    }}>
                        <Search size={18} color="var(--slate-grey)" style={{ marginRight: '0.75rem' }} />
                        <input
                            type="text"
                            placeholder="Search by name, email or ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ background: 'none', border: 'none', outline: 'none', width: '100%', fontSize: '0.9rem' }}
                        />
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#fcfcfc' }}>
                                <th style={thStyle}>Employee Name</th>
                                <th style={thStyle}>Employee ID</th>
                                <th style={thStyle}>Work Email</th>
                                <th style={thStyle}>Role</th>
                                <th style={thStyle}>Status</th>
                                <th style={thStyle}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [1, 2, 3, 4, 5].map(i => (
                                    <tr key={i}><td colSpan={6} style={{ padding: '1.5rem', textAlign: 'center', color: '#ccc' }}>Loading...</td></tr>
                                ))
                            ) : filteredUsers.length === 0 ? (
                                <tr><td colSpan={6} style={{ padding: '4rem', textAlign: 'center', color: 'var(--slate-grey)' }}>No users found matching your criteria.</td></tr>
                            ) : (
                                filteredUsers.map(user => (
                                    <tr key={user['Work Email']} style={{ borderBottom: '1px solid #f5f5f5' }} className="user-row">
                                        <td style={tdStyle}>
                                            <div style={{ fontWeight: 600 }}>{user['Employee Name']}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--slate-grey)' }}>{user['Job Title']}</div>
                                        </td>
                                        <td style={tdStyle}>{user['Employee ID']}</td>
                                        <td style={tdStyle}>{user['Work Email']}</td>
                                        <td style={tdStyle}>
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '6px',
                                                fontSize: '0.75rem',
                                                fontWeight: 600,
                                                backgroundColor: user['LMS Role'] === 'Admin' ? 'rgba(242, 90, 41, 0.1)' : 'rgba(100, 116, 139, 0.1)',
                                                color: user['LMS Role'] === 'Admin' ? 'var(--baires-orange)' : 'var(--slate-grey)'
                                            }}>
                                                {user['LMS Role']}
                                            </span>
                                        </td>
                                        <td style={tdStyle}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981', fontSize: '0.85rem' }}>
                                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }}></div>
                                                Active
                                            </div>
                                        </td>
                                        <td style={tdStyle}>
                                            <button
                                                onClick={() => setEditingUser(user)}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem', borderRadius: '8px' }}
                                                className="edit-btn"
                                            >
                                                <Edit2 size={16} color="var(--slate-grey)" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add User Modal */}
            {showAddModal && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.5rem' }}>Add New User</h3>
                            <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleCreateUser}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                                <div style={fieldGroupStyle}>
                                    <label style={labelStyle}>Employee Name *</label>
                                    <input
                                        style={inputStyle}
                                        required
                                        placeholder="Full Name"
                                        onChange={e => setNewUser({ ...newUser, 'Employee Name': e.target.value })}
                                    />
                                </div>
                                <div style={fieldGroupStyle}>
                                    <label style={labelStyle}>Work Email *</label>
                                    <input
                                        style={inputStyle}
                                        required
                                        type="email"
                                        placeholder="user@bairesdev.com"
                                        onChange={e => setNewUser({ ...newUser, 'Work Email': e.target.value })}
                                    />
                                </div>
                                <div style={fieldGroupStyle}>
                                    <label style={labelStyle}>Employee ID *</label>
                                    <input
                                        style={inputStyle}
                                        required
                                        placeholder="e.g. 12345"
                                        onChange={e => setNewUser({ ...newUser, 'Employee ID': e.target.value })}
                                    />
                                </div>
                                <div style={fieldGroupStyle}>
                                    <label style={labelStyle}>LMS Role *</label>
                                    <select
                                        style={inputStyle}
                                        required
                                        onChange={e => setNewUser({ ...newUser, 'LMS Role': e.target.value as UserRole })}
                                    >
                                        <option value="Learner">Learner</option>
                                        <option value="Manager">Manager</option>
                                        <option value="Admin">Admin</option>
                                    </select>
                                </div>
                                <div style={fieldGroupStyle}>
                                    <label style={labelStyle}>Job Title</label>
                                    <input
                                        style={inputStyle}
                                        onChange={e => setNewUser({ ...newUser, 'Job Title': e.target.value })}
                                    />
                                </div>
                                <div style={fieldGroupStyle}>
                                    <label style={labelStyle}>Direct Manager</label>
                                    <input
                                        style={inputStyle}
                                        onChange={e => setNewUser({ ...newUser, 'Direct Manager': e.target.value })}
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary">Provision User</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {editingUser && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.5rem' }}>Edit User Profile</h3>
                            <button onClick={() => setEditingUser(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleUpdateUser}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                                <div style={fieldGroupStyle}>
                                    <label style={labelStyle}>Employee Name</label>
                                    <input
                                        style={inputStyle}
                                        value={editingUser['Employee Name']}
                                        onChange={e => setEditingUser({ ...editingUser, 'Employee Name': e.target.value })}
                                    />
                                </div>
                                <div style={fieldGroupStyle}>
                                    <label style={labelStyle}>Work Email</label>
                                    <input
                                        style={inputStyle}
                                        disabled
                                        value={editingUser['Work Email']}
                                    />
                                </div>
                                <div style={fieldGroupStyle}>
                                    <label style={labelStyle}>LMS Role</label>
                                    <select
                                        style={inputStyle}
                                        value={editingUser['LMS Role']}
                                        onChange={e => setEditingUser({ ...editingUser, 'LMS Role': e.target.value as UserRole })}
                                    >
                                        <option value="Learner">Learner</option>
                                        <option value="Manager">Manager</option>
                                        <option value="Admin">Admin</option>
                                    </select>
                                </div>
                                <div style={fieldGroupStyle}>
                                    <label style={labelStyle}>Job Title</label>
                                    <input
                                        style={inputStyle}
                                        value={editingUser['Job Title'] || ''}
                                        onChange={e => setEditingUser({ ...editingUser, 'Job Title': e.target.value })}
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn-secondary" onClick={() => setEditingUser(null)}>Cancel</button>
                                <button type="submit" className="btn-primary">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Bulk Import Modal */}
            {showBulkModal && (
                <div style={modalOverlayStyle}>
                    <div style={{ ...modalContentStyle, maxWidth: '600px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.5rem' }}>Bulk User Provisioning</h3>
                            <button onClick={() => setShowBulkModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
                        </div>
                        <MigrationTool />
                        <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
                            <button className="btn-secondary" onClick={() => { setShowBulkModal(false); fetchUsers(); }}>Done</button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .user-row:hover {
                    background-color: #fcfcfc;
                }
                .edit-btn:hover {
                    background-color: #f1f1f1 !important;
                }
            `}</style>
        </div>
    );
};

const thStyle: React.CSSProperties = {
    padding: '1rem 1.5rem',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--slate-grey)',
    fontWeight: 700,
    borderBottom: '1px solid #eee'
};

const tdStyle: React.CSSProperties = {
    padding: '1.25rem 1.5rem',
    fontSize: '0.9rem'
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
    padding: '2rem',
    borderRadius: '24px',
    width: '90%',
    maxWidth: '500px',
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
    outline: 'none focus:border-var(--baires-orange)'
};
