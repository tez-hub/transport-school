import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';

const OfflineIndicator: React.FC = () => {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [showStatus, setShowStatus] = useState(false);

    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            setShowStatus(true);
            // Hide the "Back Online" message after 3 seconds
            setTimeout(() => setShowStatus(false), 3000);
        };

        const handleOffline = () => {
            setIsOnline(false);
            setShowStatus(true);
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    if (!showStatus && isOnline) return null;

    return (
        <div
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-3 px-6 py-4 rounded-[2rem] border-4 border-black shadow-[8px_8px_0_0_#000] font-black transition-all transform ${isOnline
                    ? 'bg-green-500 text-white translate-y-0 opacity-100'
                    : 'bg-red-500 text-white translate-y-0 opacity-100'
                }`}
        >
            {isOnline ? (
                <>
                    <Wifi size={24} />
                    <span>Back Online! Magic Restored.</span>
                </>
            ) : (
                <>
                    <WifiOff size={24} />
                    <span>Oops! Offline Mode Activated.</span>
                </>
            )}
        </div>
    );
};

export default OfflineIndicator;
