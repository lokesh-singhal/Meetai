
type MeetingRoles = "host" | "co-host" | "participant";

export const roleHierarchy: Record<MeetingRoles, number> = {
    "host": 3,
    "co-host": 2,
    "participant": 1
};

export const canManageParticipant = (requestRole: MeetingRoles,  targetRole: MeetingRoles) => {
    if (
        !requestRole ||
        !targetRole ||
        !Object.hasOwn(roleHierarchy, requestRole) ||
        !Object.hasOwn(roleHierarchy, targetRole)
    ) {
        return false;
    }
    return roleHierarchy[requestRole] > roleHierarchy[targetRole];
}