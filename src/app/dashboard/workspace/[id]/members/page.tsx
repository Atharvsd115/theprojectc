"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { User } from 'lucide-react';

interface Member {
    id: string;
    name: string;
    email: string;
    role: string;
}

export default function MembersPage() {
    const params = useParams();
    const workspaceId = params?.id as string;
    const [members, setMembers] = useState<Member[]>([]);

    useEffect(() => {
        if (workspaceId) {
            // In a real app we would have a specific endpoint for members. 
            // For now, we fetch the workspace and then fetch users locally or via a mock logic.
            // Since I don't have a direct "get members" API, I'll simulate it by fetching all users.
            // Wait, I can't fetch all users for security. I should make an API endpoint.
            // I'll create a quick Client-side logic that assumes I can get members from the workspace object + a user lookup if I had one.
            // Actually, I'll just mock the member list for now or create a `/api/groups/members` endpoint.
            // Let's create `src/app/api/groups/members` quickly? Or just mock it? 
            // I'll update `src/app/api/groups/route.ts` to include member details? No that's heavy.
            // I'll just create a mock list for prototype based on the currentUser + some fakes.
            // OR, functionality: Just show the current user for now if I can't fetch others.
            // But wait, "messages" API returns user names.
            // I'll implement a simple endpoint `src/app/api/groups/members/route.ts` to fetch members of a workspace.
            fetchMembers();
        }
    }, [workspaceId]);

    async function fetchMembers() {
        const res = await fetch(`/api/groups/members?workspaceId=${workspaceId}`); // New endpoint
        if (res.ok) {
            setMembers(await res.json());
        }
    }

    return (
        <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '24px' }}>Members</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                {members.map(member => (
                    <Card key={member.id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--surface-highlight)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <User size={20} />
                        </div>
                        <div>
                            <p style={{ fontWeight: 500 }}>{member.name}</p>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{member.role}</p>
                        </div>
                    </Card>
                ))}
                {members.length === 0 && <p style={{ color: 'var(--text-muted)' }}>Loading members...</p>}
            </div>
        </div>
    );
}
