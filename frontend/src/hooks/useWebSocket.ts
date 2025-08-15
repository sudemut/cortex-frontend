import { useEffect, useRef, useState, useCallback } from 'react';
import toast from 'react-hot-toast';

interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: string;
}

interface UseWebSocketOptions {
  url: string;
  onMessage?: (message: WebSocketMessage) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onError?: (error: Event) => void;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  autoReconnect?: boolean;
}

export function useWebSocket({
  url,
  onMessage,
  onOpen,
  onClose,
  onError,
  reconnectInterval = 3000,
  maxReconnectAttempts = 5,
  autoReconnect = true
}: UseWebSocketOptions) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);

  const connect = useCallback(() => {
    if (isConnecting || isConnected) return;

    setIsConnecting(true);
    
    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setIsConnecting(false);
        setReconnectAttempts(0);
        onOpen?.();
        toast.success('Real-time connection established');
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          onMessage?.(message);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        setIsConnecting(false);
        onClose?.();

        if (autoReconnect && reconnectAttempts < maxReconnectAttempts) {
          const nextAttempt = reconnectAttempts + 1;
          setReconnectAttempts(nextAttempt);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            toast.error(`Connection lost. Reconnecting... (${nextAttempt}/${maxReconnectAttempts})`);
            connect();
          }, reconnectInterval);
        } else if (reconnectAttempts >= maxReconnectAttempts) {
          toast.error('Failed to reconnect after maximum attempts');
        }
      };

      ws.onerror = (error) => {
        setIsConnecting(false);
        onError?.(error);
        console.error('WebSocket error:', error);
      };

    } catch (error) {
      setIsConnecting(false);
      console.error('Failed to create WebSocket connection:', error);
    }
  }, [url, autoReconnect, maxReconnectAttempts, reconnectInterval, onOpen, onClose, onError, onMessage]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setIsConnected(false);
    setIsConnecting(false);
    setReconnectAttempts(0);
  }, []);

  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (wsRef.current && isConnected) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket is not connected');
    }
  }, [isConnected]);

  useEffect(() => {
    // Temporarily disable WebSocket connections to prevent infinite loop
    // TODO: Re-enable when backend WebSocket endpoints are working
    if (false) { // Disabled for now
      connect();

      return () => {
        disconnect();
      };
    }
  }, [url]); // Only reconnect when URL changes

  return {
    isConnected,
    isConnecting,
    reconnectAttempts,
    sendMessage,
    connect,
    disconnect
  };
}

// Real-time dashboard hook
export function useRealTimeDashboard() {
  const [dashboardUpdates, setDashboardUpdates] = useState<any>(null);
  const [isRealtimeEnabled, setIsRealtimeEnabled] = useState(false);

  const { isConnected, sendMessage } = useWebSocket({
    url: `${import.meta.env.VITE_WS_URL || 'ws://localhost:8000'}/ws/dashboard`,
    onMessage: (message) => {
      if (message.type === 'dashboard_update') {
        setDashboardUpdates(message.data);
      }
    },
    onOpen: () => {
      setIsRealtimeEnabled(true);
    },
    onClose: () => {
      setIsRealtimeEnabled(false);
    }
  });

  const subscribeToUpdates = useCallback((userId: string) => {
    sendMessage({
      type: 'subscribe',
      data: { user_id: userId, channel: 'dashboard' },
      timestamp: new Date().toISOString()
    });
  }, [sendMessage]);

  const unsubscribeFromUpdates = useCallback(() => {
    sendMessage({
      type: 'unsubscribe',
      data: { channel: 'dashboard' },
      timestamp: new Date().toISOString()
    });
  }, [sendMessage]);

  return {
    isConnected,
    isRealtimeEnabled,
    dashboardUpdates,
    subscribeToUpdates,
    unsubscribeFromUpdates
  };
}

// Real-time notifications hook
export function useRealTimeNotifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const { isConnected } = useWebSocket({
    url: `${import.meta.env.VITE_WS_URL || 'ws://localhost:8000'}/ws/notifications`,
    onMessage: (message) => {
      if (message.type === 'notification') {
        setNotifications(prev => [message.data, ...prev]);
        setUnreadCount(prev => prev + 1);
        
        // Show toast notification
        toast(`${message.data.title}: ${message.data.message}`, {
          duration: 5000
        });
      }
    }
  });

  const markAsRead = useCallback((notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, read: true }
          : notif
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    );
    setUnreadCount(0);
  }, []);

  return {
    isConnected,
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead
  };
} 