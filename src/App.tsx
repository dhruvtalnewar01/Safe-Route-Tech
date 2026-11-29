// src/App.tsx
import React, { useState, useEffect } from 'react';
import { CommuterView } from './views/CommuterView';
import { AuthorityView } from './views/AuthorityView';

export function App() {
  const getInitialPortal = (): 'commuter' | 'authority' => {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/authority')) {
      return 'authority';
    }
    return 'commuter';
  };

  const [activePortal, setActivePortal] = useState<'commuter' | 'authority'>(getInitialPortal);

  useEffect(() => {
    const handlePopState = () => {
      setActivePortal(getInitialPortal());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const switchToAuthority = () => {
    setActivePortal('authority');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/authority');
    }
  };

  const switchToCommuter = () => {
    setActivePortal('commuter');
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
    }
  };

  if (activePortal === 'authority') {
    return <AuthorityView onSwitchToCommuter={switchToCommuter} />;
  }

  return <CommuterView onSwitchToAuthority={switchToAuthority} />;
}

export default App;
