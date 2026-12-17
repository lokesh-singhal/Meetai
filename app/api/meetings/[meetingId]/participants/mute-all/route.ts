import { auth } from "@/lib/auth";
import dbConnect from "@/lib/db";
import { roomService } from "@/lib/livekit";
import MeetingModel from "@/models/Meeting";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req:NextRequest, { params }:{ params: Promise<{ meetingId: string }> }) {
    try {
        const session = await auth.api.getSession({ headers: req.headers });
        if(!session){
            return NextResponse.json({ message: "Unauthorized Access" }, { status: 400 });
        }

        const { meetingId } = await params;
        
        if(!mongoose.isValidObjectId(meetingId)){
            return NextResponse.json({ message: "Invalid meeting Id" }, { status: 400 });
        }

        await dbConnect();

        const meeting = await MeetingModel.findById(meetingId);
        if(!meeting){
            return NextResponse.json({ message: "Meeting not found" }, { status: 400 });
        }

        if(meeting.status !== "live"){
            return NextResponse.json({ message: "Meeting is not live" }, { status: 400 });
        }

        if(meeting.hostId.toString() !== session.user.id){
            return NextResponse.json({ message: "Only host can mute all the participant" }, { status: 400 });
        }

        const participant = await roomService.listParticipants(meeting.livekitRoomName)
    } catch (error) {
        
    }
}