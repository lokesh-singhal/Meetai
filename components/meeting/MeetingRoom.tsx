"use client";

import { useState } from "react";
import {
    LiveKitRoom,
    VideoConference,
    RoomAudioRenderer,
} from "@livekit/components-react";

import "@livekit/components-styles";
import { useRouter } from "next/navigation";
import { Users } from "lucide-react";
import ParticipantSidebar from "./ParticipantSidebar";

interface MeetingRoomProps {
    meetingId: string;
}

const MeetingRoom = ({ meetingId }: MeetingRoomProps) => {
    const [token, setToken] = useState<string | null>(null);
    const [serverUrl, setServerUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [role, setRole] = useState<"host"| "co-host"| "participant">("participant");
    const [showParticipants, setShowParticipants] = useState(false);
    const router = useRouter();

    const handleEndMeeting = async () => {
        try {
            const res = await fetch(`/api/meetings/${meetingId}/end`, {
                method: "POST"
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message);
            }

            router.push("/dashboard");
        } catch (error) {
            console.log(error);
        }
    }

    const joinMeeting = async() => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch("/api/livekit/token", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ meetingId }),
            });

            const data = await response.json();
            console.log("Data:", data);
            if (!response.ok) {
                throw new Error(data.error || "Unable to join meeting");
            }

            setToken(data.token);
            setServerUrl(data.serverUrl);
            setRole(data.participant.role);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    }

    if (token && serverUrl) {
        return (
            <LiveKitRoom
                token={token}
                serverUrl={serverUrl}
                connect={true}
                video={true}
                audio={true}
                onDisconnected={() => {
                    setToken(null);
                    setServerUrl(null);
                }}
                data-lk-theme="default"
                style={{ height: "100dvh" }}
            >
                {/* <VideoConference /> */}
                {/* <RoomAudioRenderer /> */}
                <div className="relative h-full w-full">

                    <div className="relative flex-1 min-w-0">
                        <VideoConference />
                        <RoomAudioRenderer />
                        <div className="absolute top-4 right-4 z-50 flex gap-2">

                            <button
                                onClick={() => setShowParticipants(prev => !prev)}
                                className="bg-zinc-800 text-white p-3 rounded-lg"
                            >
                                <Users size={20} />
                            </button>
                            {role === "host" &&
                                <div className="absolute bg-red-400 p-5 top-10 right-10 z-50">
                                    <button onClick={handleEndMeeting}>
                                        End Meeting
                                    </button>
                                </div>
                            }
                        </div>
                    </div>

                    {showParticipants && (
                        <ParticipantSidebar
                            meetingId={meetingId}
                            onClose={() => setShowParticipants(false)}
                        />
                    )}
                </div>
            </LiveKitRoom >
        );
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4">
            <h1 className="text-2xl font-semibold">Ready to join?</h1>

            {error && <p className="text-red-500">{error}</p>}

            <button
                onClick={joinMeeting}
                disabled={loading}
                className="rounded-lg bg-blue-600 px-6 py-3 text-white disabled:opacity-50"
            >
                {loading ? "Joining..." : "Join meeting"}
            </button>
        </div>
    );
}

export default MeetingRoom;