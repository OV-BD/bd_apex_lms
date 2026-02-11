import React from 'react';
import { Plus, X } from 'lucide-react';
import type { ContentMetadata } from '../../../services/contentService';

interface IdentityStepProps {
    metadata: ContentMetadata;
    setMetadata: (metadata: ContentMetadata) => void;
    onImageSelect: (field: 'thumbnail' | 'banner') => void;
}

const IdentityStep: React.FC<IdentityStepProps> = ({ metadata, setMetadata, onImageSelect }) => {
    const inputStyle: React.CSSProperties = {
        width: '100%',
        padding: '0.8rem 1rem',
        borderRadius: '8px',
        border: '1px solid #eee',
        fontSize: '0.95rem',
        fontFamily: 'inherit',
        outline: 'none',
        transition: 'border-color 0.2s',
        marginBottom: '1.5rem'
    };

    const labelStyle: React.CSSProperties = {
        display: 'block',
        fontSize: '0.85rem',
        fontWeight: 600,
        color: '#444',
        marginBottom: '0.5rem'
    };

    const handleSkillAdd = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && e.currentTarget.value) {
            setMetadata({ ...metadata, skills: [...metadata.skills, e.currentTarget.value] });
            e.currentTarget.value = '';
        }
    };

    const removeSkill = (skill: string) => {
        setMetadata({ ...metadata, skills: metadata.skills.filter(s => s !== skill) });
    };

    return (
        <div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '2rem' }}>Identity & Metadata</h2>

            <div style={{ marginBottom: '2rem' }}>
                <label style={labelStyle}>Content Name</label>
                <input
                    style={inputStyle}
                    value={metadata.name}
                    onChange={e => setMetadata({ ...metadata, name: e.target.value })}
                    placeholder="e.g. Advanced React Patterns"
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                <div>
                    <label style={labelStyle}>Short Description</label>
                    <textarea
                        style={{ ...inputStyle, height: '80px', resize: 'none' }}
                        value={metadata.shortDescription}
                        onChange={e => setMetadata({ ...metadata, shortDescription: e.target.value })}
                        placeholder="A brief catchy summary..."
                    />
                </div>
                <div>
                    <label style={labelStyle}>Estimated Duration</label>
                    <input
                        style={inputStyle}
                        value={metadata.estimatedDuration}
                        onChange={e => setMetadata({ ...metadata, estimatedDuration: e.target.value })}
                        placeholder="e.g. 45 mins"
                    />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                <div>
                    <label style={labelStyle}>Thumbnail Image</label>
                    <div
                        onClick={() => onImageSelect('thumbnail')}
                        style={{ width: '100%', height: '120px', backgroundColor: '#f9f9f9', border: '1px dashed #ccc', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'hidden' }}
                    >
                        {metadata.thumbnail ? <img src={metadata.thumbnail} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Thumb" /> : <div style={{ textAlign: 'center', color: '#999' }}><Plus size={20} /><div style={{ fontSize: '0.75rem' }}>Select Image</div></div>}
                    </div>
                </div>
                <div>
                    <label style={labelStyle}>Difficulty</label>
                    <select
                        style={inputStyle}
                        value={metadata.difficulty}
                        onChange={e => setMetadata({ ...metadata, difficulty: e.target.value as any })}
                    >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                    </select>
                </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
                <label style={labelStyle}>Skills & Competencies</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    {metadata.skills.map(skill => (
                        <div key={skill} style={{ padding: '0.4rem 0.8rem', backgroundColor: '#e6f7ff', color: '#1890ff', borderRadius: '20px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            {skill} <X size={12} style={{ cursor: 'pointer' }} onClick={() => removeSkill(skill)} />
                        </div>
                    ))}
                </div>
                <input
                    style={inputStyle}
                    placeholder="Press Enter to add skills..."
                    onKeyDown={handleSkillAdd}
                />
            </div>
        </div>
    );
};

export default IdentityStep;
