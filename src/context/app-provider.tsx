"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';

interface Participant {
  phone: string;
  uid: string;
}

interface AppContextType {
  participant: Participant | null;
  setParticipant: (participant: Participant | null) => void;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [participant, setParticipantState] = useState<Participant | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    try {
      const storedParticipant = localStorage.getItem('participant');
      if (storedParticipant) {
        setParticipantState(JSON.parse(storedParticipant));
      }
    } catch (error) {
      console.error("Could not parse participant from localStorage", error);
    } finally {
        setIsInitialized(true);
    }
  }, []);

  const setParticipant = (participant: Participant | null) => {
    setParticipantState(participant);
    if (participant) {
      localStorage.setItem('participant', JSON.stringify(participant));
    } else {
      localStorage.removeItem('participant');
    }
  };
  
  if (!isInitialized) {
      return null; 
  }

  return (
    <AppContext.Provider value={{ participant, setParticipant }}>
      {children}
    </AppContext.Provider>
  );
};
