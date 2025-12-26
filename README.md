# ПРОТОКОЛ ЛАБОРАТОРНОЇ РОБОТИ

## Розробка додатку для візуалізації вимірювань GPS

## 1. МЕТА РОБОТИ

Розробити веб-додаток, який:
- Зчитує дані з емульованої вимірювальної частини GPS через WebSocket
- Розраховує положення об'єкта двома методами (аналітичним та чисельним)
---

## 2. ТЕХНІЧНИЙ СТЕК

| Технологія | Призначення | Версія |
|------------|-------------|---------|
| **React** | UI Framework | 19.1.1 |
| **TypeScript** | Типізація | ~5.9.3 |
| **Vite** | Build Tool | ^7.1.7 |
| **Redux Toolkit** | State Management | ^2.9.2 |
| **Recharts** | Візуалізація графіків | ^3.3.0 |
| **Axios** | HTTP клієнт | ^1.13.1 |
| **Pyodide** | Python у браузері | ^0.29.0 |
| **NumPy** | Математичні операції | - |
| **SciPy** | Наукові обчислення | - |

---
## 3. ХІД ВИКОНАННЯ РОБОТИ

### 3.1 Запуск Docker емулятора

```bash
# Завантаження Docker image
docker pull iperekrestov/university:gps-emulation-service

# Запуск контейнера
docker run --name gps-emulator -p 5001:4000 iperekrestov/university:gps-emulation-service
```

**Примітка:** Порт 4001 з документації було змінено на 5001 у константах проекту.

### 3.2 Встановлення залежностей

```bash
npm install
```

**Основні залежності:**
- `react`, `react-dom` - UI бібліотека
- `@reduxjs/toolkit`, `react-redux` - управління станом
- `recharts` - графіки
- `axios` - HTTP запити
- `pyodide` - Python у браузері

### 3.3 Реалізація WebSocket підключення

**Файл:** `src/services/websocket.ts`

Створено клас `WebSocketService` з функціоналом:
- Підключення/відключення
- Обробка повідомлень
- Обробка помилок
- Паттерн Observer для підписки на події

```typescript
export class WebSocketService {
  private ws: WebSocket | null = null;
  private messageHandlers: Set<WebSocketMessageHandler> = new Set();

  connect(url: string = WS_URL): void {
    this.ws = new WebSocket(url);
    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.messageHandlers.forEach(handler => handler(data));
    };
  }
}
```

### 3.4 Реалізація аналітичного методу

**Файл:** `src/calculations/analytical.ts`

**Алгоритм:**
1. Розрахунок відстаней від часових міток
2. Формування системи лінійних рівнянь
3. Розв'язання системи
4. Валідація результату

**Особливості реалізації:**
- Перевірка на колінеарність супутників (division by zero)
- Перевірка на NaN значення
- Використання перших 3 супутників (мінімум для трилатерації)

```typescript
export function calculateAnalyticalPosition(
  satellites: SatelliteData[]
): Position | null {
  if (satellites.length < 3) return null;

  const [sat1, sat2, sat3] = satellites.slice(0, 3);

  // Формування коефіцієнтів системи рівнянь
  const A = 2 * (x2 - x1);
  const B = 2 * (y2 - y1);
  // ... інші коефіцієнти

  // Розв'язок системи
  const x = (C * E - F * B) / (E * A - B * D);
  const y = (C * D - A * F) / (B * D - A * E);

  return { x, y, method: 'analytical', timestamp: Date.now() };
}
```

### 3.5 Реалізація чисельного методу (Pyodide + SciPy)

**Вибраний варіант:** Варіант 5 - WebAssembly з Pyodide

**Переваги:**
- Використання scipy.optimize - industry standard
- Клієнтська архітектура (без бекенду)
- Високоточні обчислення

**Файл:** `src/services/pyodide.ts`

```typescript
export async function initPyodide(): Promise<PyodideInterface> {
  const pyodide = await loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.29.0/full/',
  });

  // Завантаження пакетів
  await pyodide.loadPackage(['numpy', 'scipy']);

  // Завантаження Python коду
  await pyodide.runPythonAsync(gpsCalculationsPy);

  return pyodide;
}
```

**Файл:** `src/services/gps_calculations.py`

```python
import numpy as np
from scipy.optimize import minimize

def calculate_position(satellites_data):
    def objective(point):
        x, y = point
        total_error = 0

        for sat_x, sat_y, measured_dist in satellites_data:
            calc_dist = np.sqrt((x - sat_x) ** 2 + (y - sat_y) ** 2)
            total_error += (calc_dist - measured_dist) ** 2

        return total_error

    # Початковий здогад: середня позиція супутників
    avg_x = np.mean([s[0] for s in satellites_data])
    avg_y = np.mean([s[1] for s in satellites_data])
    initial_guess = [avg_x, avg_y]

    # Мінімізація функції втрат
    result = minimize(objective, initial_guess)

    return result.x.tolist()
```

**Особливості:**
- Метод BFGS (за замовчуванням у minimize)
- Розумний початковий здогад
- Обробка помилок у TypeScript обгортці

### 3.6 Redux middleware для WebSocket

**Файл:** `src/store/websocket/websocketMiddleware.ts`

**Функціонал:**
- Автоматичне підключення до WebSocket
- Буферизація супутників
- Автоматичний запуск розрахунків при наявності ≥3 супутників
- Видалення застарілих даних (>5 секунд)

```typescript
wsService.onMessage((data: any) => {
  const satelliteData: SatelliteData = {
    ...data,
    receivedAt: data.receivedAt || Date.now()
  };

  if (isValidSatelliteData(satelliteData)) {
    store.dispatch(addSatelliteData(satelliteData));
    satelliteBuffer.set(satelliteData.id, satelliteData);

    // Розрахунок через 100ms після останнього повідомлення
    calculationTimer = setTimeout(() => {
      const satellites = Array.from(satelliteBuffer.values());
      if (satellites.length >= 3) {
        store.dispatch(calculateAnalytical(satellites));
        store.dispatch(calculateNumerical(satellites));
      }
    }, 100);
  }
});
```

### 3.7 Візуалізація (Recharts)

**Файл:** `src/components/Graph/SatelliteChart.tsx`

**Елементи графіку:**

| Елемент | Колір | Форма | Опис |
|---------|-------|-------|------|
| Супутники | #00FFFF (блакитний) | Коло | Поточні позиції супутників |
| Аналітична позиція | #00FF41 (зелений) | Трикутник | Результат аналітичного методу |
| Чисельна позиція | #FFFF00 (жовтий) | Зірка | Результат чисельного методу |

**Додаткова інформація:**
- Координати обох позицій
- Різниця між методами (ΔPOS) у кілометрах

```typescript
<ScatterChart>
  <Scatter name="SATELLITES" data={satelliteData}
           fill="#00FFFF" shape="circle" />
  <Scatter name="ANALYTICAL" data={analyticalData}
           fill="#00FF41" shape="triangle" />
  <Scatter name="NUMERICAL" data={numericalData}
           fill="#FFFF00" shape="star" />
</ScatterChart>
```

### 3.8 REST API для керування конфігурацією

**Файл:** `src/services/api.ts`

```typescript
// GET http://localhost:5001/config
export async function getConfig(): Promise<EmulatorConfig> {
  const response = await axios.get(`${API_URL}/config`);
  return response.data;
}

// POST http://localhost:5001/config
export async function updateConfig(
  config: EmulatorConfig
): Promise<EmulatorConfig> {
  const response = await axios.post(`${API_URL}/config`, config, {
    headers: { 'Content-Type': 'application/json' }
  });
  return response.data;
}
```

**Параметри що налаштовуються:**
- `emulationZoneSize` - розмір зони (10-1000 км)
- `messageFrequency` - частота повідомлень (0.1-10 msg/s)
- `satelliteSpeed` - швидкість супутників (10-500 км/год)
- `objectSpeed` - швидкість об'єкта (1-200 км/год)

---

## 4. РЕЗУЛЬТАТИ РОБОТИ

### Скріншот інтерфейсу
![img.png](img.png)

## 5. ВИСНОВКИ
У ході виконання лабораторної роботи було успішно розроблено веб-додаток для взаємодії з GPS-емулятором, який отримує та обробляє потокові дані в реальному часі через протокол WebSocket. Ключовим досягненням стала реалізація двох незалежних алгоритмів визначення координат — аналітичної трилатерації та чисельної оптимізації, що виконуються безпосередньо у браузері завдяки інтеграції Python-бібліотек через Pyodide. Використання сучасного стеку технологій, зокрема React, Redux та TypeScript, дозволило створити надійну архітектуру для візуалізації руху об'єкта та порівняння точності математичних методів "на льоту". Цей проект продемонстрував ефективність перенесення складних обчислень на клієнтську сторону та підтвердив важливість розділення логіки обробки даних і їх відображення. 