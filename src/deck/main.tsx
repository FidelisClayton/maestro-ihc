import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "../index.css"
import "./deck.css"
import { Deck } from "./Deck"

if (import.meta.env.DEV) void import("../react-grab")

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Deck />
  </StrictMode>
)
