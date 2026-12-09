
import type { LoggerInfo } from "@/utils/logger";
import { z } from 'zod'
import { ScriptConfigBrowser, ScriptConfigBas } from "@/scheduledTask/schema/ScriptConfig";

export type BrowserManagerOptions = {
    platform?: string;
    headless?: boolean; // 是否无头模式
    threadCount: number; // 线程数
    pageLoading: number; // 页面加载时间
    minViewingDuration: number; // 最小浏览时长 秒
    maxViewingDuration: number; // 最大浏览时长 秒
    adsSuccessRate: number; // 广告成功率 0-100
};

export type BrowserData = {
    videoList: string[];
    proxyList: string[];
    callbackLogger: (info: LoggerInfo) => void;
}


// 指纹浏览器配置
export type ScriptConfigBrowserType = z.infer<typeof ScriptConfigBrowser>
// BAS配置
export type ScriptConfigBasType = z.infer<typeof ScriptConfigBas>
