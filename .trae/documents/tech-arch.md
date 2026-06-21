## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        A["React 18 + TypeScript"]
        B["Three.js (@react-three/fiber)"]
        C["Tailwind CSS 3"]
        D["Zustand 状态管理"]
        E["Chart.js 图表"]
        F["SheetJS (xlsx) 导出"]
    end
    subgraph "数据层"
        G["Mock 数据服务"]
        H["LocalStorage 持久化"]
        I["定时任务 (setInterval)"]
    end
    subgraph "外部服务"
        J["Lucide React 图标"]
    end
    A --> B
    A --> C
    A --> D
    A --> E
    A --> F
    D --> G
    G --> H
    G --> I
    A --> J
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript@5 + Vite@5
- **3D渲染**：three@0.160, @react-three/fiber@8, @react-three/drei@9
- **样式方案**：tailwindcss@3
- **状态管理**：zustand@4
- **图表库**：chart.js@4 + react-chartjs-2@5
- **Excel导出**：xlsx@0.18
- **图标库**：lucide-react@0.294
- **后端**：无，采用 Mock 数据 + LocalStorage 模拟持久化

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| /login | 人脸识别登录页 |
| /dashboard | 3D智慧城市主场景（首页） |
| /warning | 预警中心（工单审批） |
| /briefing | 天气简报库 |
| /export | 日报导出 |
| /logs | 操作日志 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    USER {
        string id PK
        string name
        string role "observer/forecaster/director"
        string avatar
        datetime lastLogin
    }
    STATION {
        string id PK
        string name
        float lat
        float lng
        float positionX
        float positionZ
        string status "normal/warning"
    }
    WEATHER_DATA {
        string id PK
        string stationId FK
        float temperature
        float humidity
        float pressure
        float windSpeed
        float windDirection
        float visibility
        datetime timestamp
    }
    WARNING {
        string id PK
        string stationId FK
        string type "wind/fog"
        string level
        string description
        string status "pending/reviewing/finalizing/approved/rejected/published"
        string currentApprover "observer/forecaster/director"
        string observerRemark
        string forecasterRemark
        string directorRemark
        datetime createdAt
        datetime publishedAt
    }
    DAILY_REPORT {
        string id PK
        date date
        json stationExtremes
        int warningCount
        float accuracy
        datetime createdAt
    }
    BRIEFING {
        string id PK
        datetime generatedAt
        string summary
        json stationData
    }
    OPERATION_LOG {
        string id PK
        string userId FK
        string action
        string target
        string detail
        datetime timestamp
    }
```

### 4.2 TypeScript 类型定义

```typescript
type UserRole = 'observer' | 'forecaster' | 'director';

interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  lastLogin: string;
}

interface Station {
  id: string;
  name: string;
  lat: number;
  lng: number;
  positionX: number;
  positionZ: number;
  status: 'normal' | 'warning';
}

interface WeatherData {
  id: string;
  stationId: string;
  temperature: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  visibility: number;
  timestamp: string;
}

type WarningType = 'wind' | 'fog';
type WarningStatus = 'pending' | 'reviewing' | 'finalizing' | 'approved' | 'rejected' | 'published';

interface Warning {
  id: string;
  stationId: string;
  type: WarningType;
  level: string;
  description: string;
  status: WarningStatus;
  currentApprover: UserRole;
  observerRemark?: string;
  forecasterRemark?: string;
  directorRemark?: string;
  createdAt: string;
  publishedAt?: string;
}

interface DailyReport {
  id: string;
  date: string;
  stationExtremes: Record<string, {
    maxTemp: number;
    minTemp: number;
    maxWind: number;
    minVisibility: number;
  }>;
  warningCount: number;
  accuracy: number;
  createdAt: string;
}

interface Briefing {
  id: string;
  generatedAt: string;
  summary: string;
  stationData: WeatherData[];
}

interface OperationLog {
  id: string;
  userId: string;
  action: string;
  target: string;
  detail: string;
  timestamp: string;
}
```
