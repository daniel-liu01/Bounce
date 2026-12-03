import type { Metadata } from "next";
import { Lexend } from "next/font/google";
import { PreferencesBoot } from "@/components/preferences-boot";
import "./globals.css";

const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-lexend",
});

export const metadata: Metadata = {
  title: "Bounce",
  description: "A scheduling app that shows today's tasks as balls.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${lexend.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full bg-stage font-sans text-foreground">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var raw=localStorage.getItem("bounce-preferences");if(!raw)return;var prefs=JSON.parse(raw);var root=document.documentElement;if(prefs.textSize==="small"||prefs.textSize==="large")root.dataset.textSize=prefs.textSize;if(prefs.reduceMotion)root.dataset.reduceMotion="true";if(prefs.darkMode)root.dataset.theme="dark";}catch(e){}})();`,
          }}
        />
        <PreferencesBoot />
        <div className="mx-auto min-h-dvh w-full max-w-[430px] overflow-hidden bg-background shadow-[0_0_0_1px_rgba(51,67,62,0.04)]">
          {children}
        </div>
      </body>
    </html>
  );
}
