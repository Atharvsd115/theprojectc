import { NextResponse } from 'next/server';
import { db, Workspace } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
    try {
        const workspaces = await db.getAllWorkspaces();
        return NextResponse.json(workspaces);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch workspaces' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { name, userId } = await request.json();

        if (!name || !userId) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
        }

        // Generate a simple 6-char code
        const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase();

        const newWorkspace: Workspace = {
            id: uuidv4(),
            name,
            joinCode,
        };

        const createdWorkspace = await db.createWorkspace(newWorkspace, userId);
        console.log('Workspace created successfully:', createdWorkspace);

        return NextResponse.json(createdWorkspace);

    } catch (error) {
        console.error('Create workspace error [FULL DETAILS]:', error);
        // @ts-ignore
        if (error?.message) console.error('Error message:', error.message);
        // @ts-ignore
        if (error?.details) console.error('Error details:', error.details);
        // @ts-ignore
        if (error?.hint) console.error('Error hint:', error.hint);

        return NextResponse.json({ error: 'Internal Server Error', details: String(error) }, { status: 500 });
    }
}
