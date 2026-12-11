import { Suspense } from "react";
import Tablero from "./client";

export default function Page() {
  return <Suspense fallback={null}><Tablero /></Suspense>;
}
