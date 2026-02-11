import React, { useState } from 'react';
import { X, ChevronRight, Check, Info, Layers, Settings } from 'lucide-react';
import type { LearningItem, LearningItemType, ContentMetadata } from '../../services/contentService';
import IdentityStep from './Steps/IdentityStep';
import ConstructionStep from './Steps/ConstructionStep';
import LogicSettingsStep from './Steps/LogicSettingsStep';
import { AssetGallery } from './Shared/AssetGallery';

interface AuthoringWizardProps {
    type: LearningItemType;
    onClose: () => void;
    onSave: (item: Partial<LearningItem>) => Promise<void>;
    initialData?: LearningItem;
}

const AuthoringWizard: React.FC<AuthoringWizardProps> = ({ type, onClose, onSave, initialData }) => {
    const [step, setStep] = useState(1);
    const [isSaving, setIsSaving] = useState(false);
    const [isGalleryOpen, setIsGalleryOpen] = useState(false);
    const [activeImageField, setActiveImageField] = useState<'thumbnail' | 'banner' | null>(null);

    // Common Metadata State
    const [metadata, setMetadata] = useState<ContentMetadata>(initialData?.metadata || {
        name: '',
        shortDescription: '',
        longDescription: '',
        thumbnail: '',
        estimatedDuration: '',
        skills: [],
        tags: [],
        difficulty: 'beginner',
        language: 'English',
        ownerId: 'current-user-id',
        authorName: 'Oliver Andere',
        programId: ''
    });

    // Type-specific data states
    const [data, setData] = useState<any>(initialData?.data || (type === 'module' ? {
        type: 'video',
        completionCriteria: { type: 'viewed' }
    } : type === 'course' ? {
        items: [],
        sequential: true,
        certificateEnabled: true
    } : type === 'journey' ? {
        stages: []
    } : type === 'assessment' ? {
        passingScore: 80,
        attempts: 3,
        questionPool: [],
        randomize: true
    } : {
        dateTime: new Date().toISOString(),
        location: '',
        isVirtual: true,
        capacity: 100
    }));

    const steps = [
        { id: 1, title: 'Identity', icon: Info, subtitle: 'Baseline info' },
        { id: 2, title: 'Construction', icon: Layers, subtitle: 'Build content' },
        { id: 3, title: 'Logic & Governance', icon: Settings, subtitle: 'Rules & release' }
    ];

    const handleNext = () => setStep(s => Math.min(s + 1, 3));
    const handleBack = () => setStep(s => Math.max(s - 1, 1));

    const handleImageSelect = (field: 'thumbnail' | 'banner') => {
        setActiveImageField(field);
        setIsGalleryOpen(true);
    };

    const onGallerySelect = (url: string) => {
        if (activeImageField) {
            setMetadata({ ...metadata, [activeImageField]: url });
        }
        setIsGalleryOpen(false);
        setActiveImageField(null);
    };

    const handleFinalize = async () => {
        setIsSaving(true);
        try {
            await onSave({
                type,
                metadata,
                data
            });
            onClose();
        } catch (error) {
            console.error("Failed to save learning item", error);
        }
        setIsSaving(false);
    };

    const wizardOverlayStyle: React.CSSProperties = {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#fff',
        zIndex: 5000,
        display: 'flex',
        flexDirection: 'column',
    };

    const topBarStyle: React.CSSProperties = {
        padding: '0 2rem',
        height: '70px',
        borderBottom: '1px solid #eee',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff'
    };

    return (
        <div style={wizardOverlayStyle}>
            <div style={topBarStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '50%', display: 'flex' }}>
                        <X size={20} color="#666" />
                    </button>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Create New {type.charAt(0).toUpperCase() + type.slice(1)}</h3>
                        <div style={{ fontSize: '0.75rem', color: '#999', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Authoring Portal</div>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    {step > 1 && (
                        <button className="btn-secondary" onClick={handleBack} style={{ border: '1px solid #ddd', padding: '0.5rem 1rem', borderRadius: '8px' }}>Back</button>
                    )}
                    <button className="btn-primary" onClick={step === 3 ? handleFinalize : handleNext} disabled={isSaving} style={{ backgroundColor: '#001529', color: '#fff', border: 'none', padding: '0.5rem 1.5rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {isSaving ? 'Saving...' : (step === 3 ? 'Publish' : 'Continue')}
                        {step !== 3 && <ChevronRight size={16} />}
                    </button>
                </div>
            </div>

            <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                <div style={{ width: '280px', borderRight: '1px solid #eee', padding: '2rem 1.5rem', backgroundColor: '#fcfcfc', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
                    {steps.map(s => {
                        const active = s.id === step;
                        const done = s.id < step;
                        const Icon = s.icon;
                        return (
                            <div key={s.id} style={{ display: 'flex', gap: '1rem', alignItems: 'center', opacity: active || done ? 1 : 0.5 }}>
                                <div style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '8px',
                                    backgroundColor: active ? '#001529' : (done ? '#e6fffb' : '#eee'),
                                    color: active ? '#fff' : (done ? '#52c41a' : '#999'),
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    {done ? <Check size={16} /> : <Icon size={16} />}
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.9rem', fontWeight: active ? 600 : 500 }}>{s.title}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#999' }}>{s.subtitle}</div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '3rem 5rem', backgroundColor: '#fff' }}>
                    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                        {step === 1 && <IdentityStep metadata={metadata} setMetadata={setMetadata} onImageSelect={handleImageSelect} />}
                        {step === 2 && <ConstructionStep type={type} data={data} setData={setData} />}
                        {step === 3 && <LogicSettingsStep type={type} data={data} setData={setData} />}
                    </div>
                </div>
            </div>

            <AssetGallery
                isOpen={isGalleryOpen}
                onClose={() => setIsGalleryOpen(false)}
                onSelect={onGallerySelect}
            />
        </div>
    );
};

export default AuthoringWizard;
