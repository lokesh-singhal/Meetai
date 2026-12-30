'use client'
import { useMeetingRole } from "@/hooks/useMeetingRole";
import { canManageParticipant } from "@/lib/meeting/hierarchy";
import { Participant } from "livekit-client";
import { Mic, MicOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface Props {
    meetingId: string,
    participant: Participant,
    requesterRole: "host"| "co-host"| "participant",
}
export const MuteParticipant = ({ meetingId, participant, requesterRole }: Props) => {
    const [muting, setMuting] = useState<boolean>(false);
    const { role, isRoleLoaded } = useMeetingRole(participant);
    const canManage = canManageParticipant(requesterRole, role);

    const handleMute = async (identity: string) => {
        try {
            setMuting(true);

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
            setMuting(false);
        }
    };

    return (
        <>
            <button
                disabled={
                    !canManage ||
                    !participant.isMicrophoneEnabled ||
                    muting ||
                    !isRoleLoaded ||
                    participant.isLocal
                }
                onClick={() => handleMute(participant.identity)}
                title={
                    canManage && !participant.isLocal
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
        </>
    )
}