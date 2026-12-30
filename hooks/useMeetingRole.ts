import { useParticipantAttributes } from "@livekit/components-react"
import { Participant } from "livekit-client";

type MeetingRoles = "host" | "co-host" | "participant";

export const useMeetingRole = (participant: Participant) => {
    const { attributes } = useParticipantAttributes({ participant: participant });
    const rawRole = attributes?.role;

    const isRoleLoaded =
        rawRole === "host" ||
        rawRole === "co-host" ||
        rawRole === "participant";

    const role: MeetingRoles = isRoleLoaded
        ? rawRole
        : "participant";
    const isHost = role === "host";
    const isCoHost = role === "co-host";
    const isParticipant = role === "participant";


    const canManage = isHost || isCoHost;

    return {
        role,
        isHost,
        isCoHost,
        isParticipant,
        canManage,
        isRoleLoaded
    };
};