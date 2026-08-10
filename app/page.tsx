import Script from "next/script";
import { DemoShell } from "./incode/demo-shell";

export default async function Home() {
  const baseUrl: string = process.env.INCODE_SDK_URL || "";

  return (
    <>
      <Script
        id="incode-sdk"
        src={process.env.INCODE_WEB_SDK_URL}
        strategy="beforeInteractive"
      />
      <main className="flex min-h-screen flex-col items-center justify-between p-24">  
        <div className="z-10 w-full max-w-5xl font-mono text-sm space-y-12">
          <DemoShell baseUrl={baseUrl} />
        </div>
      </main>
    </>
  );
}
