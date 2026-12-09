export type MqttOptions = {
  host: string;
  clientId: string;
  username: string;
  password: string;
  reconnectPeriod: number;
  clean: boolean;
}

export type WatchStatusCallback = (status: number) => void;

export type MqttStatus = 'SUCCESS'|'FAILED'|'TIMEOUT'
