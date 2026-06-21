## 1. 架构设计

```mermaid
graph TB
    subgraph "UI 层 (React + TypeScript)"
        A1["主播放器组件"]
        A2["均衡器面板"]
        A3["可视化画布"]
        A4["歌词展示"]
        A5["播放列表"]
        A6["设置面板"]
    end

    subgraph "状态管理层 (Zustand)"
        B1["播放器 Store"]
        B2["均衡器 Store"]
        B3["播放列表 Store"]
        B4["设置 Store"]
    end

    subgraph "音频引擎层 (Web Audio API)"
        C1["AudioContext"]
        C2["AudioBufferSourceNode"]
        C3["GainNode 主音量"]
        C4["10x BiquadFilterNode EQ"]
        C5["AnalyserNode 分析器"]
        C6["ScriptProcessor 时间更新"]
        C7["音频目的地"]
    end

    subgraph "数据存储层"
        D1["IndexedDB 元数据"]
        D2["localStorage 设置"]
        D3["File System Access API"]
    end

    subgraph "系统 API 层"
        E1["Media Session API"]
        E2["键盘事件监听"]
        E3["Window API"]
    end

    A1 --> B1
    A2 --> B2
    A3 --> B1
    A4 --> B1
    A5 --> B3
    A6 --> B4

    B1 --> C1
    B2 --> C4
    B3 --> D1
    B4 --> D2

    C2 --> C4
    C4 --> C3
    C3 --> C5
    C5 --> C7

    B1 --> E1
    B1 --> E2
    A1 --> E3
```

## 2. 技术描述

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **状态管理**: Zustand
- **样式方案**: Tailwind CSS 3
- **图标库**: Lucide React
- **音频处理**: Web Audio API (AudioBufferSourceNode, BiquadFilterNode, AnalyserNode, GainNode)
- **数据存储**: IndexedDB (元数据) + localStorage (设置)
- **文件访问**: File System Access API
- **系统集成**: Media Session API

## 3. 目录结构

```
src/
├── components/
│   ├── player/
│   │   ├── AlbumCover.tsx        # 专辑封面 + 唱片旋转
│   │   ├── PlayerControls.tsx    # 播放控制按钮
│   │   ├── ProgressBar.tsx       # 进度条
│   │   └── VolumeControl.tsx     # 音量控制
│   ├── equalizer/
│   │   ├── EqualizerPanel.tsx    # 均衡器面板
│   │   ├── EQSlider.tsx          # 单个 EQ 滑块
│   │   └── PresetSelector.tsx    # 预设选择器
│   ├── visualizer/
│   │   ├── Visualizer.tsx        # 可视化容器
│   │   ├── BarVisualizer.ts      # 频谱条形图
│   │   ├── WaveVisualizer.ts     # 波形图
│   │   ├── RingVisualizer.ts     # 环形频谱
│   │   └── ParticleVisualizer.ts # 粒子光晕
│   ├── lyrics/
│   │   ├── LyricsDisplay.tsx     # 歌词展示
│   │   └── DesktopLyrics.tsx     # 桌面歌词
│   ├── playlist/
│   │   ├── PlaylistPanel.tsx     # 播放列表面板
│   │   ├── PlaylistItem.tsx      # 列表项
│   │   └── TabSwitcher.tsx       # Tab 切换
│   └── common/
│       ├── Modal.tsx             # 模态框
│       └── Slider.tsx            # 自定义滑块
├── hooks/
│   ├── useAudioEngine.ts         # 音频引擎 Hook
│   ├── useEqualizer.ts           # 均衡器 Hook
│   ├── useVisualizer.ts          # 可视化 Hook
│   ├── useLyrics.ts              # 歌词 Hook
│   ├── useMediaSession.ts        # Media Session Hook
│   └── useKeyboardShortcuts.ts   # 键盘快捷键 Hook
├── stores/
│   ├── playerStore.ts            # 播放器状态
│   ├── equalizerStore.ts         # 均衡器状态
│   ├── playlistStore.ts          # 播放列表状态
│   └── settingsStore.ts          # 设置状态
├── utils/
│   ├── audio/
│   │   ├── AudioEngine.ts        # 音频引擎类
│   │   ├── AudioBufferManager.ts # 缓冲管理
│   │   └── GaplessPlayer.ts      # 无缝播放
│   ├── lrc/
│   │   ├── lrcParser.ts          # LRC 解析
│   │   └── karaokeParser.ts      # 卡拉 OK 解析
│   ├── storage/
│   │   ├── indexedDB.ts          # IndexedDB 封装
│   │   └── storage.ts            # localStorage 封装
│   └── file/
│       └── fileImporter.ts       # 文件导入
├── types/
│   ├── audio.ts                  # 音频类型
│   ├── playlist.ts               # 播放列表类型
│   ├── equalizer.ts              # 均衡器类型
│   └── lyrics.ts                 # 歌词类型
├── mock/
│   ├── songs.ts                  # Mock 歌曲数据
│   └── recommendations.ts        # Mock 推荐数据
├── pages/
│   └── PlayerPage.tsx            # 主播放器页面
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 音频链路设计

```
AudioBufferSourceNode → 10x BiquadFilterNode (EQ) → GainNode (主音量)
                                                           ↓
                                                    AnalyserNode (可视化)
                                                           ↓
                                                  AudioDestinationNode
```

### 4.1 10 段均衡器频率
| 序号 | 频率 | 类型 |
|------|------|------|
| 1 | 32Hz | lowshelf |
| 2 | 64Hz | peaking |
| 3 | 125Hz | peaking |
| 4 | 250Hz | peaking |
| 5 | 500Hz | peaking |
| 6 | 1kHz | peaking |
| 7 | 2kHz | peaking |
| 8 | 4kHz | peaking |
| 9 | 8kHz | peaking |
| 10 | 16kHz | highshelf |

### 4.2 EQ 预设
| 预设名称 | 增益分布 (32Hz ~ 16kHz) |
|---------|---------------------|
| 流行 | [3, 2, 1, -1, -2, -1, 1, 2, 3, 3] |
| 摇滚 | [5, 4, 3, 1, -1, -1, 1, 3, 4, 5] |
| 古典 | [2, 1, 0, 0, 0, 0, 0, 0, 1, 2] |
| 爵士 | [3, 2, 1, 2, -1, -1, 0, 1, 2, 3] |
| 电子 | [4, 3, 2, 0, -2, 0, 2, 3, 4, 4] |
| 人声 | [-2, -1, 0, 2, 4, 4, 3, 2, 1, 0] |
| 低音增强 | [6, 5, 4, 2, 0, 0, 0, 0, 0, 0] |
| 高音增强 | [0, 0, 0, 0, 0, 1, 2, 4, 5, 6] |

## 5. 数据模型

### 5.1 歌曲元数据 (IndexedDB)
```typescript
interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  coverUrl?: string;
  filePath?: string;
  fileSize: number;
  fileType: string;
  dateAdded: number;
  playCount: number;
  favorite: boolean;
}
```

### 5.2 播放列表
```typescript
interface Playlist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: number;
}
```

### 5.3 播放历史
```typescript
interface PlayHistory {
  songId: string;
  playedAt: number;
  duration: number;
}
```

### 5.4 均衡器设置
```typescript
interface EQSettings {
  gains: number[];
  preset: string;
}

interface CustomPreset {
  name: string;
  gains: number[];
}
```

### 5.5 播放器设置 (localStorage)
```typescript
interface PlayerSettings {
  volume: number;
  playbackRate: number;
  pitch: number;
  isShuffle: boolean;
  repeatMode: 'none' | 'one' | 'all';
  crossfadeDuration: number;
  gapless: boolean;
  visualizerType: 'bar' | 'wave' | 'ring' | 'particle';
  showLyrics: boolean;
  karaokeMode: boolean;
  desktopLyrics: boolean;
}
```

### 5.6 歌词数据
```typescript
interface LyricLine {
  time: number;
  text: string;
  syllables?: { time: number; text: string; duration: number }[];
}
```

## 6. 核心功能实现要点

### 6.1 音频引擎
- 使用 AudioBufferSourceNode 进行精确播放控制
- 10 个 BiquadFilterNode 串联实现均衡器
- AnalyserNode 获取频率数据用于可视化
- GainNode 控制主音量和淡入淡出
- ScriptProcessorNode 或 requestAnimationFrame 实现进度更新

### 6.2 变速不变调
- 使用 playbackRate 控制播放速度
- 升降调通过调节 playbackRate + 补偿实现，或使用 PitchShift 算法

### 6.3 AB 循环
- 记录 A、B 时间点
- 播放到 B 点时自动跳回 A 点
- 支持淡入淡出过渡

### 6.4 无缝播放 (Gapless)
- 预加载下一首歌曲的 AudioBuffer
- 当前歌曲结束时立即开始下一首
- 精确计算交叉淡入淡出时间点

### 6.5 淡入淡出
- 播放开始时音量从 0 渐变到目标音量
- 暂停/停止时音量渐变到 0
- 切歌时交叉淡入淡出

### 6.6 LRC 歌词解析
- 支持标准 LRC 格式 [mm:ss.xx]
- 支持卡拉 OK 格式逐音节时间戳
- 逐行/逐字高亮匹配

### 6.7 桌面歌词
- 使用 window.open 创建独立窗口
- 设置 transparent + alwaysOnTop
- 通过 postMessage 与主窗口通信

### 6.8 IndexedDB 存储
- 存储歌曲元数据（不存储音频文件本身）
- 存储播放历史和收藏记录
- 支持索引查询

## 7. 路由定义
| 路由 | 用途 |
|------|------|
| / | 主播放器页面 |

本项目为单页应用，主要通过面板切换展示不同功能。
