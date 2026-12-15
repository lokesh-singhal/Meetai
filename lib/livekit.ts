import { RoomServiceClient } from "livekit-server-sdk";

const livekitHost = process.env.LIVEKIT_URL!
    .replace(/^wss:/, "https:")
    .replace(/^ws:/, "http:");

export const roomService = new RoomServiceClient(
    livekitHost,
    process.env.LIVEKIT_API_KEY!,
    process.env.LIVEKIT_API_SECRET!,
)