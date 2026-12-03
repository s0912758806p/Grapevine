/**
 * Traditional Chinese UI strings — the source dictionary. Its shape defines the
 * `Dictionary` type, so en.ts fails type-checking if it misses or adds a key.
 * Values are strings with `{name}` placeholders, or `{ one, other }` plurals.
 */
export const zhTW = {
  common: {
    siteName: "Grapevine",
  },
  lang: {
    switchToEn: "EN",
    switchToZh: "中文",
    switchLabel: "切換語言",
  },
  nav: {
    mainMenu: "主選單",
    feed: "動態牆",
    bookmarks: "我的收藏",
    meetups: "聚會地圖",
    stats: "論壇數據",
    boards: "看板",
    mainTabs: "主要分頁",
    tabHome: "首頁",
    tabBoards: "看板",
    tabBookmarks: "收藏",
    tabMe: "我",
    newThread: "發表主題",
  },
  shell: {
    skipToContent: "跳到主要內容",
    home: "Grapevine 首頁",
    search: "搜尋",
    newThread: "發表主題",
    signIn: "登入",
    userMenu: "{name} 的選單",
    signedInBefore: "以",
    signedInAfter: "登入",
    myProfile: "我的個人頁",
    myBookmarks: "我的收藏",
    signOut: "登出",
    demoBanner: "這是示範站：顯示的是範例資料，可以隨意發文、回覆、投票試試，內容不會儲存。",
    goToMain: "前往正式站",
    sampleBanner: "目前顯示的是範例資料，尚未連接 GitHub Discussions。發文、回覆和投票暫時不會儲存。",
    footerTagline: "Grapevine · 建立在 GitHub Discussions 上的開發者論壇",
    footerLinks: "頁尾連結",
    rules: "公告與版規",
    stats: "論壇數據",
    onGitHub: "在 GitHub 上看討論",
    source: "原始碼",
    aside: "側欄",
  },
  search: {
    label: "搜尋論壇",
    placeholder: "搜尋主題、標籤或成員",
  },
  theme: {
    toDark: "切換為深色模式",
    toLight: "切換為淺色模式",
  },
  boardNames: {
    announcements: "公告",
    general: "綜合討論",
    qa: "技術問答",
    columns: "作者專欄",
    weekly: "週刊共讀",
    jobs: "職缺",
    rumors: "八卦牆",
    meetups: "在地聚會",
  },
} as const;
