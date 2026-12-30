import ParticipantModel from "@/models/Participant";

type MeetingRoles = "host" | "co-host" | "participant";

export const getAuthorizedParticipant = async(
    meetingId: string,
    userId: string,
    allowedRoles: MeetingRoles[]
) => {
    const participant = await ParticipantModel.findOne({
        meetingId,
        userId,
        leftAt: null
    }).select("role");

    if(!participant || !allowedRoles.includes(participant.role)) return null;

    return participant;
}
