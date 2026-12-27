import { useMeetingRole } from "@/hooks/useMeetingRole";
import { useParticipantAttributes } from "@livekit/components-react";
import { Participant } from "livekit-client";
import { ShieldMinus, ShieldPlus } from "lucide-react";
import React from "react";

interface ParticipantRoleProps {
    participant: Participant,
    localParticipant: Participant,
    handleRoleChange: (identity: string, role: "participant" | "co-host") => Promise<void>,
    updatingRole: string | null,
    setUpdatingRole: React.Dispatch<React.SetStateAction<string | null>>,
}

const ParticipantRole = ({ participant, handleRoleChange, localParticipant, updatingRole, setUpdatingRole }: ParticipantRoleProps) => {
    const { isHost } = useMeetingRole(localParticipant);
    const { attributes } = useParticipantAttributes({ participant });
    const targetRole = attributes?.role;

    return (
        <>
            {isHost && targetRole === "participant" && (
                <button 
                    disabled= {updatingRole === participant.identity}
                    title="Assign Co-host"
                    className="hover:text-blue-400 disabled:opacity-50" 
                    onClick={() => handleRoleChange(participant.identity, "co-host")}>
                    <ShieldPlus size={18} />
                </button>
            )}
            {isHost && targetRole === "co-host" && (
                <button
                    disabled= {updatingRole === participant.identity}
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