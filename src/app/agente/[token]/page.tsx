import { Suspense } from "react";
import Agente from "./client";

export default function Page() {
  return <Suspense fallback={null}><Agente /></Suspense>;
}
