import { NextResponse } from 'next/server';
import { db, User } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: Request) {
    try {
        const { name, email, password } = await request.json();

        if (!name || !email || !password) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
        }

        const existingUser = await db.getUserByEmail(email);

        if (existingUser) {
            return NextResponse.json({ error: 'User already exists' }, { status: 409 });
        }

        const newUser: User = {
            id: uuidv4(),
            name,
            email,
            passwordHash: password, // For prototype, storing plain text/simple.
            role: 'member', // Default role
        };

        const createdUser = await db.createUser(newUser);

        // Return user without password
        const { passwordHash, ...userWithoutPassword } = createdUser;
        return NextResponse.json(userWithoutPassword);

    } catch (error) {
        console.error('Signup error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
