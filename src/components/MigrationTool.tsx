import React, { useState } from 'react';
import { migrateEmployeesFromCSV } from '../services/dataMigration';

export const MigrationTool = () => {
    const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
    const [message, setMessage] = useState('');

    const handleMigration = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setStatus('uploading');
        setMessage('Parsing and uploading CSV...');

        try {
            const text = await file.text();
            const count = await migrateEmployeesFromCSV(text);
            setStatus('done');
            setMessage(`Successfully migrated ${count} employees to Firestore.`);
        } catch (error: any) {
            console.error(error);
            setStatus('error');
            setMessage(`Error: ${error.message}`);
        }
    };

    return (
        <div style={{ padding: '1.5rem', border: '2px dashed var(--slate-grey)', borderRadius: '12px', marginTop: '1rem' }}>
            <h3 className="label-eyebrow" style={{ fontSize: '0.75rem' }}>Data Migration / Bulk Import</h3>
            <p style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>Upload a CSV file to provision users in bulk.</p>

            <input
                type="file"
                accept=".csv"
                onChange={handleMigration}
                disabled={status === 'uploading'}
                style={{ marginBottom: '1rem', fontSize: '0.85rem' }}
            />

            {message && (
                <p style={{
                    marginTop: '1rem',
                    color: status === 'error' ? 'red' : status === 'done' ? 'var(--success-green)' : 'var(--baires-orange)',
                    fontWeight: 600,
                    fontSize: '0.85rem'
                }}>
                    {message}
                </p>
            )}
        </div>
    );
};
