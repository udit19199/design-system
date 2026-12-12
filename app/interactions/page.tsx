import type { Metadata } from "next";
import Lab from "./Lab";
import "./interactions.css";

export const metadata: Metadata = {
  title: "Interaction lab",
  description: "Fifty interactive pieces grown from the studies rated 4, in Inter and Berkeley Mono, under five blue directions.",
};

export default function InteractionsPage() {
  return (
    <Lab />
  );
}
