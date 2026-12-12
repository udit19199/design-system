import type { Metadata } from "next";
import Lab from "./Lab";
import { fontVariables } from "./fonts";
import "./interactions.css";

export const metadata: Metadata = {
  title: "Interaction lab",
  description: "Fifty interactive pieces grown from the studies rated 4, under five type and five blue directions.",
};

export default function InteractionsPage() {
  return (
    <div className={fontVariables}>
      <Lab />
    </div>
  );
}
