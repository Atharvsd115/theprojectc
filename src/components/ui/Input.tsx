import React from 'react';
import { clsx } from 'clsx';
import styles from './Input.module.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    leftIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, leftIcon, ...props }, ref) => {
        return (
            <div className={styles.container}>
                {label && <label className={styles.label}>{label}</label>}
                <div className={styles.inputWrapper}>
                    {leftIcon && <div className={styles.icon}>{leftIcon}</div>}
                    <input
                        ref={ref}
                        className={clsx(
                            styles.input,
                            leftIcon && styles.hasIcon,
                            error && styles.errorInput,
                            className
                        )}
                        {...props}
                    />
                </div>
                {error && <p className={styles.errorText}>{error}</p>}
            </div>
        );
    }
);

Input.displayName = 'Input';
