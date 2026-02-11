import React from 'react';
import { Video, Link as LinkIcon, Code, GripVertical, Trash2 } from 'lucide-react';

interface ConstructionStepProps {
    type: 'module' | 'course' | 'journey' | 'assessment' | 'event';
    data: any;
    setData: (data: any) => void;
}

const ConstructionStep: React.FC<ConstructionStepProps> = ({ type, data, setData }) => {
    const cardStyle: React.CSSProperties = {
        padding: '1.5rem',
        border: '1px solid #eee',
        borderRadius: '12px',
        backgroundColor: '#fff',
        marginBottom: '1rem'
    };

    const renderModuleEditor = () => (
        <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Module Content Editor</h3>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <button
                    onClick={() => setData({ ...data, type: 'video' })}
                    style={{ flex: 1, padding: '1rem', borderRadius: '12px', border: data.type === 'video' ? '2px solid #001529' : '1px solid #eee', backgroundColor: data.type === 'video' ? '#f0faff' : '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}
                >
                    <Video size={20} /> <span style={{ fontSize: '0.8rem' }}>Video</span>
                </button>
                <button
                    onClick={() => setData({ ...data, type: 'web_link' })}
                    style={{ flex: 1, padding: '1rem', borderRadius: '12px', border: data.type === 'web_link' ? '2px solid #001529' : '1px solid #eee', backgroundColor: data.type === 'web_link' ? '#f0faff' : '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}
                >
                    <LinkIcon size={20} /> <span style={{ fontSize: '0.8rem' }}>Link</span>
                </button>
                <button
                    onClick={() => setData({ ...data, type: 'scorm' })}
                    style={{ flex: 1, padding: '1rem', borderRadius: '12px', border: data.type === 'scorm' ? '2px solid #001529' : '1px solid #eee', backgroundColor: data.type === 'scorm' ? '#f0faff' : '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}
                >
                    <Code size={20} /> <span style={{ fontSize: '0.8rem' }}>SCORM</span>
                </button>
            </div>

            <div style={cardStyle}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600 }}>Media Content URL</label>
                <input
                    style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid #eee', fontFamily: 'inherit' }}
                    placeholder="Paste URL here..."
                    value={data.url || ''}
                    onChange={e => setData({ ...data, url: e.target.value })}
                />
            </div>
        </div>
    );

    const renderCourseSequencer = () => (
        <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Course Sequencer</h3>
            <div style={{ marginBottom: '1.5rem' }}>
                {data.items?.map((item: any, idx: number) => (
                    <div key={idx} style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <GripVertical size={16} color="#ccc" />
                        <div style={{ flex: 1 }}>{item.title}</div>
                        <div style={{ fontSize: '0.75rem', color: '#999', backgroundColor: '#f5f5f5', padding: '2px 8px', borderRadius: '4px' }}>{item.type}</div>
                        <Trash2 size={16} color="#ff4d4f" style={{ cursor: 'pointer' }} />
                    </div>
                ))}
            </div>
            <button className="btn-secondary" style={{ width: '100%', border: '1px dashed #ccc', padding: '1rem', borderRadius: '12px', color: '#999' }}>
                + Add Module from Library
            </button>
        </div>
    );

    return (
        <div>
            {type === 'module' && renderModuleEditor()}
            {type === 'course' && renderCourseSequencer()}
            {type === 'journey' && <div>Journey Map Editor (Coming Soon)</div>}
            {type === 'assessment' && <div>Question Bank Editor (Coming Soon)</div>}
            {type === 'event' && <div>Event Session Editor (Coming Soon)</div>}
        </div>
    );
};

export default ConstructionStep;
