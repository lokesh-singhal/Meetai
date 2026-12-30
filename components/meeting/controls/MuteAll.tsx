'use client'
import { Participant } from "livekit-client"
import { MicOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface props {
    meetingId: string,
    participants: Participant[],
}
export const MuteAll = ({ meetingId, participants }: props) => {
    const [mutingAll, setMutingAll] = useState(false);

    const handleMuteAll = async () => {
        try {
            setMutingAll(true);

            const res = await fetch(
                `/api/meetings/${meetingId}/participants/mute-all`,
                {
                    method: "POST",
                }
            );

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error);
            }

            if (data.success) {
                toast.success(data.message);
            } else {
                toast.warning(data.message);
            }

        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to mute participants"
            );
        } finally {
            setMutingAll(false);
        }
    };

    return (
        <>
            <button
                onClick={handleMuteAll}
                disabled={mutingAll || participants.length <= 1}
                className="flex w-full items-center justify-center
                                    gap-2 rounded-lg bg-zinc-800 px-4 py-2
                                  hover:bg-zinc-700 disabled:opacity-50"
            >
                <MicOff size={16} />

                {mutingAll ? "Muting..." : "Mute all"}
            </button>
        </>
    )
}