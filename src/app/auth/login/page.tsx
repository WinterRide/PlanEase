// pages/auth/login/page.tsx (or in the relevant path of your project)
import LoginPage from "./LoginPage";

export default function Page({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) {
  return <LoginPage searchParams={searchParams} />;
}
