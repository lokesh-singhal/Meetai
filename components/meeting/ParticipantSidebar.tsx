"use client";

import { useParticipants, useLocalParticipant, } from "@livekit/components-react";
import { Mic, MicOff, Video, VideoOff, X, UserMinus, } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { useMeetingRole } from "@/hooks/useMeetingRole";
import ParticipantRole from "./ParticipantRole";

interface Props {
    meetingId: string;
    role: string;
    onClose: () => void;
}

const ParticipantSidebar = ({
    meetingId,
    role,
    onClose,
}: Props) => {
    const participants = useParticipants();
    const { localParticipant } = useLocalParticipant();
    const [muting, setMuting] = useState<string | null>(null);
    const [removing, setRemoving] = useState<string | null>(null);
    const [mutingAll, setMutingAll] = useState(false);
    const [updatingRole, setUpdatingRole] = useState<string | null>(null)
    const { isHost, canManageParticipant } = useMeetingRole(localParticipant);
    const handleRemove = async (identity: string) => {
        try {
            setRemoving(identity);

            const res = await fetch(
                `/api/meetings/${meetingId}/participants/remove`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ identity }),
                }
            );

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error);
            }

            toast.success("Participant removed");
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to remove participant"
            );
        } finally {
            setRemoving(null);
        }
    };

    const handleMute = async (identity: string) => {
        try {
            setMuting(identity);

            const res = await fetch(
                `/api/meetings/${meetingId}/participants/mute`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ identity }),
                }
            );

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error);
            }

            toast.success(data.message);

        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to mute participant"
            );
        } finally {
            setMuting(null);
        }
    };

    const handleMuteAll = async () => {
        try {
            setMutingAll(true);

            const res = await fetch(
                `/api/meetings/${meetingId}/participants/mute-all`,
                {
                    method: "POST",
                }
            );

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error);
            }

            if (data.success) {
                toast.success(data.message);
            } else {
                toast.warning(data.message);
            }

        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to mute participants"
            );
        } finally {
            setMutingAll(false);
        }
    };

    const handleRoleChange = async (identity: string, role: "participant" | "co-host") => {
        try {
            setUpdatingRole(identity)
            const res = await fetch(`/api/meetings/${meetingId}/participants/role`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    identity,
                    role
                })
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message)
            }

            toast.success(data.message);
        } catch (error) {
            console.log(error);
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to update role"
            );
        } finally {
            setUpdatingRole(null);
        }
    }

    return (
        <aside className="w-80 h-full bg-zinc-900 text-white
                      border-l border-zinc-800 flex flex-col">

            <div className="flex items-center justify-between
                      p-4 border-b border-zinc-800">
                <h2 className="font-semibold">
                    Participants ({participants.length})
                </h2>

                <button onClick={onClose}>
                    <X size={20} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {participants.map((participant) => {
                    const isLocal =
                        participant.identity === localParticipant.identity;

                    return (
                        <div
                            key={participant.identity}
                            className="flex items-center gap-3 p-3
                         rounded-lg hover:bg-zinc-800"
                        >
                            <div className="w-10 h-10 rounded-full
                              bg-zinc-700 flex items-center
                              justify-center font-semibold">
                                {(participant.name || "P")[0].toUpperCase()}
                            </div>

                            <div className="flex-1 truncate">
                                <p className="text-sm font-medium truncate">
                                    {participant.name || participant.identity}
                                    {isLocal && " (You)"}
                                </p>
                            </div>

                            <button
                                disabled={
                                    role !== "host" ||
                                    isLocal ||
                                    !participant.isMicrophoneEnabled ||
                                    muting === participant.identity
                                }
                                onClick={() => handleMute(participant.identity)}
                                title={
                                    role === "host" && !isLocal
                                        ? participant.isMicrophoneEnabled
                                            ? "Mute participant"
                                            : "Microphone is off"
                                        : participant.isMicrophoneEnabled
                                            ? "Microphone is on"
                                            : "Microphone is off"
                                }
                                className="hover:text-red-400 disabled:cursor-default"
                            >
                                {participant.isMicrophoneEnabled ? (
                                    <Mic size={16} />
                                ) : (
                                    <MicOff size={16} className="text-zinc-500" />
                                )}
                            </button>

                            {participant.isCameraEnabled ? (
                                <Video size={16} />
                            ) : (
                                <VideoOff size={16} className="text-zinc-500" />
                            )}

                            {role === "host" && !isLocal && (
                                <button
                                    disabled={removing === participant.identity}
                                    onClick={() => handleRemove(participant.identity)}
                                    title="Remove participant"
                                    className="text-red-400 hover:text-red-500
                                                disabled:opacity-50"
                                >
                                    <UserMinus size={18} />
                                </button>
                            )}
                            {role === "host" && (
                                <ParticipantRole
                                    localParticipant={localParticipant} 
                                    participant={participant} 
                                    handleRoleChange={handleRoleChange}
                                    updatingRole={updatingRole}
                                    setUpdatingRole={setUpdatingRole}
                                />
                            )}
                        </div>
                    );
                })}
            </div>
            {role === "host" && (
                <div className="border-t border-zinc-800 p-4">
                    <button
                        onClick={handleMuteAll}
                        disabled={mutingAll || participants.length <= 1}
                        className="flex w-full items-center justify-center
                                    gap-2 rounded-lg bg-zinc-800 px-4 py-2
                                  hover:bg-zinc-700 disabled:opacity-50"
                    >
                        <MicOff size={16} />

                        {mutingAll ? "Muting..." : "Mute all"}
                    </button>
                </div>
            )}
        </aside>
    );
}

export default ParticipantSidebar;