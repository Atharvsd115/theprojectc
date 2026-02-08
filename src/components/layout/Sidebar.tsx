"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, Users, MessageSquare, Settings, FolderKanban, Plus, ChevronLeft, X } from 'lucide-react';
import { clsx } from 'clsx';
import styles from './Sidebar.module.css';

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
    const pathname = usePathname();

    // Extract workspace ID from /dashboard/workspace/[id]
    const isWorkspace = pathname.includes('/workspace/');
    const workspaceId = isWorkspace ? pathname.split('/workspace/')[1]?.split('/')[0] : null;

    const basePath = workspaceId ? `/dashboard/workspace/${workspaceId}` : '/dashboard';

    const navItems = [
        { icon: LayoutGrid, label: 'Overview', href: basePath },
        { icon: FolderKanban, label: 'Tasks', href: `${basePath}/tasks`, disabled: !workspaceId },
        { icon: MessageSquare, label: 'Chat', href: `${basePath}/chat`, disabled: !workspaceId },
        { icon: Users, label: 'Members', href: `${basePath}/members`, disabled: !workspaceId },
        { icon: Settings, label: 'Settings', href: `${basePath}/settings`, disabled: !workspaceId },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            <div
                className={clsx(styles.overlay, isOpen && styles.overlayVisible)}
                onClick={onClose}
            />

            <aside className={clsx(styles.sidebar, isOpen && styles.sidebarOpen)}>
                <button className={styles.closeBtn} onClick={onClose}>
                    <X size={20} />
                </button>

                {/* Workspace Switcher / Info */}
                <div className={styles.workspaceHeader}>
                    {workspaceId ? (
                        <>
                            <div className={styles.workspaceIcon}>W</div>
                            <div className={styles.workspaceInfo}>
                                <span className={styles.workspaceName}>Workspace</span>
                                <span className={styles.workspaceRole}>Member</span>
                            </div>
                        </>
                    ) : (
                        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div className={styles.workspaceIcon}>D</div>
                            <span className={styles.workspaceName}>My Dashboard</span>
                        </Link>
                    )}
                </div>

                <nav className={styles.nav}>
                    {workspaceId && <div style={{ padding: '0 12px', marginBottom: '8px', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Menu</div>}

                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;

                        if (item.disabled) return null;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={clsx(styles.navItem, isActive && styles.active)}
                            >
                                <Icon size={20} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className={styles.footer}>
                    {workspaceId ? (
                        <Link href="/dashboard" className={styles.newWorkspaceBtn}>
                            <ChevronLeft size={16} />
                            <span>Back to Dashboard</span>
                        </Link>
                    ) : (
                        <button className={styles.newWorkspaceBtn}>
                            <Plus size={16} />
                            <span>New Workspace</span>
                        </button>
                    )}
                </div>
            </aside>
        </>
    );
}
