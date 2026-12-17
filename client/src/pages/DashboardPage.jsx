import { useAuth } from "../auth/useAuth.js";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <>
      <h1>Dashboard</h1>
      <p>Welcome, {user.name}.</p>
    </>
  );
}
//Dont forget to update the DashboardPage.jsx file to include the useAuth import and the user object.
