import { useState, useEffect } from 'react';

export default function InstallButton() {

  const [installPrompt, setInstallPrompt] = useState(
    window.deferredPrompt || null
  );

  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {

    const handler = (e) => {
      e.preventDefault();

      window.deferredPrompt = e;

      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handler);

    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      window.deferredPrompt = null;
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };

  }, []);

  const handleInstall = async () => {

    if (!installPrompt) return;

    installPrompt.prompt();

    const { outcome } = await installPrompt.userChoice;

    if (outcome === 'accepted') {
      setIsInstalled(true);
    }

    setInstallPrompt(null);
    window.deferredPrompt = null;
  };

  if (isInstalled) {
    return <p>✓ App installée</p>;
  }

  return installPrompt ? (
    <button onClick={handleInstall}>
      Installer l'app
    </button>
  ) : null;
}