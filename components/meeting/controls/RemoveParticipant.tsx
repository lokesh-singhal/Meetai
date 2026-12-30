'use client'
import { useMeetingRole } from "@/hooks/useMeetingRole";
import { canManageParticipant } from "@/lib/meeting/hierarchy";
import { Participant } from "livekit-client"
import { UserMinus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface props {
    meetingId: string,
    participant: Participant,
    requesterRole: "host" | "co-host" | "participant",
}
export const RemoveParticipant = ({ meetingId, participant, requesterRole }: props) => {
    const [removing, setRemoving] = useState<boolean>(false);
    const { role, isRoleLoaded } = useMeetingRole(participant);
    const canManage = canManageParticipant(requesterRole, role);
    const handleRemove = async (identity: string) => {
        try {
            setRemoving(true);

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
            setRemoving(false);
        }
    };

    return (
        <>
            {canManage && !participant.isLocal && (
                <button
                    disabled={removing || !isRoleLoaded}
                    onClick={() => handleRemove(participant.identity)}
                    title="Remove participant"
                    className="text-red-400 hover:text-red-500
                                                disabled:opacity-50"
                >
                    <UserMinus size={18} />
                </button>
            )}
        </>
    )
}