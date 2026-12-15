export class MicroToast {
  private el: HTMLDivElement;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(root: ShadowRoot) {
    this.el = document.createElement('div');
    this.el.className = 'pd-toast';
    this.el.setAttribute('role', 'status');
    this.el.setAttribute('aria-live', 'polite');
    root.appendChild(this.el);
  }

  show(message: string, durationMs = 1150): void {
    this.el.textContent = message;
    this.el.classList.add('is-show');
    if (this.hideTimer !== null) clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => {
      this.el.classList.remove('is-show');
      this.hideTimer = null;
    }, durationMs);
  }

  dispose(): void {
    if (this.hideTimer !== null) clearTimeout(this.hideTimer);
    this.el.remove();
  }
}
