import { auth } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { roomService } from "@/lib/livekit";
import MeetingModel from "@/models/Meeting";
import ParticipantModel from "@/models/Participant";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ meetingId: string }> }) {
    try {
        const session = await auth.api.getSession({ headers: req.headers });
        if (!session) {
            return NextResponse.json({ message: "Unauthorized Access" }, { status: 400 });
        }

        const { meetingId } = await params;
        const { identity, role } = await req.json();

        if (!mongoose.isValidObjectId(meetingId) || 
            typeof identity !== "string" || !identity.trim() || 
            !["co-host", "participant"].includes(role)) {
            return NextResponse.json({ message: "Invalid requests" }, { status: 400 });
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
            return NextResponse.json({ message: "Only host can asign the co-host" }, { status: 400 });
        }

        const participant = await ParticipantModel.findOne({
            meetingId: meeting._id,
            livekitIdentity: identity
        });

        if(!participant){
            return NextResponse.json({ message: "Participant not found" }, { status: 400 });
        }

        if(participant.role === "host"){
            return NextResponse.json({ message: "Cannot change the host identity" }, { status: 400 });
        }

        participant.role = role;
        await participant.save();

        await roomService.updateParticipant(
            meeting.livekitRoomName,
            participant.livekitIdentity,
            {
                attributes: {
                    role: role,
                }
            }
        )

        return NextResponse.json({ message: role === "co-host"? "Participant promoted to co-host" : "Co-host permission revoked"},
            { status: 200 }
        );
    } catch (error) {
        console.log("Failed to assign role to participant", error);
        return NextResponse.json({ message: "Failed to update participant role"}, { status: 500 });
    }
}