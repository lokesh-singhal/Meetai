'use client'
import { useMeetingRole } from "@/hooks/useMeetingRole";
import { useParticipantAttributes } from "@livekit/components-react";
import { Participant } from "livekit-client";
import { ShieldMinus, ShieldPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ParticipantRoleProps {
    meetingId: string,
    participant: Participant,
    localParticipant: Participant,
}

const ParticipantRole = ({ meetingId, participant, localParticipant }: ParticipantRoleProps) => {
    const [updatingRole, setUpdatingRole] = useState<boolean>(false);
    const { isHost } = useMeetingRole(localParticipant);
    const { attributes } = useParticipantAttributes({ participant });
    const { role, isCoHost, isRoleLoaded } = useMeetingRole(participant);

    const handleRoleChange = async (identity: string, role: "participant" | "co-host") => {
        try {
            setUpdatingRole(true);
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
            setUpdatingRole(false);
        }
    }

    return (
        <>
            {isHost && role === "participant" && (
                <button
                    disabled={updatingRole || !isHost || !isRoleLoaded }
                    title="Assign Co-host"
                    className="hover:text-blue-400 disabled:opacity-50"
                    onClick={() => handleRoleChange(participant.identity, "co-host")}>
                    <ShieldPlus size={18} />
                </button>
            )}
            {isHost && role === "co-host" && (
                <button
                    disabled={updatingRole}
                    title="Revoke Co-host"
                    className="hover:text-blue-500 disabled:opacity-50"
                    onClick={() => handleRoleChange(participant.identity, "participant")}>
                    <ShieldMinus size={18} />
                </button>
            )}
        </>
    )
}

export default ParticipantRole;