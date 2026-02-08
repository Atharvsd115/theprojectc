import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
    try {
        const { userId, joinCode } = await request.json();

        if (!userId || !joinCode) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
        }

        const workspaceId = await db.joinWorkspace(joinCode, userId);

        return NextResponse.json({ id: workspaceId });

    } catch (error: any) {
        console.error('Join workspace error:', error);
        if (error.message === 'Invalid join code') {
            return NextResponse.json({ error: 'Invalid join code' }, { status: 404 });
        }
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
