import AuthForm from "@/components/auth/AuthForm";

export const metadata = {
  title: 'Patient Login - SmartCare',
  description: 'Sign in to your SmartCare account to access healthcare consultations.',
};

export default function PatientLoginPage() {
  return  <AuthForm type='login' userRole='patient'/>
}