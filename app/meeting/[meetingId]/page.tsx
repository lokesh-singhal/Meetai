import MeetingRoom from '@/components/meeting/MeetingRoom';
import React from 'react'

interface PageProps {
    params: Promise<{ meetingId: string }>;
}
const MeetingPage = async ({ params }: PageProps) => {
    const { meetingId } = await params;

    return <MeetingRoom meetingId={meetingId} />
}

export default MeetingPage;
