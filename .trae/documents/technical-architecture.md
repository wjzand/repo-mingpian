## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        A["React 18 SPA"] --> B["React Router v6 路由"]
        A --> C["Tailwind CSS 样式"]
        A --> D["Zustand 状态管理"]
        A --> E["Framer Motion 动画"]
    end

    subgraph "功能层"
        F["qrcode.js 二维码生成/扫描"]
        G["SheetJS Excel导出"]
        H["Web Audio API 语音备注"]
        I["MediaDevices API 拍照"]
        J["Geolocation API 雷达定位"]
    end

    subgraph "数据层"
        K["IndexedDB 本地存储"]
        L["LocalStorage 配置缓存"]
        M["Service Worker PWA离线"]
    end

    A --> F
    A --> G
    A --> H
    A --> I
    A --> J
    A --> K
    A --> L
    A --> M
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite
- **样式方案**：Tailwind CSS@3 + CSS Modules（自定义动画）
- **路由**：React Router v6（HashRouter，兼容微信浏览器）
- **状态管理**：Zustand（轻量级，适合移动端H5）
- **动画库**：Framer Motion（名片交换动效、页面切换）
- **二维码**：qrcode.js（生成）+ html5-qrcode（扫描）
- **导出**：SheetJS（Excel导出）+ 文本拼接（vCard格式）
- **语音备注**：Web Audio API + MediaRecorder API
- **数据存储**：IndexedDB（Dexie.js封装，大容量名片数据）+ LocalStorage（用户配置）
- **离线支持**：PWA（Service Worker + manifest.json）
- **后端服务**：无（纯前端，所有数据本地存储）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 首页（我的名片），展示个人名片卡和交换入口 |
| `/scan` | 扫码交换，调用摄像头扫描二维码 |
| `/qrcode` | 出示二维码，全屏展示个人二维码 |
| `/radar` | 雷达发现，搜索附近用户 |
| `/exchange-success` | 交换成功，播放碰撞动画+备注入口 |
| `/collection` | 收集箱，名片列表+搜索筛选 |
| `/card/:id` | 名片详情页，完整信息+标签+备注+跟进 |
| `/follow-up` | 跟进系统，提醒列表+跟进记录 |
| `/discover` | 发现页，人脉推荐+标签云 |
| `/profile` | 我的，个人中心+设置 |
| `/team` | 团队共享，名片池+成员管理 |
| `/edit-card` | 编辑名片，表单页 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    User ||--o{ BusinessCard : owns
    User ||--o{ Team : manages
    User ||--o{ FollowUp : creates
    BusinessCard ||--o{ Tag : has
    BusinessCard ||--o{ VoiceNote : has
    BusinessCard ||--o{ ScenePhoto : has
    BusinessCard ||--o{ FollowUp : triggers
    Team ||--o{ TeamMember : contains
    Team ||--o{ BusinessCard : shares

    User {
        string id PK
        string name
        string title
        string company
        string phone
        string wechat
        string email
        string avatar
        string companyLogo
        string qrCodeData
        number createdAt
    }

    BusinessCard {
        string id PK
        string userId FK
        string name
        string title
        string company
        string phone
        string wechat
        string email
        string avatar
        string companyLogo
        string exchangeMethod
        string exchangeEvent
        number exchangeTime
        string teamId FK
        boolean isShared
        number importance
    }

    Tag {
        string id PK
        string cardId FK
        string name
        string color
        boolean isPreset
    }

    VoiceNote {
        string id PK
        string cardId FK
        blob audioData
        number duration
        number createdAt
    }

    ScenePhoto {
        string id PK
        string cardId FK
        blob imageData
        number createdAt
    }

    FollowUp {
        string id PK
        string cardId FK
        string userId FK
        string content
        string method
        number remindAt
        boolean isCompleted
        number createdAt
    }

    Team {
        string id PK
        string name
        string creatorId FK
        number createdAt
    }

    TeamMember {
        string id PK
        string teamId FK
        string userId FK
        string role
    }
```

### 4.2 数据定义语言

```sql
-- IndexedDB 通过 Dexie.js 定义，以下为逻辑结构

-- 用户表
CREATE TABLE User (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    title TEXT,
    company TEXT,
    phone TEXT,
    wechat TEXT,
    email TEXT,
    avatar TEXT,
    companyLogo TEXT,
    qrCodeData TEXT,
    createdAt REAL NOT NULL
);

-- 名片表
CREATE TABLE BusinessCard (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    name TEXT NOT NULL,
    title TEXT,
    company TEXT,
    phone TEXT,
    wechat TEXT,
    email TEXT,
    avatar TEXT,
    companyLogo TEXT,
    exchangeMethod TEXT,
    exchangeEvent TEXT,
    exchangeTime REAL NOT NULL,
    teamId TEXT,
    isShared INTEGER DEFAULT 0,
    importance INTEGER DEFAULT 0,
    FOREIGN KEY (userId) REFERENCES User(id)
);

-- 标签表
CREATE TABLE Tag (
    id TEXT PRIMARY KEY,
    cardId TEXT NOT NULL,
    name TEXT NOT NULL,
    color TEXT NOT NULL,
    isPreset INTEGER DEFAULT 0,
    FOREIGN KEY (cardId) REFERENCES BusinessCard(id)
);

-- 语音备注表
CREATE TABLE VoiceNote (
    id TEXT PRIMARY KEY,
    cardId TEXT NOT NULL,
    audioData BLOB,
    duration REAL,
    createdAt REAL NOT NULL,
    FOREIGN KEY (cardId) REFERENCES BusinessCard(id)
);

-- 现场照片表
CREATE TABLE ScenePhoto (
    id TEXT PRIMARY KEY,
    cardId TEXT NOT NULL,
    imageData BLOB,
    createdAt REAL NOT NULL,
    FOREIGN KEY (cardId) REFERENCES BusinessCard(id)
);

-- 跟进表
CREATE TABLE FollowUp (
    id TEXT PRIMARY KEY,
    cardId TEXT NOT NULL,
    userId TEXT NOT NULL,
    content TEXT,
    method TEXT,
    remindAt REAL,
    isCompleted INTEGER DEFAULT 0,
    createdAt REAL NOT NULL,
    FOREIGN KEY (cardId) REFERENCES BusinessCard(id),
    FOREIGN KEY (userId) REFERENCES User(id)
);

-- 团队表
CREATE TABLE Team (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    creatorId TEXT NOT NULL,
    createdAt REAL NOT NULL,
    FOREIGN KEY (creatorId) REFERENCES User(id)
);

-- 团队成员表
CREATE TABLE TeamMember (
    id TEXT PRIMARY KEY,
    teamId TEXT NOT NULL,
    userId TEXT NOT NULL,
    role TEXT DEFAULT 'member',
    FOREIGN KEY (teamId) REFERENCES Team(id),
    FOREIGN KEY (userId) REFERENCES User(id)
);
```

## 5. 关键技术方案

### 5.1 二维码方案
- 生成：使用 qrcode.js 将名片信息编码为JSON字符串生成二维码
- 扫描：使用 html5-qrcode 库调用摄像头实时扫描解析
- 二维码内容格式：`{type: 'card_exchange', data: {id, name, title, company, phone, wechat, email}}`

### 5.2 雷达发现方案
- 基于 Geolocation API 获取用户位置
- 使用 localStorage 模拟"附近用户"发现（演示模式）
- 生产环境可接入 WebRTC 或 WebSocket 服务实现实时发现

### 5.3 数据存储方案
- 使用 Dexie.js 封装 IndexedDB 操作
- 名片数据、语音、照片存储在 IndexedDB
- 用户配置、标签偏好存储在 LocalStorage
- Service Worker 实现离线缓存和PWA支持

### 5.4 导出方案
- Excel：SheetJS 生成 .xlsx 文件，含姓名/公司/职位/电话/邮箱/标签/备注
- vCard：文本拼接 vCard 3.0 格式，支持导入手机通讯录
- 文件名自动生成：`{展会名}名片_共{数量}张`

### 5.5 动画方案
- Framer Motion 实现名片交换碰撞动画、飞入动效
- CSS Animation 实现雷达扫描、标签渐变
- React Transition Group 实现页面切换过渡
