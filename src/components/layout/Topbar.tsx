import React from 'react';
import { Bell, Search, Menu } from 'lucide-react';
import styles from './Topbar.module.css';
import { Button } from '../ui/Button';

interface TopbarProps {
    onMenuClick?: () => void;
}

export function Topbar({ onMenuClick }: TopbarProps) {
    return (
        <header className={styles.topbar}>
            <button className={styles.menuBtn} onClick={onMenuClick}>
                <Menu size={24} />
            </button>

            <div className={styles.searchBar}>
                <Search size={16} className={styles.searchIcon} />
                <input
                    type="text"
                    placeholder="Search..."
                    className={styles.searchInput}
                />
            </div>

            <div className={styles.actions}>
                <button className={styles.iconBtn}>
                    <Bell size={18} />
                    <span className={styles.badge} />
                </button>

                <div className={styles.profile}>
                    <div className={styles.avatar}>A</div>
                </div>
            </div>
        </header>
    );
}
