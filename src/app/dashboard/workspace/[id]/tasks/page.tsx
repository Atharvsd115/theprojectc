"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Plus, Check, Clock, Circle } from 'lucide-react';

interface Task {
    id: string;
    title: string;
    status: 'todo' | 'in-progress' | 'done';
}

export default function TasksPage() {
    const params = useParams();
    const workspaceId = params?.id as string;
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (workspaceId) {
            fetchTasks();
        }
    }, [workspaceId]);

    async function fetchTasks() {
        try {
            const res = await fetch(`/api/tasks?workspaceId=${workspaceId}`);
            if (res.ok) {
                setTasks(await res.json());
            }
        } catch (error) {
            console.error(error);
        }
    }

    async function handleCreateTask() {
        if (!newTaskTitle.trim()) return;
        setLoading(true);
        try {
            const res = await fetch('/api/tasks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: newTaskTitle,
                    workspaceId,
                    status: 'todo',
                }),
            });

            if (res.ok) {
                setNewTaskTitle('');
                setIsModalOpen(false);
                fetchTasks();
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    async function updateStatus(taskId: string, newStatus: Task['status']) {
        try {
            // Optimistic update
            setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));

            await fetch('/api/tasks', {
                method: 'PUT',
                body: JSON.stringify({ id: taskId, status: newStatus }),
            });
        } catch (error) {
            console.error(error);
            fetchTasks(); // Revert on error
        }
    }

    const columns = [
        { id: 'todo', label: 'To Do', icon: Circle, color: 'var(--text-muted)' },
        { id: 'in-progress', label: 'In Progress', icon: Clock, color: 'var(--primary)' },
        { id: 'done', label: 'Done', icon: Check, color: '#22c55e' },
    ] as const;

    return (
        <div style={{ height: 'calc(100vh - 140px)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Task Board</h1>
                <Button leftIcon={<Plus size={16} />} onClick={() => setIsModalOpen(true)}>New Task</Button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', flex: 1, overflowX: 'auto' }}>
                {columns.map(col => (
                    <div key={col.id} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingBottom: '12px', borderBottom: `2px solid ${col.color}` }}>
                            <col.icon size={16} color={col.color} />
                            <span style={{ fontWeight: 600, color: col.color }}>{col.label}</span>
                            <span style={{ marginLeft: 'auto', background: 'var(--surface-highlight)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem' }}>
                                {tasks.filter(t => t.status === col.id).length}
                            </span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
                            {tasks.filter(t => t.status === col.id).map(task => (
                                <Card key={task.id} style={{ cursor: 'grab' }}>
                                    <p style={{ fontWeight: 500, marginBottom: '12px' }}>{task.title}</p>
                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                        {col.id !== 'todo' && (
                                            <button
                                                onClick={() => updateStatus(task.id, 'todo')}
                                                style={{ fontSize: '0.75rem', padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer' }}
                                            >
                                                To Do
                                            </button>
                                        )}
                                        {col.id !== 'in-progress' && (
                                            <button
                                                onClick={() => updateStatus(task.id, 'in-progress')}
                                                style={{ fontSize: '0.75rem', padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--primary)', cursor: 'pointer' }}
                                            >
                                                Progress
                                            </button>
                                        )}
                                        {col.id !== 'done' && (
                                            <button
                                                onClick={() => updateStatus(task.id, 'done')}
                                                style={{ fontSize: '0.75rem', padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--border)', background: 'transparent', color: '#22c55e', cursor: 'pointer' }}
                                            >
                                                Done
                                            </button>
                                        )}
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Create New Task"
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <Input
                        placeholder="What needs to be done?"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        autoFocus
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                        <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreateTask} isLoading={loading}>Create Task</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
