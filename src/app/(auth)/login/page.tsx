"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Mail, Lock, AlertCircle } from 'lucide-react';

export default function LoginPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError('');

        const formData = new FormData(e.currentTarget);
        const email = formData.get('email');
        const password = formData.get('password');

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Something went wrong');
            }

            // Store user in localStorage for prototype
            localStorage.setItem('user', JSON.stringify(data));
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Card className="auth-card">
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '8px' }}>Welcome Back</h1>
                <p style={{ color: 'var(--text-muted)' }}>Enter your credentials to access your workspace.</p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {error && (
                    <div style={{
                        padding: '10px',
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        borderRadius: 'var(--radius-md)',
                        color: '#ef4444',
                        fontSize: '0.875rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}

                <Input
                    name="email"
                    type="email"
                    placeholder="Email address"
                    leftIcon={<Mail size={16} />}
                    required
                />
                <Input
                    name="password"
                    type="password"
                    placeholder="Password"
                    leftIcon={<Lock size={16} />}
                    required
                />

                <Button type="submit" isLoading={loading} style={{ width: '100%' }}>
                    Sign In
                </Button>
            </form>

            <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Don't have an account?{' '}
                <Link href="/signup" style={{ color: 'var(--primary)', fontWeight: 500 }}>
                    Create one
                </Link>
            </div>
        </Card>
    );
}
