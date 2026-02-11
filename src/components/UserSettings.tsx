import React, { useState } from 'react';
import {
    User,
    Briefcase,
    Globe,
    Award,
    Save,
    Camera,
    Plus,
    X,
    Mail,
    Hash,
    MapPin
} from 'lucide-react';
import { updateUserProfile } from '../services/authService';
import type { UserProfile } from '../services/authService';
import { uploadFile } from '../services/assetsService';

interface UserSettingsProps {
    profile: UserProfile;
    onUpdate: () => void;
}

export const UserSettings: React.FC<UserSettingsProps> = ({ profile, onUpdate }) => {
    const [activeTab, setActiveTab] = useState<'personal' | 'professional' | 'preferences' | 'skills'>('personal');
    const [editedProfile, setEditedProfile] = useState<UserProfile>({ ...profile });
    const [isSaving, setIsSaving] = useState(false);
    const [showSaved, setShowSaved] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [newSkill, setNewSkill] = useState('');

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateUserProfile(profile['Work Email'], editedProfile);
            onUpdate();
            setShowSaved(true);
            setTimeout(() => setShowSaved(false), 3000);
        } catch (error) {
            console.error('Error updating profile:', error);
            alert('Failed to update profile.');
        }
        setIsSaving(false);
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validation
        const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
        if (!validTypes.includes(file.type)) {
            alert('Please upload a PNG, JPEG or JPG image.');
            return;
        }

        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            alert('File size must be less than 5MB.');
            return;
        }

        setIsUploading(true);
        try {
            const url = await uploadFile(file, 'profiles');
            setEditedProfile({ ...editedProfile, 'Profile Picture': url });
        } catch (error) {
            console.error('Error uploading file:', error);
            alert('Failed to upload image.');
        }
        setIsUploading(false);
    };

    const addSkill = () => {
        if (!newSkill) return;
        const currentSkills = editedProfile.skills || [];
        if (!currentSkills.includes(newSkill)) {
            setEditedProfile({ ...editedProfile, skills: [...currentSkills, newSkill] });
        }
        setNewSkill('');
    };

    const removeSkill = (skill: string) => {
        setEditedProfile({
            ...editedProfile,
            skills: (editedProfile.skills || []).filter(s => s !== skill)
        });
    };

    const TabButton = ({ id, icon: Icon, label }: any) => {
        const isActive = activeTab === id;
        return (
            <button
                onClick={() => setActiveTab(id)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '1rem 1.5rem',
                    border: 'none',
                    background: 'transparent',
                    color: isActive ? 'var(--baires-orange)' : 'var(--slate-grey)',
                    fontWeight: isActive ? 700 : 500,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'all 0.2s ease',
                    borderBottom: isActive ? '2px solid var(--baires-orange)' : '2px solid transparent'
                }}
            >
                <Icon size={18} />
                {label}
            </button>
        );
    };

    return (
        <div style={{ padding: '0 1rem', maxWidth: '1000px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>User Preferences</h2>
                    <p style={{ color: 'var(--slate-grey)' }}>Manage your personal and professional identity across Apex Learning Hub.</p>
                </div>
                <button
                    className="btn-primary"
                    onClick={handleSave}
                    disabled={isSaving || showSaved}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.8rem 1.5rem',
                        backgroundColor: showSaved ? '#27ae60' : 'var(--baires-orange)',
                        transition: 'background-color 0.3s ease'
                    }}
                >
                    {isSaving ? 'Saving...' : showSaved ? <><Award size={18} /> Profile Updated!</> : <><Save size={18} /> Save Changes</>}
                </button>
            </div>

            <div style={{ backgroundColor: '#fff', borderRadius: '24px', border: '1px solid #eee', overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.03)' }}>
                <div style={{ display: 'flex', borderBottom: '1px solid #eee', padding: '0 1rem', backgroundColor: '#fcfcfc' }}>
                    <TabButton id="personal" icon={User} label="Personal Information" />
                    <TabButton id="professional" icon={Briefcase} label="Professional Identity" />
                    <TabButton id="preferences" icon={Globe} label="System Preferences" />
                    <TabButton id="skills" icon={Award} label="Skill Tree" />
                </div>

                <div style={{ padding: '2.5rem' }}>
                    {activeTab === 'personal' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '3rem' }}>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{
                                    width: '160px',
                                    height: '160px',
                                    borderRadius: '50%',
                                    backgroundColor: 'var(--soft-blush)',
                                    margin: '0 auto 1.5rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '3rem',
                                    fontWeight: 700,
                                    color: 'var(--baires-orange)',
                                    overflow: 'hidden',
                                    border: '4px solid #fff',
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.1)'
                                }}>
                                    {isUploading ? (
                                        <div style={{ fontSize: '1rem' }}>Uploading...</div>
                                    ) : editedProfile['Profile Picture'] ? (
                                        <img src={editedProfile['Profile Picture']} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Profile" />
                                    ) : (
                                        editedProfile.name.charAt(0)
                                    )}
                                </div>
                                <div style={{ position: 'relative', marginTop: '-2.5rem' }}>
                                    <label style={{
                                        backgroundColor: isUploading ? '#ccc' : 'var(--tech-blue)',
                                        color: '#fff',
                                        padding: '0.5rem',
                                        borderRadius: '50%',
                                        display: 'inline-flex',
                                        cursor: isUploading ? 'not-allowed' : 'pointer',
                                        boxShadow: '0 4px 12px rgba(91,155,213,0.4)'
                                    }}>
                                        <Camera size={18} />
                                        <input
                                            type="file"
                                            accept=".png, .jpg, .jpeg"
                                            style={{ display: 'none' }}
                                            onChange={handleFileChange}
                                            disabled={isUploading}
                                        />
                                    </label>
                                </div>
                                <p style={{ fontSize: '0.75rem', color: 'var(--slate-grey)', marginTop: '2rem' }}>Upload a PNG, JPEG or JPG image (max 5MB).</p>
                                <input
                                    type="text"
                                    placeholder="Or paste Image URL..."
                                    value={editedProfile['Profile Picture'] || ''}
                                    onChange={e => setEditedProfile({ ...editedProfile, 'Profile Picture': e.target.value })}
                                    style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', border: '1px solid #eee', fontSize: '0.75rem', marginTop: '0.5rem' }}
                                />
                            </div>
                            <div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                    <Field label="Full Name" value={editedProfile['Employee Name']} onChange={(v: string) => setEditedProfile({ ...editedProfile, 'Employee Name': v })} icon={User} />
                                    <Field label="Work Email" value={editedProfile['Work Email']} readOnly icon={Mail} />
                                    <Field label="Employee ID" value={editedProfile['Employee ID']} readOnly icon={Hash} />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'professional' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                            <Field label="Job Title" value={editedProfile['Job Title'] || ''} onChange={(v: string) => setEditedProfile({ ...editedProfile, 'Job Title': v })} icon={Briefcase} />
                            <Field label="Department" value={editedProfile['Department'] || ''} onChange={(v: string) => setEditedProfile({ ...editedProfile, 'Department': v })} icon={MapPin} />
                            <Field label="Direct Manager" value={editedProfile['Direct Manager'] || ''} onChange={(v: string) => setEditedProfile({ ...editedProfile, 'Direct Manager': v })} icon={User} />
                        </div>
                    )}

                    {activeTab === 'preferences' && (
                        <div style={{ maxWidth: '400px' }}>
                            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.75rem' }}>Preferred UI Language</label>
                            <select
                                value={editedProfile['Preferred Language'] || 'English'}
                                onChange={e => setEditedProfile({ ...editedProfile, 'Preferred Language': e.target.value })}
                                style={{ width: '100%', padding: '0.8rem', borderRadius: '12px', border: '1px solid #eee', fontSize: '0.95rem', outline: 'none' }}
                            >
                                <option value="English">English</option>
                                <option value="Spanish">Spanish</option>
                                <option value="Portuguese">Portuguese</option>
                            </select>
                            <p style={{ marginTop: '1rem', fontSize: '0.85rem', color: 'var(--slate-grey)' }}>Select your primary language for the interface and learning materials.</p>
                        </div>
                    )}

                    {activeTab === 'skills' && (
                        <div>
                            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                                <input
                                    style={{ flex: 1, padding: '0.8rem', borderRadius: '12px', border: '1px solid #eee', fontSize: '0.95rem' }}
                                    placeholder="Add a new skill (e.g., React, Project Management...)"
                                    value={newSkill}
                                    onChange={e => setNewSkill(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && addSkill()}
                                />
                                <button className="btn-secondary" onClick={addSkill} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Plus size={18} /> Add
                                </button>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                                {(editedProfile.skills || []).map(skill => (
                                    <div key={skill} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        padding: '0.6rem 1rem',
                                        backgroundColor: 'var(--soft-blush)',
                                        borderRadius: '12px',
                                        fontSize: '0.9rem',
                                        fontWeight: 600,
                                        color: 'var(--baires-orange)',
                                        border: '1px solid rgba(242, 90, 41, 0.1)'
                                    }}>
                                        {skill}
                                        <X size={14} style={{ cursor: 'pointer' }} onClick={() => removeSkill(skill)} />
                                    </div>
                                ))}
                                {(editedProfile.skills || []).length === 0 && (
                                    <div style={{ textAlign: 'center', width: '100%', padding: '3rem', color: '#999' }}>
                                        No skills added yet. Start by typing a skill above.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const Field = ({ label, value, onChange, readOnly, icon: Icon }: any) => {
    return (
        <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.8rem', color: 'var(--slate-grey)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {label}
            </label>
            <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#ccc' }}>
                    <Icon size={16} />
                </div>
                <input
                    value={value}
                    onChange={e => onChange?.(e.target.value)}
                    readOnly={readOnly}
                    style={{
                        width: '100%',
                        padding: '0.8rem 1rem 0.8rem 2.75rem',
                        borderRadius: '12px',
                        border: '1px solid #eee',
                        fontSize: '0.95rem',
                        backgroundColor: readOnly ? '#f9fafb' : '#fff',
                        cursor: readOnly ? 'not-allowed' : 'text',
                        outline: 'none',
                        transition: 'border-color 0.2s',
                        color: readOnly ? '#999' : '#1A1A1A'
                    }}
                />
            </div>
        </div>
    );
};
