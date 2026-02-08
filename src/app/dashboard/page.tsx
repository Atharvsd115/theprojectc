"use client";

import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { ArrowRight, Sparkles, Plus, Users, Hash } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Workspace {
    id: string;
    name: string;
    joinCode: string;
    members: string[];
}

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    // Form states
    const [newWorkspaceName, setNewWorkspaceName] = useState('');
    const [joinCode, setJoinCode] = useState('');

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            router.push('/login');
            return;
        }
        setUser(JSON.parse(storedUser));
        fetchWorkspaces();
    }, [router]);

    async function fetchWorkspaces() {
        try {
            const res = await fetch('/api/groups');
            const data = await res.json();
            // Client-side filtering for prototype (in real app, filter on backend)
            const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
            if (storedUser.id) {
                setWorkspaces(data.filter((w: Workspace) => w.members.includes(storedUser.id)));
            }
        } catch (error) {
            console.error('Failed to fetch workspaces', error);
        }
    }

    async function handleCreateWorkspace() {
        if (!newWorkspaceName.trim()) return;
        setLoading(true);
        console.log('Creating workspace with user:', user);
        try {
            const res = await fetch('/api/groups', {
                method: 'POST',
                body: JSON.stringify({ name: newWorkspaceName, userId: user?.id }),
            });
            if (res.ok) {
                setNewWorkspaceName('');
                setIsCreateModalOpen(false);
                fetchWorkspaces();
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    async function handleJoinWorkspace() {
        if (!joinCode.trim()) return;
        setLoading(true);
        console.log('Joining workspace with user:', user);
        try {
            const res = await fetch('/api/groups/join', {
                method: 'POST',
                body: JSON.stringify({ joinCode, userId: user?.id }),
            });
            if (res.ok) {
                setJoinCode('');
                setIsJoinModalOpen(false);
                fetchWorkspaces();
            } else {
                alert('Invalid code or already a member');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    if (!user) return null;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <section className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 600, marginBottom: '8px' }}>
                        Welcome back, {user.name}
                    </h1>
                    <p style={{ color: 'var(--text-muted)' }}>
                        Here's what's happening in your workspaces.
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <Button variant="secondary" onClick={() => setIsJoinModalOpen(true)}>
                        Join Workspace
                    </Button>
                    <Button onClick={() => setIsCreateModalOpen(true)} leftIcon={<Plus size={16} />}>
                        New Workspace
                    </Button>
                </div>
            </section>

            <section>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '16px' }}>Your Workspaces</h2>
                {workspaces.length === 0 ? (
                    <Card className="empty-state" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
                        <p>You haven't joined any workspaces yet.</p>
                        <Button variant="ghost" onClick={() => setIsCreateModalOpen(true)} style={{ marginTop: '12px' }}>
                            Create your first one
                        </Button>
                    </Card>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
                        {workspaces.map((ws) => (
                            <Card key={ws.id}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                    <div>
                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 500 }}>{ws.name}</h3>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
                                            Code: <span style={{ fontFamily: 'monospace', background: 'var(--surface-highlight)', padding: '2px 6px', borderRadius: '4px' }}>{ws.joinCode}</span>
                                        </p>
                                    </div>
                                    <div style={{ padding: '8px', background: 'var(--surface-highlight)', borderRadius: '8px' }}>
                                        <Users size={20} color="var(--primary)" />
                                    </div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                                    <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{ws.members.length} members</span>
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        rightIcon={<ArrowRight size={14} />}
                                        onClick={() => router.push(`/dashboard/workspace/${ws.id}`)}
                                    >
                                        Open
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </section>

            {/* Widgets Section (Static for now) */}
            <section>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '16px' }}>Recent Activity</h2>
                <Card padded={false}>
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Today</span>
                    </div>
                    {[1, 2].map((i) => (
                        <div key={i} style={{ padding: '16px 24px', borderBottom: i < 2 ? '1px solid var(--border)' : 'none', display: 'flex', gap: '16px', alignItems: 'center' }}>
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)' }} />
                            <div>
                                <p style={{ fontSize: '0.95rem' }}>Update to design system</p>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>2 hours ago</p>
                            </div>
                        </div>
                    ))}
                </Card>
            </section>

            {/* Modals */}
            <Modal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                title="Create New Workspace"
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <Input
                        placeholder="Workspace Name"
                        value={newWorkspaceName}
                        onChange={(e) => setNewWorkspaceName(e.target.value)}
                        autoFocus
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                        <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreateWorkspace} isLoading={loading}>Create</Button>
                    </div>
                </div>
            </Modal>

            <Modal
                isOpen={isJoinModalOpen}
                onClose={() => setIsJoinModalOpen(false)}
                title="Join Workspace"
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        Enter the 6-character code provided by your workspace admin.
                    </p>
                    <Input
                        placeholder="e.g. AB12CD"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                        leftIcon={<Hash size={16} />}
                        maxLength={6}
                        autoFocus
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                        <Button variant="ghost" onClick={() => setIsJoinModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleJoinWorkspace} isLoading={loading}>Join</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
