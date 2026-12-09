/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MQTT_PREFIX: string
  readonly VITE_MQTT_USERNAME: string
  readonly VITE_MQTT_PASSWORD: string
  readonly VITE_HOST: string
  readonly VITE_UPDATE_URL: string
  readonly VITE_CHECK_UPDATE_TIMING: string
  readonly VITE_SYNC_SCRIPT_CONFIG_TIMING: string
  readonly VITE_ANALYSIS_LOG_TIMING : string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
