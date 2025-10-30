export default function Footer() {
  return (
    <footer id="contacts" className="mt-16 border-t border-graphite-800">
      <div className="mx-auto max-w-6xl px-4 py-10 grid md:grid-cols-3 gap-6 text-sm text-graphite-300">
        <div>
          <h3 className="text-white font-medium">Архитектор Анна</h3>
          <p>Будем рады сделать для вас уют</p>
        </div>
        <div>
          <h3 className="text-white font-medium">Телефон</h3>
          <a href="tel:+779897291190" className="hover:underline">+7 989 729-11-90</a>
        </div>
        <div>
          <h3 className="text-white font-medium">Почта</h3>
          <a className="hover:underline" href="mailto:hello@roomgen.example">hello@roomgen.example</a>
        </div>
      </div>
      <div className="text-center text-xs text-graphite-400 pb-6">© {new Date().getFullYear()} RoomGen</div>
    </footer>
  );
}
