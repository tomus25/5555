import DesignerCanvas from "@/components/DesignerCanvas";

export default function Page() {
  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-10">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-3xl md:text-5xl font-semibold leading-tight">
              Дизайн комнаты — генерация<br/>в пару кликов
            </h1>
            <p className="text-graphite-300 mt-4">
              Расставьте мебель, подберите цвета стен и пола — получите готовый PDF-проект.
            </p>
            <div className="mt-6 flex gap-3">
              <a href="#designer" className="btn">Открыть дизайнер</a>
              <a href="tel:+779897291190" className="btn">Позвонить Анне</a>
            </div>
          </div>
          <div className="card">
            <div className="aspect-video rounded-xl border border-graphite-800 bg-gradient-to-br from-graphite-800 to-graphite-900 flex items-center justify-center text-graphite-300">
              Стильный графитовый интерфейс
            </div>
          </div>
        </div>
      </section>

      <DesignerCanvas />
    </div>
  );
}
