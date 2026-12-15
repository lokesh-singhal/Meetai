import { auth } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { roomService } from "@/lib/livekit";
import MeetingModel from "@/models/Meeting";
import ParticipantSession from "@/models/ParticipationSession";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { success } from "zod";


export async function POST(req: NextRequest, { params }: { params: Promise<{ meetingId: string }> }) {
    try {
        const session = await auth.api.getSession({ headers: req.headers });
        if (!session) {
            return NextResponse.json({
                message: "Unauthorized Access",
            }, { status: 400 });
        }

        const { meetingId } = await params;
        if (!mongoose.isValidObjectId(meetingId)) {
            return NextResponse.json({ message: "Invalid meeting id" }, { status: 400 });
        }

        await dbConnect();
        const meeting = await MeetingModel.findById(meetingId);

        if (!meeting) {
            return NextResponse.json({ message: "Invalid meeting" }, { status: 400 });
        }

        if (meeting.hostId.toString() !== session.session.userId) {
            return NextResponse.json({ message: "Only host can end the meeting" }, { status: 400 });
        }

        if (meeting.status !== "ended") {
            meeting.status = "ended",
                meeting.endedAt = new Date();

            await meeting.save();
        }

        const rooms = await roomService.listRooms([meeting.livekitRoomName]);
        if (rooms.length > 0) {
            await roomService.deleteRoom(meeting.livekitRoomName);
        }

        await ParticipantSession.updateMany({
            meetingId: meeting._id,
            status: "active"
        },
            {
                $set: {
                    status: "ended",
                    leftAt: new Date()
                }
            }
        );

        return NextResponse.json({ success: "true", message: "Meeting ended succesfully" }, { status: 200 });
    } catch (error) {
        console.log("Meeting ended error: ", error);
        return NextResponse.json({message: "Meeting ended failed"}, { status: 500 });
    }
}