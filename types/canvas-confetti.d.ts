declare module 'canvas-confetti' {
  export interface ConfettiOptions {
    [key: string]: unknown;
  }

  export default function confetti(options?: ConfettiOptions): void;
}
