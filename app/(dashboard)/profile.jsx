import React from "react";
import { useAuth } from "../../context/authContext";
import Profile from "../registered_profile";
import GuestProfile from "../guest_profile";

export default function ProfileEntry() {
  const { user } = useAuth();

  // GUEST USER
  if (!user) {
    return <GuestProfile />;
  }

  // REGISTERED USER
  return <Profile />;
}