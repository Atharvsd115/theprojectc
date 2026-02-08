import { supabase } from './supabase';
import { v4 as uuidv4 } from 'uuid';

export interface User {
    id: string;
    email: string;
    passwordHash: string;
    name: string;
    avatar?: string;
    role: 'admin' | 'member';
}

export interface Workspace {
    id: string;
    name: string;
    joinCode: string;
    members?: string[]; // Simplified for UI, fetched separately usually
}

export interface Message {
    id: string;
    workspaceId: string;
    userId: string;
    content: string;
    createdAt: string;
    userName?: string; // Enriched
}

export interface Task {
    id: string;
    workspaceId: string;
    title: string;
    status: 'todo' | 'in-progress' | 'done';
    createdAt?: string;
}

// Helper to keep the existing API structure but async
export const db = {
    // Users
    createUser: async (user: User) => {
        const { error } = await supabase
            .from('users')
            .insert({
                id: user.id,
                name: user.name,
                email: user.email,
                password_hash: user.passwordHash,
                role: user.role,
                avatar: user.avatar
            });
        if (error) throw error;
        return user;
    },
    getUserByEmail: async (email: string) => {
        const { data } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .single();

        if (!data) return null;
        return {
            ...data,
            passwordHash: data.password_hash // Map back to internal name
        } as User;
    },
    getUserById: async (id: string) => {
        const { data } = await supabase
            .from('users')
            .select('*')
            .eq('id', id)
            .single();
        if (!data) return null;
        return {
            ...data,
            passwordHash: data.password_hash
        } as User;
    },

    // Workspaces
    createWorkspace: async (workspace: Workspace, userId: string) => {
        // 1. Create Workspace
        const { error: wsError } = await supabase
            .from('workspaces')
            .insert({
                id: workspace.id,
                name: workspace.name,
                join_code: workspace.joinCode
            });
        if (wsError) throw wsError;

        // 2. Add Creator as Member
        const { error: memError } = await supabase
            .from('workspace_members')
            .insert({
                workspace_id: workspace.id,
                user_id: userId,
                role: 'admin'
            });
        if (memError) throw memError; // Should rollback in real app

        return workspace;
    },
    getAllWorkspaces: async () => {
        const { data } = await supabase
            .from('workspaces')
            .select(`
                *,
                workspace_members (
                    user_id
                )
            `);

        return data?.map(ws => ({
            id: ws.id,
            name: ws.name,
            joinCode: ws.join_code,
            // @ts-ignore
            members: ws.workspace_members?.map((m: any) => m.user_id) || []
        })) || [];
    },
    joinWorkspace: async (joinCode: string, userId: string) => {
        // Find workspace
        const { data: ws } = await supabase
            .from('workspaces')
            .select('id')
            .eq('join_code', joinCode)
            .single();

        if (!ws) throw new Error('Invalid join code');

        // Check if already member
        const { data: existing } = await supabase
            .from('workspace_members')
            .select('*')
            .eq('workspace_id', ws.id)
            .eq('user_id', userId)
            .single();

        if (existing) return ws.id;

        // Add member
        const { error } = await supabase
            .from('workspace_members')
            .insert({
                workspace_id: ws.id,
                user_id: userId,
                role: 'member'
            });

        if (error) throw error;
        return ws.id;
    },

    // Messages
    createMessage: async (message: Message) => {
        const { error } = await supabase
            .from('messages')
            .insert({
                id: message.id,
                workspace_id: message.workspaceId,
                user_id: message.userId,
                content: message.content,
                created_at: message.createdAt
            });
        if (error) throw error;
        return message;
    },
    getMessages: async (workspaceId: string) => {
        const { data } = await supabase
            .from('messages')
            .select(`
                *,
                users (
                    name
                )
            `)
            .eq('workspace_id', workspaceId)
            .order('created_at', { ascending: true })
            .limit(50);

        return data?.map(m => ({
            id: m.id,
            workspaceId: m.workspace_id,
            userId: m.user_id,
            content: m.content,
            createdAt: m.created_at,
            userName: m.users?.name || 'Unknown'
        })) || [];
    },
    getWorkspaceMembers: async (workspaceId: string) => {
        const { data } = await supabase
            .from('workspace_members')
            .select(`
                user_id,
                role,
                users (
                    id,
                    name,
                    email,
                    role
                )
            `)
            .eq('workspace_id', workspaceId);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return data?.map((m: any) => ({
            id: m.users?.id,
            name: m.users?.name,
            email: m.users?.email,
            role: m.role // role in workspace
        })) || [];
    },

    // Tasks
    createTask: async (task: Task) => {
        const payload = {
            id: task.id,
            workspace_id: task.workspaceId,
            title: task.title,
            status: task.status,
            created_at: task.createdAt || new Date().toISOString()
        };

        const { error } = await supabase
            .from('tasks')
            .insert(payload);

        if (error) {
            console.error("Supabase createTask error:", error);
            throw error;
        }
        return { ...task, createdAt: payload.created_at };
    },
    getTasks: async (workspaceId: string) => {
        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('workspace_id', workspaceId)
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Supabase getTasks error:", error);
            throw error;
        }

        return data?.map(t => ({
            id: t.id,
            workspaceId: t.workspace_id,
            title: t.title,
            status: t.status,
            createdAt: t.created_at
        })) || [];
    },
    updateTask: async (task: Partial<Task>) => {
        if (!task.id) throw new Error("Task ID required for update");

        const updates: any = {};
        if (task.title !== undefined) updates.title = task.title;
        if (task.status !== undefined) updates.status = task.status;

        const { error } = await supabase
            .from('tasks')
            .update(updates)
            .eq('id', task.id);

        if (error) throw error;
        return task;
    },
    deleteTask: async (id: string) => {
        const { error } = await supabase
            .from('tasks')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return true;
    }
};
