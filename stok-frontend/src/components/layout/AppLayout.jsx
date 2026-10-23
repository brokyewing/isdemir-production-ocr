import React from "react"
import { Sidebar } from "./Sidebar"
import { Header } from "./Header"
import isdemirBg from "@/assets/isdemir-bg.jpg"

export function AppLayout({ role, children }) {
  return (
    <div className="relative flex h-screen overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat blur-[2px] scale-105"
        style={{ backgroundImage: `url(${isdemirBg})` }}
      />
      <div className="absolute inset-0 bg-white/85 dark:bg-slate-950/90" />

      {/* Content */}
      <div className="relative z-10 flex h-screen w-full overflow-hidden">
        <Sidebar role={role} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-auto p-4 lg:p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
