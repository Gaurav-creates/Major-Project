import ProfilePage from "@/components/ProfilePage/ProfilePage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Patient Profile | SmartCare",
  description: "View and manage your doctor profile in SmartCare platform.",
};

export default function Page() {
  return  <ProfilePage userType='patient'/>
}