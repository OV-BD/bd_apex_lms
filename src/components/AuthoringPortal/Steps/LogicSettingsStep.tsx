import React from 'react';
import { Unlock, Bell, Award, Shield } from 'lucide-react';
import type { LearningItemType, CourseData, AssessmentData } from '../../../services/contentService';

interface LogicSettingsStepProps {
    type: LearningItemType;
    data: any;
    setData: (data: any) => void;
}

const LogicSettingsStep: React.FC<LogicSettingsStepProps> = ({ type, data, setData }) => {
    const labelStyle: React.CSSProperties = {
        display: 'block',
        fontSize: '0.85rem',
        fontWeight: 600,
        color: '#444',
        marginBottom: '0.5rem'
    };

    const inputStyle: React.CSSProperties = {
        width: '100%',
        padding: '0.8rem 1rem',
        borderRadius: '8px',
        border: '1px solid #eee',
        fontSize: '0.95rem',
        outline: 'none',
        marginBottom: '1rem'
    };

    const cardStyle: React.CSSProperties = {
        padding: '1.5rem',
        border: '1px solid #eee',
        borderRadius: '12px',
        backgroundColor: '#fff',
        marginBottom: '1.5rem'
    };

    const renderGovernance = () => {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {type === 'module' && (
                    <div style={cardStyle}>
                        <label style={labelStyle}>Completion Criteria</label>
                        <select
                            style={inputStyle}
                            value={data.completionCriteria?.type || 'viewed'}
                            onChange={e => setData({ ...data, completionCriteria: { ...data.completionCriteria, type: e.target.value } })}
                        >
                            <option value="viewed">Viewed 100% of Content</option>
                            <option value="passed">Passed Embedded Quiz</option>
                            <option value="manual">Manual Learner Check</option>
                        </select>
                    </div>
                )}

                {type === 'course' && (
                    <div style={cardStyle}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <div style={{ fontWeight: 600 }}>Sequential Navigation</div>
                            <input
                                type="checkbox"
                                checked={(data as CourseData).sequential}
                                onChange={e => setData({ ...data, sequential: e.target.checked })}
                            />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ fontWeight: 600 }}>Enable Certificate</div>
                            <input
                                type="checkbox"
                                checked={(data as CourseData).certificateEnabled}
                                onChange={e => setData({ ...data, certificateEnabled: e.target.checked })}
                            />
                        </div>
                    </div>
                )}

                {type === 'assessment' && (
                    <div style={cardStyle}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <div>
                                <label style={labelStyle}>Passing Score (%)</label>
                                <input
                                    type="number"
                                    style={inputStyle}
                                    value={data.passingScore || 80}
                                    onChange={e => setData({ ...data, passingScore: parseInt(e.target.value) })}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Max Attempts</label>
                                <input
                                    type="number"
                                    style={inputStyle}
                                    value={data.attempts || 3}
                                    onChange={e => setData({ ...data, attempts: parseInt(e.target.value) })}
                                />
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ fontWeight: 600 }}>Randomize Questions</div>
                            <input
                                type="checkbox"
                                checked={(data as AssessmentData).randomize}
                                onChange={e => setData({ ...data, randomize: e.target.checked })}
                            />
                        </div>
                    </div>
                )}

                <div style={cardStyle}>
                    <h4 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Shield size={18} color="#001529" /> Governance & Release</h4>
                    <p style={{ fontSize: '0.8rem', color: '#666', marginBottom: '1.5rem' }}>Control who can see this and when it expires.</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Release Date</label>
                            <input type="date" style={inputStyle} />
                        </div>
                        <div>
                            <label style={labelStyle}>Expiry Date</label>
                            <input type="date" style={inputStyle} />
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderTollgateBuilder = () => (
        <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Tollgate Logic Builder</h3>
            <div style={cardStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                    <Unlock size={20} color="#001529" />
                    <div style={{ fontWeight: 600 }}>Stage 1 Bridge</div>
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                    <div style={{ padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #eee', color: '#52c41a', backgroundColor: '#f6ffed' }}>Condition Met: {'>'} 80% Score</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <div style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #eee', fontSize: '0.75rem' }}><Bell size={12} /> Notify Manager</div>
                    <div style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #eee', fontSize: '0.75rem' }}><Award size={12} /> Grant Access</div>
                </div>
            </div>
        </div>
    );

    return (
        <div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '2rem' }}>Logic & Settings</h2>
            {type === 'journey' ? renderTollgateBuilder() : renderGovernance()}
        </div>
    );
};

export default LogicSettingsStep;
