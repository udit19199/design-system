import type { Metadata } from "next";
import { interactions } from "@/components/interactions";
import "./interactions.css";

export const metadata: Metadata = {
  title: "Interaction lab",
  description: "Fifty interactive pieces grown from the studies rated 4. Rate each; 1 means drop it.",
};

export default function InteractionsPage() {
  return (
    <main className="ix-page">
      <header className="ix-mast">
        <h1>Interaction lab</h1>
        <p>
          Fifty pieces grown from the studies you rated 4: Detent Knob, Gauge, ASCII Index, Module Field and Iso Stack.
          Touch each one, rate it, and the next batch keeps what the 4s and 5s share.
        </p>
      </header>
      <div className="ix-grid">
        {interactions.map(({ n, Component }) => (
          <Component key={n} />
        ))}
      </div>
    </main>
  );
}
