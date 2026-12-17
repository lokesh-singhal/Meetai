import MeetingRoom from '@/components/meeting/MeetingRoom';
import React, { Suspense } from 'react'

interface PageProps {
    params: Promise<{ meetingId: string }>;
}
const MeetingContent = async ({ params }: PageProps) => {
    const { meetingId } = await params;

    return <MeetingRoom meetingId={meetingId} />
}

const MeetingPage = async ({ params }: PageProps) => {
    return (
        <Suspense fallback={<div>Loading meeting...</div>}>
            <MeetingContent params={params} />
        </Suspense>
    )
}

export default MeetingPage;
