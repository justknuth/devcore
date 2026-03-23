import React, { useEffect, useRef, useState } from 'react';
import { useCommand } from '../context/CommandContext';
import { ViewState } from '../App';
import styles from './CommandPalette.module.css';

interface CommandPaletteProps {
  onViewChange: (view: ViewState) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ onViewChange }) => {
  const { isOpen, close, toggle } = useCommand();
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggle();
      }
      if (e.key === 'Escape' && isOpen) {
        close();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, toggle, close]);

  useEffect(() => {
    if (isOpen) {
      setInputValue('');
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 10);
    }
  }, [isOpen]);

  const handleSelect = (view: ViewState) => {
    onViewChange(view);
    close();
  };

  const handleToggleTheme = () => {
    // Basic theme toggle implementation
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
    close();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    
    const lowerVal = val.toLowerCase().replace(/\s/g, '');
    
    if (lowerVal === 'gf') {
      handleSelect('forum');
    } else if (lowerVal === 'gb') {
      handleSelect('blog');
    } else if (lowerVal === 'gl') {
      handleSelect('git');
    } else if (lowerVal === 'gh') {
      handleSelect('home');
    } else if (lowerVal === 'gs') {
      handleSelect('settings');
    } else if (lowerVal === 'tt') {
      handleToggleTheme();
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={close}>
      <div className={styles.palette} onClick={(e) => e.stopPropagation()}>
        <div className={styles.inputWrapper}>
          <span className={`${styles.prompt} mono`}>&gt;</span>
          <input
            ref={inputRef}
            className={styles.input}
            placeholder="Type a command or search..."
            autoComplete="off"
            spellCheck="false"
            value={inputValue}
            onChange={handleChange}
          />
        </div>
        <div className={styles.results}>
          <div className={styles.resultItem} onClick={() => handleSelect('forum')}>
            <span className="mono">Go to Forum</span>
            <span className={`${styles.shortcut} mono`}>G F</span>
          </div>
          <div className={styles.resultItem} onClick={() => handleSelect('blog')}>
            <span className="mono">Go to Blog</span>
            <span className={`${styles.shortcut} mono`}>G B</span>
          </div>
          <div className={styles.resultItem} onClick={() => handleSelect('git')}>
            <span className="mono">Go to Git Library</span>
            <span className={`${styles.shortcut} mono`}>G L</span>
          </div>
          <div className={styles.resultItem} onClick={() => handleSelect('home')}>
            <span className="mono">Go to Home</span>
            <span className={`${styles.shortcut} mono`}>G H</span>
          </div>
          <div className={styles.resultItem} onClick={() => handleSelect('settings')}>
            <span className="mono">Go to Settings</span>
            <span className={`${styles.shortcut} mono`}>G S</span>
          </div>
          <div className={styles.resultItem} onClick={handleToggleTheme}>
            <span className="mono">Toggle Theme</span>
            <span className={`${styles.shortcut} mono`}>T T</span>
          </div>
        </div>
      </div>
    </div>
  );
};
