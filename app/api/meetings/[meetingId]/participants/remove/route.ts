import { auth } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { roomService } from "@/lib/livekit";
import { canManageParticipant } from "@/lib/meeting/hierarchy";
import { getAuthorizedParticipant } from "@/lib/meeting/permissions";
import MeetingModel from "@/models/Meeting";
import ParticipantModel from "@/models/Participant";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";


export async function POST(req: NextRequest, { params }: { params: Promise<{ meetingId: string }> }) {
    try {
        const session = await auth.api.getSession({ headers: req.headers });
        if (!session) {
            return NextResponse.json({ message: "Unauthorized Access" }, { status: 400 });
        }

        const { meetingId } = await params;
        const { identity } = await req.json();
        if (!mongoose.isValidObjectId(meetingId)) {
            return NextResponse.json({ message: "Invalid meeting ID" });
        }

        if (typeof identity !== "string" || !identity.trim()) {
            return NextResponse.json(
                { message: "Invalid participant identity" },
                { status: 400 }
            );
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
        if(!requester){
            return NextResponse.json({ message: "Forbidden" }, { status: 400 });
        }

        const participant = await ParticipantModel.findOne({
            livekitIdentity: identity,
            meetingId: meeting._id,
        });

        if (!participant) {
            return NextResponse.json({ message: "No participant available" }, { status: 400 });
        }

        if(!canManageParticipant(requester.role, participant.role)){
            return NextResponse.json({ message: "Insufficient Permission" }, { status: 400 });
        }

        if (participant.role === "host") {
            return NextResponse.json({ message: "Host cannot be removed" }, { status: 400 });
        }

        await roomService.removeParticipant(
            meeting.livekitRoomName,
            participant.livekitIdentity
        )

        return NextResponse.json({ message: "Participant removed successfully" }, { status: 200 });
    } catch (error) {
        console.log(error);
        return NextResponse.json({ message: "Error while removing participant" }, { status: 500 });
    }
}