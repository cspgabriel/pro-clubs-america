import { AuthScreen } from "@/components/auth-screen";
import { sharePage } from "@/lib/seo";
export const metadata = sharePage({
  title: "Criar conta grátis",
  description: "Crie seu perfil grátis com Google ou e-mail, vincule seu clube e entre no mercado, nos amistosos e nos campeonatos da comunidade.",
  path: "/criar-conta",
  image: "criar-conta",
});
export default function RegisterPage() { return <AuthScreen mode="register" />; }
