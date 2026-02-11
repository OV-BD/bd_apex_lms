import React, { useState, useEffect } from 'react';
import { X, Upload } from 'lucide-react';
import { subscribeToAssets, addAsset } from '../../../services/assetsService';

interface Asset {
    id: string;
    url: string;
    name: string;
    type: string;
}

export const AssetGallery: React.FC<{ isOpen: boolean, onClose: () => void, onSelect: (url: string) => void }> = ({ isOpen, onClose, onSelect }) => {
    const [assets, setAssets] = useState<Asset[]>([]);
    const [uploadUrl, setUploadUrl] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        const unsubscribe = subscribeToAssets((fetchedAssets: any) => {
            setAssets(fetchedAssets);
        });
        return () => unsubscribe();
    }, [isOpen]);

    const handleUpload = async () => {
        if (!uploadUrl) return;
        setIsUploading(true);
        try {
            await addAsset({
                url: uploadUrl,
                name: uploadUrl.split('/').pop() || 'Untitled Asset',
                type: 'image'
            });
            setUploadUrl('');
        } catch (error) {
            console.error("Upload failed", error);
        }
        setIsUploading(false);
    };

    if (!isOpen) return null;

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 6000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '800px', height: '600px', backgroundColor: '#fff', borderRadius: '16px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0 }}>Asset Gallery</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
                </div>

                <div style={{ padding: '1.5rem', borderBottom: '1px solid #eee', display: 'flex', gap: '1rem' }}>
                    <input
                        style={{ flex: 1, padding: '0.8rem', borderRadius: '8px', border: '1px solid #eee' }}
                        placeholder="Paste Image URL to upload..."
                        value={uploadUrl}
                        onChange={e => setUploadUrl(e.target.value)}
                    />
                    <button
                        onClick={handleUpload}
                        disabled={isUploading}
                        style={{ padding: '0 1.5rem', borderRadius: '8px', backgroundColor: '#001529', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <Upload size={16} /> {isUploading ? 'Uploading...' : 'Add Asset'}
                    </button>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                    {assets.map(asset => (
                        <div key={asset.id} onClick={() => onSelect(asset.url)} style={{ cursor: 'pointer', borderRadius: '12px', overflow: 'hidden', border: '1px solid #eee', position: 'relative', height: '140px' }}>
                            <img src={asset.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt={asset.name} />
                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '8px', backgroundColor: 'rgba(255,255,255,0.9)', fontSize: '0.7rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {asset.name}
                            </div>
                        </div>
                    ))}
                    {assets.length === 0 && <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', color: '#999' }}>No assets found.</div>}
                </div>
            </div>
        </div>
    );
};
