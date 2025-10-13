// src\app\types\global.d.ts
export {};
// tell TS about `window.turnstile`
declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          size?: "normal" | "compact" | "invisible" | "flexible";
        }
      ) => number;
      reset: (widgetId: number) => void;
    };
  }
}
