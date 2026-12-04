import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Como funciona | Pro Clubs America",
  description:
    "Ache clube, jogador e adversário, marque amistoso e crie campeonato de Clubs sozinho, sem depender de ADM. Grátis para jogadores e clubes.",
  alternates: { canonical: canonical("/como-funciona") },
};

const STEPS = [
  {
    title: "Crie sua conta e seu perfil",
    text: "Escolha nick, posição, plataforma e país. Seu perfil fica pronto na hora para clubes e jogadores te encontrarem.",
    href: "/criar-conta",
    cta: "Criar conta grátis",
  },
  {
    title: "Vincule o seu clube",
    text: "Dono ou capitão pode vincular o clube pelo link público no jogo. Se você está sem time, pode concluir seu cadastro e procurar uma vaga no mercado.",
    href: "/cadastro",
    cta: "Cadastrar clube",
  },
  {
    title: "Ache time ou reforço no mercado",
    text: "Clubes anunciam vagas e jogadores anunciam que estão livres. Você se candidata ou responde direto pelo site.",
    href: "/mercado",
    cta: "Abrir o mercado",
  },
  {
    title: "Marque amistosos",
    text: "Desafie outro clube cadastrado. Quando a partida aparece no histórico público do jogo, o placar é confirmado sozinho.",
    href: "/partidas/amistosos",
    cta: "Ver amistosos",
  },
  {
    title: "Crie ou entre em campeonatos",
    text: "Qualquer conta abre um campeonato, que já nasce com inscrições abertas. Cada lado envia a súmula. Quando as duas batem, o resultado é confirmado. Se houver divergência, quem organiza o campeonato decide.",
    href: "/campeonatos",
    cta: "Ver campeonatos",
  },
];

export default function HowItWorksPage() {
  return <main className="app-shell legal-page">
    <header className="legal-hero"><Sparkles /><small>PRO CLUBS AMERICA · GRÁTIS PARA JOGADORES E CLUBES</small><h1>Tudo pela comunidade, <em>sem ADM</em></h1><p>Crie seu perfil, participe do mercado, combine amistosos e organize campeonatos pelo portal.</p></header>
    <article className="legal-content">
      {STEPS.map((step, index) => <section key={step.href}><h2>{index + 1}. {step.title}</h2><p>{step.text}</p><p><Link href={step.href}>{step.cta} →</Link></p></section>)}
      <section><h2>6. Segurança na sua mão</h2><p>Encontrou alguém agindo mal? Bloqueie ou denuncie pelo perfil da pessoa. Quer sair? Peça a exclusão da conta em <Link href="/conta">Minha conta</Link>. Leia os <Link href="/termos">Termos</Link> e a <Link href="/privacidade">Privacidade</Link>.</p></section>
      <section><h2>Independente</h2><p>O Pro Clubs America é uma comunidade independente de jogadores de Clubs. Não é afiliado, endossado ou patrocinado pela Electronic Arts.</p></section>
      <footer><ShieldCheck /><span>Pronto para jogar? <Link href="/criar-conta">Crie sua conta grátis</Link> e chame seu clube.</span></footer>
    </article>
  </main>;
}
