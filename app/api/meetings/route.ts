import { auth } from "@/lib/auth";
import dbConnect from "@/lib/db";
import MeetingModel from "@/models/Meeting";
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";

export async function POST(req: NextResponse) {
    try {
        const session = await auth.api.getSession({ headers: req.headers });
        if (!session) {
            return NextResponse.json({ message: "Unauthorized Access" }, { status: 400 });
        }

        const { title, description } = await req.json();

        await dbConnect();

        const Meeting = await MeetingModel.create({
            hostId: session.session.userId,
            meetingCode: randomUUID(),
            title: title?.trim() || "Instant Meeting",
            description: description || "No description",
            livekitRoomName: `meetAi-${randomUUID()}`,
            status: "scheduled",
            scheduledAt: Date.now(),
            startedAt: Date.now(),
        });

        return NextResponse.json({
            message: "Meeting created successfully",
            meetingId: Meeting._id.toString(),
            meetingCode: Meeting.meetingCode
        },
            {
                status: 200
            }
        )
    } catch (error) {
        console.log(error);
        return NextResponse.json({
            message: "Failed to create a meeting"
        },
            {
                status: 500,
            }
        )
    }
}