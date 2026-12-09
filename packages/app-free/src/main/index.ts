import { app, shell, BrowserWindow } from 'electron'
import { join, dirname } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import initIpcMain from './controllers/init'
import logger from './utils/logger'
import { setupAutoLaunch } from './utils/tools'
import winManager from './utils/winManager'
import { init, exit } from './hooks/mainLifecycle'

// 监听全局错误
process.on('uncaughtException', (error) => {
  logger.error('全局错误', {
    message: error.message
  })
})

// 未捕获的异常
process.on('unhandledRejection', (error: Error) => {
  logger.error('未处理的异常', {
    message: error.message
  })
})

function createWindow() {
  process.setMaxListeners(Infinity)

  logger.info(`appName: ${app.getName()}`)
  logger.info(`appPath: ${process.execPath}`)
  logger.info(`appResourcesPath: ${join(dirname(process.execPath), './resources')}`)

  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    resizable: false, // ❗ 禁止调整窗口大小
    maximizable: false, // 禁止最大化（顺手一起关）
    fullscreenable: false, // 禁止全屏
    show: false,
    autoHideMenuBar: true, // 隐藏菜单栏
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', async () => {
    try {
      mainWindow.show()
      await init() // 初始化
    } catch (error: any) {
      logger.error('初始化应用失败', {
        message: error.message
      })
      if (error.message === '409' || error.message === '500') {
        logger.error('关闭应用')
        mainWindow.close()
      }
    }
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('closed', async () => {
    winManager.removeWin('main')
  })

  return mainWindow
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  const mainWindow = createWindow()

  winManager.addWin('main', mainWindow)

  {
    // 设置开机启动
    !is.dev && setupAutoLaunch(true)
  }

  // IPC init
  initIpcMain()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', async () => {
  if (process.platform !== 'darwin') {
    await exit()
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
