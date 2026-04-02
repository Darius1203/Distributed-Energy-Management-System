import React, { useState, useEffect, useRef } from 'react';
import websocketService from '../services/websocketService';

const ChatComponent = ({ currentUserRole, currentUserId }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [receiverId, setReceiverId] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [hasUnread, setHasUnread] = useState(false);

    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    useEffect(() => {
        if (!currentUserId) return;

        const onMessage = (msg) => {
            setMessages((prev) => [...prev, msg]);
            if (!isOpen) {
                setHasUnread(true);
            }
        };

        const onNotification = (notif) => {
            alert(`ALERTA SUPRACONSUM: ${notif.message}`);
        };

        websocketService.connect(currentUserId, onMessage, onNotification);

        return () => {
            websocketService.disconnect();
        }
    }, [currentUserId, isOpen]);

    const handleSend = () => {
        if (!input.trim()) return;
        if (!receiverId) {
            alert("Introdu UUID-ul destinatarului (Admin sau Client)!");
            return;
        }

        websocketService.sendMessage(currentUserId, receiverId, input);
        setInput('');
    };

    const toggleChat = () => {
        setIsOpen(!isOpen);
        if (!isOpen) setHasUnread(false);
    };

    const styles = {
        container: { position: 'fixed', bottom: '20px', right: '20px', zIndex: 9999 },
        button: {
            backgroundColor: '#007bff', color: 'white', borderRadius: '50%',
            width: '60px', height: '60px', border: 'none', cursor: 'pointer',
            fontSize: '24px', boxShadow: '0 4px 8px rgba(0,0,0,0.2)', position: 'relative'
        },
        badge: {
            position: 'absolute', top: 0, right: 0, width: '15px', height: '15px',
            backgroundColor: 'red', borderRadius: '50%'
        },
        window: {
            width: '320px', height: '450px', backgroundColor: 'white',
            border: '1px solid #ccc', borderRadius: '10px', display: 'flex',
            flexDirection: 'column', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', overflow: 'hidden'
        },
        header: {
            padding: '10px', backgroundColor: '#007bff', color: 'white',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold'
        },
        body: {
            flex: 1, padding: '10px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', backgroundColor: '#f9f9f9'
        },
        msgRow: { display: 'flex', width: '100%' },
        bubble: {
            padding: '8px 12px', borderRadius: '15px', maxWidth: '75%', wordWrap: 'break-word', fontSize: '14px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
        },
        inputArea: {
            display: 'flex', padding: '10px', borderTop: '1px solid #eee', backgroundColor: 'white'
        }
    };

    return (
        <div style={styles.container}>
            {!isOpen && (
                <button onClick={toggleChat} style={styles.button}>
                    💬 {hasUnread && <div style={styles.badge}></div>}
                </button>
            )}

            {isOpen && (
                <div style={styles.window}>
                    <div style={styles.header}>
                        <span>Chat ({currentUserRole})</span>
                        <button onClick={toggleChat} style={{background:'transparent', border:'none', color:'white', cursor:'pointer'}}>✖</button>
                    </div>

                    <div style={{padding: '8px', background: '#eee', borderBottom: '1px solid #ddd'}}>
                        <input
                            placeholder="Introdu UUID Destinatar..."
                            value={receiverId}
                            onChange={e => setReceiverId(e.target.value)}
                            style={{width: '95%', padding: '5px', fontSize: '12px'}}
                        />
                    </div>

                    <div style={styles.body}>
                        {messages.map((m, idx) => {
                            const isMe = m.senderId === currentUserId;
                            return (
                                <div key={idx} style={{...styles.msgRow, justifyContent: isMe ? 'flex-end' : 'flex-start'}}>
                                    <div style={{
                                        ...styles.bubble,
                                        backgroundColor: isMe ? '#dcf8c6' : '#fff',
                                        borderBottomRightRadius: isMe ? '0' : '15px',
                                        borderBottomLeftRadius: isMe ? '15px' : '0'
                                    }}>
                                        <div style={{fontSize: '10px', color: '#666', marginBottom: '2px'}}>
                                            {isMe ? 'Eu' : 'Partener'}
                                        </div>
                                        {m.content}
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>

                    <div style={styles.inputArea}>
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyPress={e => e.key === 'Enter' && handleSend()}
                            placeholder="Scrie un mesaj..."
                            style={{flex: 1, padding: '8px', borderRadius: '20px', border: '1px solid #ccc', outline: 'none'}}
                        />
                        <button onClick={handleSend} style={{marginLeft: '8px', padding: '8px 12px', background: '#007bff', color: 'white', border: 'none', borderRadius: '20px', cursor:'pointer'}}>
                            ➤
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatComponent;