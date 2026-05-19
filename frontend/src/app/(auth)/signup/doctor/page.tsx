import AuthForm from "@/components/auth/AuthForm";

export const metadata = {
  title: 'Join SmartCare as Healthcare Provider',
  description: 'Register as a healthcare provider on SmartCare to offer online consultations.',
};


export default function DoctorSignUpPage() {
  return  <AuthForm type='signup' userRole='doctor'/>
}