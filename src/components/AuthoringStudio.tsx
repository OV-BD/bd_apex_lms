import React, { useState, useEffect } from 'react';
import {
    Plus,
    Search,
    MoreVertical,
    Book,
    Video,
    FileText,
    HelpCircle,
    Users,
    CheckSquare,
    ChevronRight,
    FolderPlus,
    Map
} from 'lucide-react';
import { subscribeToContent, createLearningItem, updateLearningItem, deleteLearningItem } from '../services/contentService';
import type { LearningItem, LearningItemType } from '../services/contentService';
import AuthoringWizard from './AuthoringPortal/AuthoringWizard';

const cardStyle: React.CSSProperties = {
    backgroundColor: '#fff',
    borderRadius: '20px',
    padding: '1.5rem',
    border: '1px solid #eee',
    boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
    display: 'flex',
    flexDirection: 'column',
    transition: 'all 0.3s ease'
};

const iconBtnStyle: React.CSSProperties = {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'var(--slate-grey)',
    padding: '4px',
    borderRadius: '6px'
};

const dropdownStyle: React.CSSProperties = {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: '0.5rem',
    backgroundColor: '#fff',
    borderRadius: '16px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
    border: '1px solid #eee',
    zIndex: 100,
    width: '200px',
    padding: '0.5rem',
    overflow: 'hidden'
};

const DropdownItem = ({ icon: Icon, label, onClick }: any) => {
    const [isHovered, setIsHovered] = React.useState(false);
    return (
        <div
            onClick={onClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
                padding: '0.75rem 1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.8rem',
                cursor: 'pointer',
                fontSize: '0.9rem',
                fontWeight: 500,
                color: isHovered ? 'var(--baires-orange)' : 'var(--slate-grey)',
                backgroundColor: isHovered ? '#fff5f2' : 'transparent',
                borderRadius: '10px',
                transition: 'all 0.2s ease',
            }}
        >
            <Icon size={18} color={isHovered ? 'var(--baires-orange)' : 'var(--slate-grey)'} />
            {label}
        </div>
    );
};

export const AuthoringStudio: React.FC = () => {
    const [content, setContent] = useState<LearningItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showCreateDropdown, setShowCreateDropdown] = useState(false);
    const [view, setView] = useState<'library' | 'canvas'>('library');
    const [wizardType, setWizardType] = useState<LearningItemType | null>(null);
    const [editingItem, setEditingItem] = useState<LearningItem | undefined>(undefined);

    useEffect(() => {
        const unsubscribe = subscribeToContent((items) => {
            setContent(items);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const resetForm = () => {
        setWizardType(null);
        setEditingItem(undefined);
        setView('library');
        setShowCreateDropdown(false);
    };

    const handleCreateClick = (type: LearningItemType) => {
        setWizardType(type);
        setEditingItem(undefined);
        setView('canvas');
        setShowCreateDropdown(false);
    };

    const handleEditClick = (item: LearningItem) => {
        setEditingItem(item);
        setWizardType(item.type);
        setView('canvas');
    };

    const handleWizardSave = async (item: Partial<LearningItem>) => {
        try {
            if (editingItem?.id) {
                await updateLearningItem(editingItem.id, item);
            } else {
                await createLearningItem(item as any);
            }
            resetForm();
        } catch (error) {
            console.error("Error saving content", error);
            alert("Error saving content.");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this item?")) return;
        try {
            await deleteLearningItem(id);
        } catch (error) {
            alert("Error deleting item.");
        }
    };

    const filteredContent = content.filter(item =>
        item.metadata.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getIcon = (type: string, data?: any) => {
        if (type === 'course') return <FolderPlus size={18} />;
        if (type === 'journey') return <Map size={18} />;

        const moduleType = data?.type;
        switch (moduleType) {
            case 'video': return <Video size={18} />;
            case 'quiz': return <HelpCircle size={18} />;
            case 'task': return <CheckSquare size={18} />;
            case 'workshop': return <Users size={18} />;
            default: return <FileText size={18} />;
        }
    };

    if (view === 'canvas' && wizardType) {
        return (
            <AuthoringWizard
                type={wizardType}
                onClose={resetForm}
                onSave={handleWizardSave}
                initialData={editingItem}
            />
        );
    }

    return (
        <div style={{ padding: '0 1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Authoring Studio</h2>
                    <p style={{ color: 'var(--slate-grey)' }}>Design premium learning experiences for the BairesDev ecosystem.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ position: 'relative' }}>
                        <button
                            className="btn-primary"
                            onClick={() => setShowCreateDropdown(!showCreateDropdown)}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                            <Plus size={18} /> Create New
                        </button>
                        {showCreateDropdown && (
                            <div style={dropdownStyle}>
                                <DropdownItem icon={Book} label="Module" onClick={() => handleCreateClick('module')} />
                                <DropdownItem icon={FolderPlus} label="Course" onClick={() => handleCreateClick('course')} />
                                <DropdownItem icon={Map} label="Journey" onClick={() => handleCreateClick('journey')} />
                                <DropdownItem icon={HelpCircle} label="Assessment" onClick={() => handleCreateClick('assessment')} />
                                <DropdownItem icon={Users} label="Event" onClick={() => handleCreateClick('event')} />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', backgroundColor: '#fff', padding: '0.75rem', borderRadius: '12px', border: '1px solid #eee' }}>
                <Search size={20} color="#999" style={{ margin: 'auto 0' }} />
                <input
                    type="text"
                    placeholder="Search your library..."
                    style={{ flex: 1, border: 'none', outline: 'none', fontSize: '0.95rem', fontFamily: 'inherit' }}
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>Loading content library...</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                    {filteredContent.map(item => (
                        <div key={item.id} style={cardStyle} className="content-card">
                            <div style={{ height: '140px', backgroundColor: '#f9f9f9', borderRadius: '12px', marginBottom: '1rem', overflow: 'hidden', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {item.metadata.thumbnail ? (
                                    <img src={item.metadata.thumbnail} alt={item.metadata.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ color: '#ccc' }}>
                                        {getIcon(item.type, item.data)}
                                    </div>
                                )}
                                <div style={{ position: 'absolute', top: '0.5rem', right: '0.5rem' }}>
                                    <button style={iconBtnStyle} onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}>
                                        <MoreVertical size={16} />
                                    </button>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <div style={{ padding: '4px 8px', borderRadius: '4px', backgroundColor: '#f0f0f0', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', color: '#666' }}>
                                    {item.type}
                                </div>
                            </div>
                            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', fontWeight: 600 }}>{item.metadata.name}</h3>
                            <p style={{ margin: 0, fontSize: '0.8rem', color: '#666', lineHeight: 1.4, flex: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                {item.metadata.shortDescription}
                            </p>
                            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.75rem', color: '#999' }}>{item.metadata.authorName}</span>
                                <button
                                    onClick={() => handleEditClick(item)}
                                    style={{ background: 'none', border: 'none', color: 'var(--baires-orange)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                                >
                                    Edit <ChevronRight size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                    {filteredContent.length === 0 && (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '5rem', color: '#999' }}>
                            <Book size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                            <p>No content found matching your search.</p>
                        </div>
                    )}
                </div>
            )}
            <style>{`
                .content-card:hover { transform: translateY(-4px); border-color: var(--baires-orange); box-shadow: 0 12px 24px rgba(0,0,0,0.06); }
            `}</style>
        </div>
    );
};
