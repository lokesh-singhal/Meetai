"use client";

import { useState } from "react";
import {
    LiveKitRoom,
    VideoConference,
    RoomAudioRenderer,
} from "@livekit/components-react";

import "@livekit/components-styles";
import { router } from "better-auth/api";
import { useRouter } from "next/navigation";

interface MeetingRoomProps {
    meetingId: string;
}

const MeetingRoom = ({ meetingId }: MeetingRoomProps) => {
    const [token, setToken] = useState<string | null>(null);
    const [serverUrl, setServerUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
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

    async function joinMeeting() {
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

            if (!response.ok) {
                throw new Error(data.error || "Unable to join meeting");
            }

            setToken(data.token);
            setServerUrl(data.serverUrl);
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

                    <VideoConference />
                    <RoomAudioRenderer />
                    <div className="absolute bg-red-400 p-5 top-4 right-4 z-50">
                        <button onClick={handleEndMeeting}>
                            End Meeting
                        </button>
                    </div>

                </div>
            </LiveKitRoom>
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