'use client';

import React from 'react';

export const PageSpinner: React.FC = () => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[var(--background)]/80 backdrop-blur-sm z-[9999]">
      <div className="flex flex-col items-center gap-3">
        <div
          className="w-10 h-10 rounded-full border-2 border-[var(--border-strong)] border-t-[var(--accent)] animate-spin"
        />
        <p className="text-xs text-[var(--text-muted)] font-medium">Loading...</p>
      </div>
    </div>
  );
};