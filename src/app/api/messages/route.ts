import { NextResponse } from 'next/server';
import { db, Message } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');

    if (!workspaceId) {
        return NextResponse.json({ error: 'Missing workspaceId' }, { status: 400 });
    }

    try {
        const messages = await db.getMessages(workspaceId);
        return NextResponse.json(messages);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { content, workspaceId, userId } = await request.json();

        if (!content || !workspaceId || !userId) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
        }

        const newMessage: Message = {
            id: uuidv4(),
            workspaceId,
            userId,
            content,
            createdAt: new Date().toISOString(),
        };

        await db.createMessage(newMessage);

        // Fetch user name for response
        const user = await db.getUserById(userId);

        return NextResponse.json({ ...newMessage, userName: user?.name || 'Unknown' });
    } catch (error) {
        console.error('Message error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
