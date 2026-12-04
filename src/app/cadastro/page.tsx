import { RegistrationPage } from "@/components/registration-page";
import { sharePage } from "@/lib/seo";

export const metadata = sharePage({
  title: "Cadastrar time",
  description: "Vincule seu clube pelo link público do time. O vínculo é validado automaticamente, sem esperar aprovação de ADM.",
  path: "/cadastro",
  image: "criar-conta",
});
export default function CadastroPage() { return <RegistrationPage indexedClubs={[]} />; }
