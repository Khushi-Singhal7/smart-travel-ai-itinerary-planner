import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Navbar2 from "../../components/Navbar2";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:8080";

export default function TripMembers() {
  const navigate = useNavigate();

  const [members, setMembers] = useState([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [role, setRole] = useState("EDITOR");
  const [search, setSearch] = useState("");

  const tripId = localStorage.getItem("tripId");
  const loggedInUser = JSON.parse(localStorage.getItem("user"));
  const ownerEmail = loggedInUser?.email;

  useEffect(() => {
    if (!tripId || !ownerEmail) {
      toast.error("Trip or user missing");
      navigate("/trips");
      return;
    }
    fetchMembers();
  }, []);

  // 🔹 FETCH MEMBERS (DTO based)
  const fetchMembers = async () => {
    try {
      const res = await axios.get(
        `${API_BASE}/trips/${tripId}/members`
      );
      setMembers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load members");
    }
  };

  // 🔹 INVITE USER (email based)
  const handleInvite = async (e) => {
    e.preventDefault();

    if (!inviteEmail.trim()) {
      toast.error("Enter email");
      return;
    }

    try {
      await axios.post(
        `${API_BASE}/trips/${tripId}/members/invite`,
        {
          userEmail: inviteEmail.trim(),
          role: role,
        }
      );

      toast.success("Invitation sent");
      setInviteEmail("");
      fetchMembers();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data || "Invite failed");
    }
  };

  // 🔹 REMOVE MEMBER (OWNER only)
  const handleRemove = async (member) => {
  if (!window.confirm("Remove this member?")) return;

  try {
    await axios.delete(
  `${API_BASE}/trips/${tripId}/members/${member.id}?userEmail=${loggedInUser.email}`
);

    toast.success("Member removed");
    fetchMembers();
  } catch (err) {
    console.error(err);
    toast.error("Remove failed");
  }
};

  // 🔹 SEARCH FILTER (DTO fields)
  const filteredMembers = members.filter((m) =>
    (m.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (m.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100">
      <Navbar2 />
      <ToastContainer position="top-right" />

      <div className="max-w-6xl mx-auto p-6 mt-40">
        <h2 className="text-3xl font-bold text-green-800 mb-6 text-center">
          Trip Members
        </h2>

        {/* Invite Form */}
        <div className="bg-white border p-6 rounded-xl shadow mb-6">
          <h3 className="text-xl font-semibold mb-3">Invite Member</h3>

          <form onSubmit={handleInvite} className="flex gap-3 flex-wrap">
            <input
              type="email"
              placeholder="User email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="p-3 border rounded flex-1"
              required
            />

            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="p-3 border rounded"
            >
              <option value="EDITOR">Editor</option>
              <option value="VIEWER">Viewer</option>
            </select>

            <button
              type="submit"
              className="bg-green-600 text-white px-6 py-3 rounded hover:bg-green-700"
            >
              Invite
            </button>
          </form>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search members..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-3 border rounded w-full mb-6"
        />

        {/* Members List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMembers.length === 0 ? (
            <p className="text-center col-span-full text-gray-600">
              No members found
            </p>
          ) : (
            filteredMembers.map((member) => (
              <div
                key={member.id}
                className="bg-white border p-5 rounded-xl shadow"
              >
                <h4 className="font-semibold text-lg">
                  {member.name || "Unknown"}
                </h4>
                <p className="text-sm text-gray-600">
                  {member.email}
                </p>
                <p className="mt-1 text-sm font-medium">
                  Role: {member.role}
                </p>
                <p className="text-sm">
                  Status: {member.status}
                </p>

                {/* Remove button (not for OWNER) */}
                {member.role !== "OWNER" && (
                  <button
                    onClick={() => handleRemove(member)}
                    className="mt-4 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 text-sm"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}