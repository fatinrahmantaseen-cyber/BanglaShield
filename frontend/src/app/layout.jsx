import './globals.css';

export const metadata = {
  title: 'BanglaShield — Cybersecurity URL & Scam Heuristic Platform',
  description:
    'Deterministic heuristic URL scanning and regional scam message analysis tailored for Bangladesh.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
