import { BrowserWindow } from "electron";
import logger, { LoggerInfo } from "./logger";


// 窗口管理
class WinManager {
  wins: Map<string, BrowserWindow> = new Map();

  addWin(name: string, win: BrowserWindow){
    if(this.wins.has(name)){
      throw new Error(`窗口 ${name} 已存在`);
    }
    this.wins.set(name, win);
  }

  /**
   * 发送消息给窗口
   * @param name 窗口名称
   * @param channel 消息通道
   * @param data 消息数据
   */
  sendWinMsg<T>(name: string, channel: string, data: T){
    const win = this.wins.get(name);
    if(!win){
      logger.warn(`窗口 ${name} 不存在`);
      return;
    }
    win.webContents.send(channel, JSON.stringify(data));
  }

  /**
   * 发送日志信息
   */
  sendLogMsg(name: string, log: LoggerInfo){
    this.sendWinMsg(name, 'script:logger', log)
  }

  /**
   * 删除窗口
   */
  removeWin(name: string){
    this.wins.delete(name);
  }

}

export default new WinManager();
