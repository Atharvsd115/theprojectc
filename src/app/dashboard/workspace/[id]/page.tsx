"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Share2, Plus, MessageSquare } from 'lucide-react';

export default function WorkspacePage() {
    const params = useParams();
    const id = params?.id as string;
    const [workspace, setWorkspace] = useState<any>(null);

    useEffect(() => {
        if (id) {
            // In a real app, query by ID. 
            // For prototype, we fetch all and find (inefficient but works for json file)
            fetch('/api/groups')
                .then(res => res.json())
                .then(data => {
                    const ws = data.find((w: any) => w.id === id);
                    setWorkspace(ws);
                });
        }
    }, [id]);

    if (!workspace) return <div style={{ padding: '40px', color: 'var(--text-muted)' }}>Loading workspace...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <div style={{ width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 600 }}>
                            {workspace.name[0].toUpperCase()}
                        </div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 600 }}>{workspace.name}</h1>
                    </div>
                    <div style={{ display: 'flex', gap: '16px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        <span>{workspace.members.length} members</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            Join Code: <code style={{ color: 'var(--text)', background: 'var(--surface-highlight)', padding: '2px 6px', borderRadius: '4px' }}>{workspace.joinCode}</code>
                        </span>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <Button variant="secondary" leftIcon={<Share2 size={16} />}>Invite</Button>
                    <Button leftIcon={<Plus size={16} />}>New Task</Button>
                </div>
            </header>

            {/* Tools Grid */}
            <section>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '16px' }}>Tools</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
                    <Card className="tool-card" style={{ cursor: 'pointer', transition: 'transform 0.2s', ':hover': { transform: 'translateY(-2px)' } } as any}>
                        <div style={{ marginBottom: '16px', width: '40px', height: '40px', background: 'var(--surface-highlight)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <MessageSquare size={20} color="var(--primary)" />
                        </div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 500, marginBottom: '8px' }}>Chat</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Team discussion and announcements.</p>
                    </Card>

                    {/* Add more tool cards (Drive, Calendar, etc.) */}
                    <Card className="tool-card">
                        <div style={{ marginBottom: '16px', padding: '10px', background: 'var(--surface-highlight)', borderRadius: '50%', width: 'fit-content' }}>
                            <div style={{ width: '20px', height: '20px', background: '#22c55e', borderRadius: '50%' }} /> {/* Fake Google Drive icon */}
                        </div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 500, marginBottom: '8px' }}>Drive</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Shared files and documents.</p>
                    </Card>
                </div>
            </section>
        </div>
    );
}
