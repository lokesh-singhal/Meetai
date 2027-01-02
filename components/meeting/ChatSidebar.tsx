"use client";

import { useState, useEffect, useRef } from "react";
import { useChat, useParticipants } from "@livekit/components-react";
import { X, Send, MessageSquare } from "lucide-react";
import { ChatMessage } from "@/types/chat";

interface ChatSidebarProps {
    onClose: () => void;
}

export default function ChatSidebar({ onClose }: ChatSidebarProps) {
    const { chatMessages, send, isSending } = useChat();
    const participants = useParticipants();

    const [message, setMessage] = useState("");
    const [receiver, setReceiver] = useState("everyone");

    const bottomRef = useRef<HTMLDivElement>(null);

    const remoteParticipants = participants.filter(
        (participant) => !participant.isLocal
    );

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [chatMessages]);

    const handleSendMessage = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        const content = message.trim();

        if (!content || isSending) return;
        const isPrivate = receiver !== "everyone";
        const recipient = remoteParticipants.find((p) => p.identity === receiver);
        if (isPrivate && !recipient) return;
        const payload: ChatMessage = {
            content,
            receiverIdentity: isPrivate ? receiver : null,
            receiverName: isPrivate
                ? recipient?.name || receiver
                : null
        };

        try {
            if (receiver === "everyone") {
                await send(JSON.stringify(payload));
            } else {
                await send(JSON.stringify(payload), {
                    destinationIdentities: [receiver],
                });
            }
            console.log(chatMessages);
            setMessage("");
        } catch (error) {
            console.error("Failed to send message:", error);
        }
    };

    return (
        <aside className="flex h-full w-full flex-col
            bg-zinc-900 text-white">

            <div className="flex items-center justify-between
                border-b border-zinc-800 p-4">

                <h2 className="font-semibold">
                    Meeting Chat
                </h2>

                <button
                    onClick={onClose}
                    aria-label="Close chat"
                    className="rounded-md p-2
                        hover:bg-zinc-800"
                >
                    <X size={20} />
                </button>
            </div>

            <div className="flex-1 space-y-4
                overflow-y-auto p-4">

                {chatMessages.length === 0 && (
                    <div className="flex h-full flex-col
                        items-center justify-center
                        gap-3 text-zinc-500">

                        <MessageSquare size={36} />

                        <p className="text-sm">
                            No messages yet
                        </p>

                        <p className="text-xs">
                            Start a conversation
                        </p>
                    </div>
                )}

                {chatMessages.map((chat, index) => {
                    const isLocal = chat.from?.isLocal;
                    let payload: ChatMessage;
                    try {
                        payload = JSON.parse(chat.message);
                        if (!payload || typeof payload.content !== "string" ||
                            (
                                payload.receiverIdentity !== null &&
                                typeof payload.receiverIdentity !== "string"
                            )
                        ) {
                            return null;
                        }
                    } catch (error) {
                        return null;
                    }

                    const isPrivate = payload.receiverIdentity !== null;
                    return (
                        <div
                            key={index}
                            className={`flex flex-col gap-1 ${isLocal
                                ? "items-end"
                                : "items-start"
                                }`}
                        >
                            <div className="flex items-center
                                gap-2 text-xs text-zinc-400">

                                <span>
                                    {isLocal
                                        ? "You"
                                        : chat.from?.name ||
                                        "Participant"}
                                </span>
                                {isPrivate && (
                                    <p className="text-xs text-amber-400">
                                        {isLocal
                                            ? `Private to ${payload.receiverName}`
                                            : "Private to you"}
                                    </p>
                                )}
                                <span>
                                    {new Date(
                                        chat.timestamp
                                    ).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </span>
                            </div>

                            <div
                                className={`max-w-[85%]
                                    whitespace-pre-wrap
                                    wrap-break-word rounded-xl
                                    px-3 py-2 text-sm ${isLocal
                                        ? "bg-blue-600"
                                        : "bg-zinc-800"
                                    }`}
                            >
                                {payload.content}
                            </div>
                        </div>
                    );
                })}

                <div ref={bottomRef} />
            </div>

            <form
                onSubmit={handleSendMessage}
                className="space-y-3 border-t
                    border-zinc-800 p-4"
            >
                <div className="flex items-center gap-3">
                    <span className="text-sm text-zinc-400">
                        To:
                    </span>

                    <select
                        value={receiver}
                        onChange={(e) =>
                            setReceiver(e.target.value)
                        }
                        className="min-w-0 flex-1 rounded-lg
                            border border-zinc-700
                            bg-zinc-800 p-2 text-sm
                            outline-none"
                    >
                        <option value="everyone">
                            Everyone
                        </option>

                        {remoteParticipants.map((participant) => (
                            <option
                                key={participant.identity}
                                value={participant.identity}
                            >
                                {participant.name ||
                                    participant.identity}
                            </option>
                        ))}
                    </select>
                </div>

                {receiver !== "everyone" && (
                    <p className="text-xs text-amber-400">
                        Only the selected participant
                        will receive your message.
                    </p>
                )}

                <div className="flex items-center gap-2
                    rounded-xl border border-zinc-700
                    bg-zinc-800 p-2">

                    <input
                        value={message}
                        onChange={(e) =>
                            setMessage(e.target.value)
                        }
                        placeholder="Type a message..."
                        maxLength={2000}
                        className="min-w-0 flex-1
                            bg-transparent px-2 text-sm
                            outline-none"
                    />

                    <button
                        type="submit"
                        aria-label="Send message"
                        disabled={!message.trim() || isSending}
                        className="rounded-lg bg-blue-600
                            p-2 hover:bg-blue-700
                            disabled:opacity-40"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </form>
        </aside>
    );
}