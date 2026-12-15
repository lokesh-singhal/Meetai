'use client'
import { useRouter } from 'next/navigation';


const dashboard = () => {
  const router = useRouter();
  const createMeeting = async() => {
    console.log("first log working")
    try {
      console.log("second log working")
      const response = await fetch("/api/meetings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: "Instant Meeting",
          description: "First Meeting",
        })
      });

      const data = await response.json();
      if(!response.ok){
        throw new Error(data.message);
      }

      router.push(`/meeting/${data.meetingId}`)
    } catch (error) {
      console.log(error);
    }
  }
  return (
    <div>
      Welcome to dashboard
      <button className='pd-4 rounded-2xl cursor-pointer bg-blue-300 text-2xl' onClick={createMeeting}>
        New Meeting
      </button>
    </div>
  )
}

export default dashboard;
