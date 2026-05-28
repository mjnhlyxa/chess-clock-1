import type { WSMessage } from '@/types';

export type WSAction =
  | 'SWITCH'
  | 'PAUSE'
  | 'RESUME'
  | 'SYNC_REQUEST'
  | 'JOIN';

export class ClockWebSocket {
  private ws: WebSocket | null = null;
  private url: string;
  private playerId: string;
  private playerName: string;
  private onMessage: (msg: WSMessage) => void;
  private onConnect: () => void;
  private onDisconnect: () => void;
  private reconnectAttempts = 0;
  private maxReconnectDelay = 30000;
  private pingInterval: ReturnType<typeof setInterval> | null = null;
  private lastPong: number = Date.now();

  constructor(
    roomCode: string,
    playerId: string,
    playerName: string,
    onMessage: (msg: WSMessage) => void,
    onConnect: () => void,
    onDisconnect: () => void
  ) {
    const wsBase = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';
    this.url = `${wsBase}/ws/clock/${roomCode}`;
    this.playerId = playerId;
    this.playerName = playerName;
    this.onMessage = onMessage;
    this.onConnect = onConnect;
    this.onDisconnect = onDisconnect;
  }

  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) return;

    try {
      this.ws = new WebSocket(`${this.url}?playerId=${this.playerId}&playerName=${this.playerName}`);

      this.ws.onopen = () => {
        this.reconnectAttempts = 0;
        this.onConnect();
        this.startPing();
        this.send({ type: 'JOIN', playerId: this.playerId, playerName: this.playerName });
      };

      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as WSMessage;
          if (msg.type === 'PING') {
            this.send({ type: 'PONG' });
            this.lastPong = Date.now();
            return;
          }
          this.onMessage(msg);
        } catch {
          console.error('Failed to parse WS message');
        }
      };

      this.ws.onclose = () => {
        this.stopPing();
        this.onDisconnect();
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.ws?.close();
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= 10) return;

    const delay = Math.min(
      1000 * Math.pow(2, this.reconnectAttempts),
      this.maxReconnectDelay
    );
    this.reconnectAttempts++;

    setTimeout(() => this.connect(), delay);
  }

  private startPing(): void {
    this.pingInterval = setInterval(() => {
      if (Date.now() - this.lastPong > 20000) {
        this.ws?.close();
      }
    }, 15000);
  }

  private stopPing(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  send(msg: Record<string, unknown>): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  sendSwitch(): void {
    this.send({ type: 'SWITCH', playerId: this.playerId, timestamp: Date.now() });
  }

  sendPause(): void {
    this.send({ type: 'PAUSE', playerId: this.playerId });
  }

  sendResume(): void {
    this.send({ type: 'RESUME', playerId: this.playerId });
  }

  requestSync(): void {
    this.send({ type: 'SYNC_REQUEST' });
  }

  close(): void {
    this.stopPing();
    this.ws?.close();
    this.ws = null;
  }
}
