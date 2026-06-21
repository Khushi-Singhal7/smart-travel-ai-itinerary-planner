import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import Navbar2 from "../../components/Navbar2";

const API_BASE = "http://localhost:8080";

export default function PendingInvites() {
  const [invites, setInvites] = useState([]);

  const loggedInUser = JSON.parse(localStorage.getItem("user"));
  const userEmail = loggedInUser?.email;
  const tripId = localStorage.getItem("tripId");

  useEffect(() => {
    if (!userEmail || !tripId) {
      toast.error("Missing user or trip");
      return;
    }
    fetchInvites();
  }, []);

  const fetchInvites = async () => {
    try {
      const res = await axios.get(
        `${API_BASE}/trips/${tripId}/members/pending?userEmail=${userEmail}`
      );
      setInvites(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load pending invites");
    }
  };

  const handleAccept = async (memberId) => {
    try {
      await axios.post(
        `${API_BASE}/trips/${tripId}/members/${memberId}/accept?userEmail=${userEmail}`
      );
      toast.success("Invite accepted");
      fetchInvites();
    } catch {
      toast.error("Accept failed");
    }
  };

  const handleReject = async (memberId) => {
    try {
      await axios.delete(
        `${API_BASE}/trips/${tripId}/members/${memberId}/reject?userEmail=${userEmail}`
      );
      toast.info("Invite rejected");
      fetchInvites();
    } catch {
      toast.error("Reject failed");
    }
  };

  return (
    <div className="min-h-screen bg-blue-50">
      <Navbar2 />
      <ToastContainer />

      <div className="max-w-4xl mx-auto mt-32 p-6">
        <h2 className="text-3xl font-bold mb-6 text-center">
          Pending Trip Invites
        </h2>

        {invites.length === 0 ? (
          <p className="text-center">No pending invites 🎉</p>
        ) : (
          invites.map((invite) => (
            <div key={invite.memberId} className="bg-white p-5 rounded shadow mb-4">
              <h4 className="font-semibold">{invite.tripTitle}</h4>
              <p>Invited by: {invite.invitedBy}</p>
              <p>Role: {invite.role}</p>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => handleAccept(invite.memberId)}
                  className="bg-green-600 text-white px-4 py-2 rounded"
                >
                  Accept
                </button>
                <button
                  onClick={() => handleReject(invite.memberId)}
                  className="bg-red-500 text-white px-4 py-2 rounded"
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}