import { createRoot } from "react-dom/client";
import Study from "./page";
import "./globals.css";
import "./refinement.css";

createRoot(document.getElementById("studies")).render(<Study />);
