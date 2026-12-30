import { auth } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { roomService } from "@/lib/livekit";
import { canManageParticipant } from "@/lib/meeting/hierarchy";
import { getAuthorizedParticipant } from "@/lib/meeting/permissions";
import MeetingModel from "@/models/Meeting";
import ParticipantModel from "@/models/Participant";
import { TrackSource } from "livekit-server-sdk";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest, { params }: { params: Promise<{ meetingId: string }> }) {
    try {
        const session = await auth.api.getSession({ headers: req.headers });
        if (!session) {
            return NextResponse.json({ message: "Unauthorized Access" }, { status: 400 });
        }

        const { meetingId } = await params;

        if (!mongoose.isValidObjectId(meetingId)) {
            return NextResponse.json({ message: "Invalid meeting Id" }, { status: 400 });
        }

        await dbConnect();

        const meeting = await MeetingModel.findById(meetingId);
        if (!meeting) {
            return NextResponse.json({ message: "Meeting not found" }, { status: 400 });
        }

        if (meeting.status !== "live") {
            return NextResponse.json({ message: "Meeting is not live" }, { status: 400 });
        }

        const requester = await getAuthorizedParticipant(meetingId, session.user.id, ["host", "co-host"]);
        if (!requester) {
            return NextResponse.json({ message: "Forbidden" }, { status: 400 });
        }

        const participants = await roomService.listParticipants(meeting.livekitRoomName);
        const dbParticipant = await ParticipantModel.find({
            meetingId: meeting._id,
            livekitIdentity: {
                $in: participants.map(p => p.identity)
            }
        }).select("livekitIdentity role")
            .lean();

        const allowedIdentity = new Set(
            dbParticipant
                .filter((participant) => canManageParticipant(requester.role, participant.role))
                .map((participant) => participant.livekitIdentity)
        )
        const muteParticipants = participants
            .filter((participant) => allowedIdentity.has(participant.identity))
            .flatMap((participant) =>
                participant.tracks
                    .filter((track) =>
                        track.source === TrackSource.MICROPHONE && !track.muted)
                    .map((track) =>
                        roomService.mutePublishedTrack(
                            meeting.livekitRoomName,
                            participant.identity,
                            track.sid,
                            true
                        )
                    )
            );

        const results = await Promise.allSettled(muteParticipants);
        const mutedCount = results.filter((result) => result.status === "fulfilled").length;
        const failedMutedCount = results.filter((result) => result.status === "rejected").length;
        return NextResponse.json({
            success: failedMutedCount === 0,
            mutedCount,
            failedMutedCount,
            message: failedMutedCount
                ? `${mutedCount} microphones muted, ${failedMutedCount} failed`
                : `${mutedCount} microphones muted successfully`,
        });
    } catch (error) {
        console.log(error);
        return NextResponse.json({ messaage: "Failed to mute all the participant" }, { status: 500 });
    }
}