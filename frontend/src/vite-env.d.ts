/// <reference types="vite/client" />

interface Window {
    ethereum: {
        isMetaMask?: boolean;
        request: (args: { method: string; params?: Array<unknown> }) => Promise<unknown>;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        on?: (eventName: string, callback: (...args: any[]) => void) => void;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        removeListener?: (eventName: string, callback: (...args: any[]) => void) => void;
    };
}
