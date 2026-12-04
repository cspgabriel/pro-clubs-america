import { CommunityHome } from "@/components/community-home";

export const metadata = { title: "Início" };

export default function MemberHomePage() {
  return <CommunityHome requireAuth />;
}
