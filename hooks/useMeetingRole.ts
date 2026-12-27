import { useParticipantAttributes } from "@livekit/components-react"
import { Participant } from "livekit-client";

export const useMeetingRole = (participant: Participant) => {
    const { attributes } = useParticipantAttributes({participant: participant});
    const role = attributes?.role;
    const isHost = role === "host";
    const isCoHost = role === "co-host";
    const isParticipant = role === "participant";


    const canManageParticipant = isHost || isCoHost;

    return {
        role,
        isHost,
        isCoHost,
        isParticipant,
        canManageParticipant
    };
};