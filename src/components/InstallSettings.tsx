import { useEffect, useReducer } from 'react';
import { install, installWay, onInstallChange, worksOffline } from '../lib/install';

/** How to put Planet of Tots on the home screen of this device. */
export function InstallSettings() {
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  useEffect(() => onInstallChange(refresh), []);
  const way = installWay();

  return (
    <section className="settings-section install-section">
      <h3>Install as an app</h3>
      {way === 'installed' && <p>Planet of Tots is installed on this device.</p>}
      {way === 'button' && (
        <>
          <p>Put Planet of Tots on your home screen. It opens like any other app.</p>
          <button type="button" className="btn btn-primary" onClick={() => void install()}>
            Install Planet of Tots
          </button>
        </>
      )}
      {way === 'share' && (
        <>
          <p>
            In Safari, tap the <strong>Share</strong> button, then <strong>Add to Home Screen</strong>.
          </p>
          <p className="setting-hint">The installed app keeps its own profiles, so you’ll add your children again there.</p>
        </>
      )}
      {way === 'menu' && (
        <p>
          Open your browser’s menu and choose <strong>Install</strong> or <strong>Add to Home screen</strong>, if it is there.
        </p>
      )}
      <p className="setting-hint">
        {worksOffline() ? '✓ Saved on this device, so it works without internet.' : 'After it has opened once with internet, it works without.'}
      </p>
    </section>
  );
}
