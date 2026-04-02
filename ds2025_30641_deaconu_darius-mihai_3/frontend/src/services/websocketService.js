import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const SOCKET_URL = 'http://localhost/ws';

let client = null;

const connect = (userId, onMessageReceived, onNotificationReceived) => {
    console.log("Se initiaza conexiunea WebSocket...");

    client = new Client({
        webSocketFactory: () => new SockJS(SOCKET_URL),
        reconnectDelay: 5000,
        onConnect: () => {
            console.log("Conectat la WebSocket!");

            if (onMessageReceived) {
                client.subscribe(`/queue/messages/${userId}`, (message) => {
                    if (message.body) {
                        onMessageReceived(JSON.parse(message.body));
                    }
                });
            }

            if (onNotificationReceived) {
                client.subscribe(`/queue/notifications/${userId}`, (message) => {
                    if (message.body) {
                        onNotificationReceived(JSON.parse(message.body));
                    }
                });
            }

            client.subscribe(`/queue/typing/${userId}`, () => {
                console.log("Typing event...");
            });
        },
        onStompError: (frame) => {
            console.error('Broker error: ' + frame.headers['message']);
            console.error('Details: ' + frame.body);
        }
    });

    client.activate();
};

const sendMessage = (senderId, receiverId, content) => {
    if (client && client.connected) {
        const chatMessage = {
            senderId: senderId,
            receiverId: receiverId,
            content: content,
            read: false,
            typing: false
        };
        client.publish({
            destination: "/app/chat",
            body: JSON.stringify(chatMessage)
        });
    } else {
        console.error("WebSocket nu este conectat.");
    }
};

const sendTyping = (senderId, receiverId) => {
    if (client && client.connected) {
        const typingMsg = { senderId, receiverId, content: "", typing: true };
        client.publish({
            destination: "/app/typing",
            body: JSON.stringify(typingMsg)
        });
    }
}

const disconnect = () => {
    if (client) {
        client.deactivate();
        console.log("Deconectat de la WebSocket.");
    }
};

const websocketService = {
    connect,
    sendMessage,
    sendTyping,
    disconnect
};

export default websocketService;