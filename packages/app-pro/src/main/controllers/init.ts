import { BrowserWindow } from 'electron'
import { enumControllerMethods } from '../utils/IpcControllers'
import SystemController from './system'

export default function initIpcMain(win:BrowserWindow) {
  enumControllerMethods([new SystemController(win)])
}
