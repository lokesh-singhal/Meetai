import { auth } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { roomService } from "@/lib/livekit";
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

        if (meeting.hostId.toString() !== session.user.id) {
            return NextResponse.json({ message: "Only host can mute all the participant" }, { status: 400 });
        }

        const participants = await roomService.listParticipants(meeting.livekitRoomName);
        const hostIdentity = await ParticipantModel.findOne({
            userId: meeting.hostId,
            meetingId: meeting._id,
            role: "host",
        }).select("livekitIdentity")
            .lean();

        if(!hostIdentity){
            return NextResponse.json({ message: "Host cannot be found" }, { status: 400 });
        }
        const muteParticipants = participants
            .filter((participant) => participant.identity !== hostIdentity.livekitIdentity)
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