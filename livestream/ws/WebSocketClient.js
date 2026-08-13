class WebSocketClient {
    constructor(url, protocols = [], options = {}) {
        this.url = url;
        this.protocols = protocols;
        this.options = options;
        this.socket = null;
        this.pingTimeout = null;
        this.reconnectInterval = null;
        this.callbacks = {};
        this.binaryType = undefined;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.timeReconnectInterval = options.timeReconnectInterval || 5000;
        this.pingInterval = options.pingInterval || 5000;
        this.countPing = 0;
        this.pongIndex = 0
    }

    connect() {
        this.checkUseJWT();
        this.socket = new WebSocket(this.url, this.protocols);
        // this.socket.binaryType = this.binaryType;
        this.socket.onopen = this.onOpen.bind(this);
        this.socket.onmessage = this.onMessage.bind(this);
        this.socket.onerror = this.onError.bind(this);
        this.socket.onclose = this.onClose.bind(this);
    }
    checkUseJWT() {
        const params = new URL(window.location.href).searchParams;
        let jwt = params.has("jwt") ? params.get("jwt") : "";
        if (jwt.length > 0) {
            this.protocols = ['jwt', jwt];
        }
    }

    onOpen(event) {
        // console.log('WebSocketClient WebSocket connection opened');
        this.triggerCallback('open', event);
    }

    onMessage(event) {
        let data = JSON.parse(event.data);

        let cmd = data[0];
        if (cmd === 6) {//pong
            this.pongIndex = data[2];
        }
        else if (cmd === 1) {//login
            if (data === null || data === undefined || data.length <= 1) {
                this.triggerCallback('loginSuccess', false);
                return;
            }

            let logInCode = data[1];
            if (logInCode) {
                this.triggerCallback('loginSuccess', true);
                this.reconnectAttempts = 0;
                clearInterval(this.reconnectInterval);
                this.startPingInterval();
            }
            else
                this.triggerCallback('loginSuccess', false);
        }
        else {
            this.triggerCallback('message', data);
        }
    }

    onError(error) {
        console.error('WebSocketClient WebSocket error:', error);
        clearInterval(this.pingTimeout);
        this.reconnect();
        this.triggerCallback('error', error);
    }

    onClose(event) {
        // console.log('WebSocketClient WebSocket connection closed' + event);
        clearInterval(this.pingTimeout);
        this.reconnect();
        this.triggerCallback('close', event);
    }

    onPong() {

    }


    sendMessage(message) {
        if (this.socket.readyState === WebSocket.OPEN) {
            if (this.binaryType === 'arraybuffer') {
                const buffer = new ArrayBuffer(message.length * 2);
                const bufferView = new Uint16Array(buffer);
                for (let i = 0, strLen = message.length; i < strLen; i++) {
                    bufferView[i] = message.charCodeAt(i);
                }
                this.socket.send(buffer);
            } else {
                this.socket.send(message);
            }
        } else {
            console.error('WebSocket connection is not open' + this.socket.readyState);
        }
    }

    startPingInterval() {
        this.pingTimeout = setInterval(() => {
            if (this.socket.readyState === WebSocket.OPEN) {
                this.sendMessage(`["7", ${zoneName}, "1",${this.countPing}]`);
                this.countPing++;
            }
        }, this.pingInterval);
    }

    reconnect() {
        clearInterval(this.reconnectInterval);
        // console.log('WebSocketClient count: ' + this.reconnectAttempts);
        // console.log('WebSocketClient maxReconnect: ' + this.maxReconnectAttempts);
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectInterval = setInterval(() => {
                // console.log('WebSocketClient  to reconnect...');
                this.connect();
                this.reconnectAttempts++;
            }, this.timeReconnectInterval);
        } else {
            console.error('Maximum reconnect attempts reached');
            this.triggerCallback('maxReconnectAttempts');
        }
    }

    registerCallback(event, callback) {
        if (!this.callbacks[event]) {
            this.callbacks[event] = [];
        }
        this.callbacks[event].push(callback);
    }

    triggerCallback(event, ...args) {
        if (this.callbacks[event]) {
            this.callbacks[event].forEach(callback => callback(...args));
        }
    }

    close() {
        if (this.socket) {
            this.socket.close();
        }
    }
}