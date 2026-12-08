type Listener = { remove: () => Promise<void> };
export type BackBridge = {
  addListener: (event: 'backButton', handler: () => void) => Promise<Listener>;
  minimizeApp: () => Promise<void>;
};

// Separate from React so delayed native registration and cleanup can be tested.
export function attachAndroidBack(bridge: BackBridge, goBack: () => boolean) {
  let disposed = false;
  const listener = bridge.addListener('backButton', () => {
    if (!disposed && !goBack()) void bridge.minimizeApp();
  });
  return () => {
    disposed = true;
    void listener.then(handle => handle.remove());
  };
}
