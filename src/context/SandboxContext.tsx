import React, { createContext, useContext, useState, useEffect } from 'react';

interface SandboxContextType {
  isSandboxActive: boolean;
  toggleSandbox: () => void;
  isTransitioning: boolean;
}

const SandboxContext = createContext<SandboxContextType | undefined>(undefined);

export function SandboxProvider({ children }: { children: React.ReactNode }) {
  const [isSandboxActive, setIsSandboxActive] = useState<boolean>(() => {
    const stored = localStorage.getItem('hall_sandbox_active');
    return stored === 'true';
  });
  
  const [isTransitioning, setIsTransitioning] = useState(false);

  const toggleSandbox = () => {
    setIsTransitioning(true);
    const newState = !isSandboxActive;
    localStorage.setItem('hall_sandbox_active', String(newState));
    
    // Play transition for 1.2s then reload
    setTimeout(() => {
      window.location.reload();
    }, 1200);
  };

  return (
    <SandboxContext.Provider value={{ isSandboxActive, toggleSandbox, isTransitioning }}>
      {children}
    </SandboxContext.Provider>
  );
}

export function useSandbox() {
  const context = useContext(SandboxContext);
  if (!context) throw new Error('useSandbox must be used within a SandboxProvider');
  return context;
}
