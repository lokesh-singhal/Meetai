"use client";

import { useParticipants, useLocalParticipant, } from "@livekit/components-react";
import { Video, VideoOff, X } from "lucide-react";
import { useMeetingRole } from "@/hooks/useMeetingRole";
import ParticipantRole from "./controls/ParticipantRole";
import { MuteParticipant } from "./controls/MuteParticipant";
import { RemoveParticipant } from "./controls/RemoveParticipant";
import { MuteAll } from "./controls/MuteAll";

interface Props {
    meetingId: string;
    onClose: () => void;
}

const ParticipantSidebar = ({
    meetingId,
    onClose,
}: Props) => {
    const participants = useParticipants();
    const { localParticipant } = useLocalParticipant();
    const { role, isHost, canManage } = useMeetingRole(localParticipant);

    return (
        <aside className="w-80 h-full bg-zinc-900 text-white
                      border-l border-zinc-800 flex flex-col">

            <div className="flex items-center justify-between
                      p-4 border-b border-zinc-800">
                <h2 className="font-semibold">
                    Participants ({participants.length})
                </h2>

                <button onClick={onClose}>
                    <X size={20} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {participants.map((participant) => {
                    const isLocal = participant.identity === localParticipant.identity;
                    return (
                        <div
                            key={participant.identity}
                            className="flex items-center gap-3 p-3
                         rounded-lg hover:bg-zinc-800"
                        >
                            <div className="w-10 h-10 rounded-full
                              bg-zinc-700 flex items-center
                              justify-center font-semibold">
                                {(participant.name || "P")[0].toUpperCase()}
                            </div>

                            <div className="flex-1 truncate">
                                <p className="text-sm font-medium truncate">
                                    {participant.name || participant.identity}
                                    {isLocal && " (You)"}
                                </p>
                            </div>

                            <MuteParticipant
                                meetingId={meetingId}
                                participant={participant}
                                requesterRole={role}
                            />
                            {canManage && (
                                <>
                                    <RemoveParticipant
                                        meetingId={meetingId}
                                        participant={participant}
                                        requesterRole={role}
                                    />
                                </>
                            )}

                            {participant.isCameraEnabled ? (
                                <Video size={16} />
                            ) : (
                                <VideoOff size={16} className="text-zinc-500" />
                            )}

                            {isHost && !isLocal && (
                                <ParticipantRole
                                    meetingId={meetingId}
                                    localParticipant={localParticipant}
                                    participant={participant}

                                />
                            )}
                        </div>
                    );
                })}
            </div>
            {canManage && (
                <div className="border-t border-zinc-800 p-4">
                    <MuteAll
                        meetingId={meetingId}
                        participants={participants}
                    />
                </div>
            )}
        </aside>
    );
}

export default ParticipantSidebar;