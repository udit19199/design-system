import type { Metadata } from "next";
import Sink from "./Sink";
import "./sink.css";

export const metadata: Metadata = {
  title: "Kitchen sink",
  description: "Every token and component of the system, under any combination of its seven axes.",
};

export default function KitchenSinkPage() {
  return <Sink />;
}
