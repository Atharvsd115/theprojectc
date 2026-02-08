import React from 'react';
import { clsx } from 'clsx';
import styles from './Card.module.css';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    padded?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
    ({ className, padded = true, children, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={clsx(styles.card, padded && styles.padded, className)}
                {...props}
            >
                {children}
            </div>
        );
    }
);

Card.displayName = 'Card';
