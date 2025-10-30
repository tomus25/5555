'use client';
import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-30 backdrop-blur bg-graphite-900/70 border-b border-graphite-800">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img src="/logo.svg" alt="Лого" className="w-7 h-7"/>
          <span className="font-semibold tracking-wide">RoomGen</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm text-graphite-300">
          <Link href="#designer" className="hover:text-white">Дизайнер</Link>
          <Link href="#contacts" className="hover:text-white">Контакты</Link>
        </nav>
      </div>
    </header>
  );
}
