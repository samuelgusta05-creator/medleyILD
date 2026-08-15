/**
 * Manages Screen Wake Lock API to prevent mobile screens from sleeping during live stage performance.
 */
export class WakeLockManager {
  private wakeLockSentinel: any = null;
  private isRequested: boolean = false;

  public async requestLock(): Promise<boolean> {
    if (typeof window === 'undefined' || !('wakeLock' in navigator)) {
      console.warn('Screen Wake Lock API não é suportado neste navegador.');
      return false;
    }

    this.isRequested = true;

    try {
      this.wakeLockSentinel = await (navigator as any).wakeLock.request('screen');
      this.wakeLockSentinel.addEventListener('release', () => {
        // Re-acquire if released due to app visibility change
        if (this.isRequested && document.visibilityState === 'visible') {
          this.requestLock();
        }
      });
      return true;
    } catch (err) {
      console.warn('Não foi possível ativar Wake Lock de tela:', err);
      return false;
    }
  }

  public releaseLock(): void {
    this.isRequested = false;
    if (this.wakeLockSentinel) {
      try {
        this.wakeLockSentinel.release();
      } catch (err) {}
      this.wakeLockSentinel = null;
    }
  }

  public isLocked(): boolean {
    return !!this.wakeLockSentinel && !this.wakeLockSentinel.released;
  }
}

export const wakeLockManager = new WakeLockManager();
