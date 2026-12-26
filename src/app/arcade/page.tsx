import type { Metadata } from "next";
import Lobby from "@/components/arcade/Lobby";

export const metadata: Metadata = {
  title: "Arcade",
  description:
    "Nine small games to play in your browser. Earn coins in a samurai duel, a brick breaker or a typing race, and spend them at a claw machine and a vending machine.",
};

export default function ArcadePage() {
  return <Lobby intro="Play for real prizes: my projects as plushies and my skills as snacks." />;
}
