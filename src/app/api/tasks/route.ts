import { NextResponse } from 'next/server';
import { db, Task } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');

    if (!workspaceId) {
        return NextResponse.json({ error: 'Missing workspaceId' }, { status: 400 });
    }

    try {
        const tasks = await db.getTasks(workspaceId);
        return NextResponse.json(tasks);
    } catch (error) {
        console.error('Error fetching tasks:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        console.log('POST /api/tasks body:', body);
        const { title, workspaceId, status } = body;

        if (!title || !workspaceId) {
            console.error('Missing fields:', { title, workspaceId });
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
        }

        const newTask: Task = {
            id: uuidv4(),
            workspaceId,
            title,
            status: status || 'todo',
        };

        const createdTask = await db.createTask(newTask);

        return NextResponse.json(createdTask);
    } catch (error) {
        console.error('Error creating task [FULL]:', error);
        return NextResponse.json({ error: 'Internal Server Error', details: String(error) }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const { id, status, title } = await request.json();

        if (!id) {
            return NextResponse.json({ error: 'Missing Task ID' }, { status: 400 });
        }

        const updatedTask = await db.updateTask({
            id,
            status,
            title
        });

        return NextResponse.json(updatedTask);
    } catch (error) {
        console.error('Error updating task:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
