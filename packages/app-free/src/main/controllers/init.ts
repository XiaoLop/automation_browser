import { enumControllerMethods } from '../utils/IpcControllers'
import SystemController from './system'

export default function initIpcMain() {
  enumControllerMethods([new SystemController()])
}
