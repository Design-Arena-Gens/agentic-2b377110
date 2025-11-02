export const metadata = {
  title: "MCPE Morph Addon",
  description: "Morph into mobs with a clock-triggered UI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'Inter, ui-sans-serif, system-ui, Arial', background: '#0b1020', color: '#e6eefc', margin: 0 }}>
        <div style={{ maxWidth: 920, margin: '0 auto', padding: '32px 20px' }}>
          {children}
        </div>
      </body>
    </html>
  );
}
