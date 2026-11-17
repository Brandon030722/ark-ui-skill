import { createRoot } from "react-dom/client";
import Study from "./page";
import "./globals.css";
import "./refinement.css";
import "./task-controls.css";

createRoot(document.getElementById("studies")).render(<Study />);
