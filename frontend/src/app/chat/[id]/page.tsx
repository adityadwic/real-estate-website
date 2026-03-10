'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { io, Socket } from 'socket.io-client';
import { format } from 'date-fns';

interface Message {
    id: number;
    chatRoomId: number;
    senderId: number;
    messageText: string;
    createdAt: string;
    sender: {
        id: number;
        name: string;
        role: string;
    };
}

export default function ChatPage() {
    const params = useParams();
    const propertyId = params.id as string;
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    const [roomId, setRoomId] = useState<number | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [noInquiries, setNoInquiries] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const socketRef = useRef<Socket | null>(null);

    // Auto-scroll
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    useEffect(() => { scrollToBottom(); }, [messages]);

    // Auth Protection
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    // Initialize Room & Fetch Messages
    useEffect(() => {
        const controller = new AbortController();
        let isDisposed = false;
        let currentSocket: Socket | null = null;

        const initChat = async () => {
            if (!user) return;
            try {
                setLoading(true);
                setNoInquiries(false);
                // Create or get room
                const roomRes = await api.post('/chat/rooms', { propertyId }, { signal: controller.signal });
                if (isDisposed) return;
                const currentRoomId = roomRes.data.id;
                setRoomId(currentRoomId);

                // Fetch history
                const messagesRes = await api.get(`/chat/rooms/${currentRoomId}/messages`, { signal: controller.signal });
                if (isDisposed) return;
                setMessages(messagesRes.data);

                // Setup Socket
                socketRef.current?.disconnect();
                const newSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5001');
                socketRef.current = newSocket;
                currentSocket = newSocket;

                newSocket.emit('chat:joinRoom', currentRoomId);

                newSocket.on('chat:newMessage', (msg: Message) => {
                    setMessages(prev => [...prev, msg]);
                });

                setLoading(false);
            } catch (error: unknown) {
                if (controller.signal.aborted || isDisposed) {
                    return;
                }
                console.error('Error initializing chat:', error);
                const errRoute = error as { response?: { status?: number } };
                if (errRoute.response?.status === 404 && user.role === 'agent') {
                    setNoInquiries(true);
                }
                setLoading(false);
            }
        };

        if (user && propertyId) {
            initChat();
        }

        return () => {
            isDisposed = true;
            controller.abort();
            currentSocket?.disconnect();
            if (socketRef.current === currentSocket) {
                socketRef.current = null;
            }
        };
    }, [user, propertyId]);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !socketRef.current || !user || !roomId) return;

        socketRef.current.emit('chat:sendMessage', {
            roomId,
            senderId: user.id,
            messageText: newMessage.trim(),
        });

        setNewMessage('');
    };

    if (authLoading || loading) {
        return (
            <div className="flex-1 flex justify-center items-center h-full">
                <div className="animate-pulse text-blue-500 font-bold text-xl">Connecting to chat...</div>
            </div>
        );
    }

    if (noInquiries) {
        return (
            <div className="flex-1 flex justify-center items-center h-full flex-col">
                <div className="text-6xl mb-4">📭</div>
                <h3 className="text-2xl font-bold text-gray-800">No Inquiries Yet</h3>
                <p className="text-gray-500 mb-6 mt-2">There are no messages from visitors for this property.</p>
                <button
                    onClick={() => router.back()}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl transition-colors font-bold"
                >
                    Go Back
                </button>
            </div>
        );
    }

    return (
        <div className="flex-1 bg-gray-50 p-4 sm:p-6 lg:p-8 flex justify-center max-h-[calc(100vh-64px)] overflow-hidden">
            <div className="w-full max-w-3xl bg-white rounded-2xl shadow-lg border flex flex-col h-full overflow-hidden">

                {/* Chat Header */}
                <div className="p-4 bg-blue-600 text-white flex justify-between items-center shadow-md z-10">
                    <div>
                        <h2 className="text-xl font-bold">Property Inquiry</h2>
                        <p className="text-sm text-blue-100">Agent will reply as soon as possible</p>
                    </div>
                    <button
                        onClick={() => router.back()}
                        className="text-sm bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-lg transition-colors"
                    >
                        Back to Property
                    </button>
                </div>

                {/* Messages Area */}
                <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col gap-4">
                    {messages.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center text-gray-500">
                            <p>No messages yet. Say hello!</p>
                        </div>
                    ) : (
                        messages.map((msg) => {
                            const isMine = msg.senderId === user?.id;
                            return (
                                <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                                    <div className={`max-w-[75%] px-4 py-2 rounded-2xl ${isMine ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white border rounded-tl-none text-gray-800'
                                        } shadow-sm`}>
                                        {!isMine && (
                                            <p className="text-xs font-bold text-blue-600 mb-1">{msg.sender.name}</p>
                                        )}
                                        <p className="whitespace-pre-wrap word-break-words break-words">{msg.messageText}</p>
                                    </div>
                                    <span className="text-xs text-gray-400 mt-1 mx-1">
                                        {format(new Date(msg.createdAt), 'HH:mm')}
                                    </span>
                                </div>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white border-t">
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                        <input
                            type="text"
                            className="flex-1 bg-gray-100 border-transparent focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500 rounded-xl px-4 py-3 outline-none transition-all"
                            placeholder="Type your message..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                        />
                        <button
                            type="submit"
                            disabled={!newMessage.trim()}
                            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 rounded-xl font-bold transition-colors"
                        >
                            Send
                        </button>
                    </form>
                </div>

            </div>
        </div>
    );
}
