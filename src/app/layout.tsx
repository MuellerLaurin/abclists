// src/app/layout.tsx
import "./globals.css"
import Menu from "@/components/layout/Menu" // client component

export const metadata = {
  title: "ABC Lists App",
  description: "Manage your ABC lists",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex h-screen">
        <Menu />
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </body>
    </html>
  )
}
