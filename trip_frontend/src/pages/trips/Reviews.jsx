import React from "react";
import Navbar2 from "../../components/Navbar2";
import { Mail } from "lucide-react"; // ✅ Added Mail icon import

// ✅ Correct image imports
import Nischal from "../../assets/Team/NISCHAL.jpg";
import Khushi from "../../assets/Team/KHUSHI.jpg";
import Vaibhav from "../../assets/Team/VAIBHAV.jpg";

const Reviews = () => {
  const teamMembers = [
    {
      name: "Nischal Agarwal",
      role: "Full Stack Developer",
      email: "nischalagarwal674@gmail.com",
      img: Nischal,
    },
    {
      name: "Khushi Singhal",
      role: "Backend Engineer",
      email: "khushisinghal641@gmail.com",
      img: Khushi,
    },
    {
      name: "Kartik Bisht",
      role: "UI/UX Designer",
      email: "kartikbisht120@gmail.com",
      img: "https://via.placeholder.com/150?text=Kartik",
    },
    {
      name: "Vaibhav Saxena",
      role: "Frontend Developer",
      email: "vaibhavsaxena2002@gmail.com",
      img: Vaibhav,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <Navbar2 />

      {/* Header Section */}
      <section className="text-center pt-24 pb-10 mt-15">
        <h1 className="text-4xl md:text-5xl font-extrabold text-green-700 mb-3">
          Meet Our Team
        </h1>
        <p className="text-lg text-gray-700 max-w-2xl mx-auto">
          We’re passionate developers building smarter ways to plan your next
          adventure.
        </p>
      </section>

      {/* Team Section */}
      <section className="max-w-6xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 pb-20">
        {teamMembers.map((member, index) => {
          const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
            member.email
          )}&su=${encodeURIComponent(
            "Hello " + member.name
          )}&body=${encodeURIComponent(
            "Hi " +
              member.name +
              ",\n\nI would like to connect with you.\n\nRegards,\nYour Name"
          )}`;

          return (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-md p-6 flex flex-col items-center text-center transition transform hover:scale-105 hover:shadow-xl"
            >
              <img
                src={member.img}
                alt={member.name}
                className="w-40 h-40 rounded-full mb-4 border-4 border-green-300 object-cover"
              />
              <h2 className="text-xl font-semibold text-green-700">
                {member.name}
              </h2>
              <p className="text-gray-600 mb-3">{member.role}</p>

              <a
                href={gmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-green-600 hover:text-green-800 transition"
              >
                <Mail size={18} />
                {member.email}
              </a>
            </div>
          );
        })}
      </section>

      {/* Contact Info Section */}
      <section className="bg-green-200 py-12 text-center">
        <h2 className="text-3xl font-semibold text-green-800 mb-3">
          Get in Touch
        </h2>
        <p className="text-gray-700 mb-6">
          Have questions or ideas? Reach out to us anytime — we’d love to hear
          from you!
        </p>

        <a
          href="https://mail.google.com/mail/?view=cm&fs=1&to=tripplanner.support@example.com&su=Support%20Request&body=Hello%20Team,%0A%0AI%20need%20assistance%20with..."
          target="_blank"
          rel="noopener noreferrer"
          className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-6 rounded-full shadow-md transition"
        >
          Contact Support
        </a>
      </section>
    </div>
  );
};

export default Reviews;
