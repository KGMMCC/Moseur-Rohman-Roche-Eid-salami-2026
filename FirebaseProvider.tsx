import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot, getDocFromServer } from 'firebase/firestore';
import { auth, db } from './firebase';
import { AppSettings } from './types';
import { Toaster } from 'react-hot-toast';

interface FirebaseContextType {
  user: User | null;
  settings: AppSettings | null;
  loading: boolean;
}

export const FirebaseContext = React.createContext<FirebaseContextType>({
  user: null,
  settings: null,
  loading: true,
});

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });

    const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'global'), (snapshot) => {
      if (snapshot.exists()) {
        setSettings(snapshot.data() as AppSettings);
      } else {
        // Default settings if none exist
        setSettings({
          bkashNumber: '01817475950',
          nagadNumber: '01603334751',
          heroTitle: 'Eid Mubarak 🌙',
          heroSubtitle: 'Spread the joy of Eid with a little Salami!',
          aboutText: 'Thank you for visiting! Your love and Salami mean a lot to me.',
          profilePhotoUrl: 'https://i.ibb.co.com/4nmQ3ZPM/IMG-20260314-WA0012.jpg',
        });
      }
      setLoading(false);
    }, (error) => {
      console.error("Settings snapshot error:", error);
      // Fallback to defaults on error
      setSettings({
        bkashNumber: '01817475950',
        nagadNumber: '01603334751',
        heroTitle: 'Eid Mubarak 🌙',
        heroSubtitle: 'Spread the joy of Eid with a little Salami!',
        aboutText: 'Thank you for visiting! Your love and Salami mean a lot to me.',
        profilePhotoUrl: 'https://i.ibb.co.com/4nmQ3ZPM/IMG-20260314-WA0012.jpg',
      });
      setLoading(false);
    });

    // Test connection
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    };
    testConnection();

    return () => {
      unsubscribeAuth();
      unsubscribeSettings();
    };
  }, []);

  return (
    <FirebaseContext.Provider value={{ user, settings, loading }}>
      <Toaster position="top-center" />
      {children}
    </FirebaseContext.Provider>
  );
};
