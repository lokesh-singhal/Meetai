import dbConnect from "@/lib/db";
import MeetingModel from "@/models/Meeting";
import ParticipantModel from "@/models/Participant";
import ParticipantSession from "@/models/ParticipationSession";
import { WebhookReceiver } from "livekit-server-sdk";
import { NextRequest, NextResponse } from "next/server";

const receiver = new WebhookReceiver(
    process.env.LIVEKIT_API_KEY!,
    process.env.LIVEKIT_API_SECRET!,
);

export async function POST(req: NextRequest) {
    const body = await req.text();
    const authorization = req.headers.get("authorization");
    if (!authorization) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 400 })
    }

    let event;
    try {
        event = await receiver.receive(body, authorization);
    } catch (error) {
        return NextResponse.json({ message: "Invalid webhook signature" }, { status: 400 });
    }

    try {
        await dbConnect();

        if (!event.room) {
            return NextResponse.json({ success: true });
        }

        const meeting = await MeetingModel.findOne({
            livekitRoomName: event.room.name,
        });

        if (!meeting) {
            return NextResponse.json({ success: true });
        }

        const eventTime = new Date(
            Number(event.createdAt) * 1000
        );

        switch (event.event) {
            case "room_started": {
                await MeetingModel.updateOne(
                    {
                        _id: meeting._id,
                        status: "scheduled"
                    }, {
                    $set: {
                        status: "live",
                        startedAt: eventTime,
                    }
                }
                );

                break;
            }

            case "participant_joined": {
                if (!event.participant) break;

                const participant = await ParticipantModel.findOne({
                    meetingId: meeting._id,
                    livekitIdentity: event.participant.identity,
                });

                if (!participant) break;

                await ParticipantSession.findOneAndUpdate(
                    {
                        livekitParticipantSid: event.participant.sid,
                    },
                    {
                        $setOnInsert: {
                            meetingId: meeting._id,
                            participantId: participant._id,
                            livekitParticipantSid: event.participant.sid,
                            livekitRoomSid: event.room.sid,
                            joinedAt: eventTime,
                            leftAt: null,
                            status: "active",
                        }
                    }, {
                    upsert: true,
                    new: true,
                }
                );

                break;
            }

            case "participant_left": {
                if (!event.participant) break;

                await ParticipantSession.updateOne(
                    {
                        meetingId: meeting._id,
                        livekitParticipantSid: event.participant.sid,
                        status: "active",
                    },
                    {
                        $set: {
                            leftAt: eventTime,
                            status: "ended",
                        }
                    }
                );

                break;
            }

            case "room_finished": {
                await ParticipantSession.updateMany(
                    {
                        meetingId: meeting._id,
                        livekitRoomSid: event.room.sid,
                        status: "active",
                    },
                    {
                        $set: {
                            leftAt: eventTime,
                            status: "ended",
                        }
                    }
                );

                break;
            }

            default:
                break;
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.log("LiveKit webhook error: ", error);

        return NextResponse.json(
            { message: "Webhook processing failed" },
            { status: 500 }
        );
    }
}