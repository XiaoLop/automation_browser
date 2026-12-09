export type BasLog = {
    symbolMeaning: 'error' | 'waiting' | 'debug' | 'info';
    time: string | null;
    message: string;
}
