'use client';

import { useRef, useState, useMemo } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

type ItemType = 'sofa' | 'table' | 'wardrobe' | 'bed' | 'lamp';

type Item = {
  id: string;
  type: ItemType;
  x: number;
  y: number;
  w: number;
  h: number;
  r: number; // rotation
  color: string;
  label?: string;
};

const PRESETS: Record<ItemType, {w:number; h:number; label:string}> = {
  sofa: { w: 180, h: 70, label: 'Диван' },
  table: { w: 100, h: 60, label: 'Стол' },
  wardrobe: { w: 120, h: 200, label: 'Шкаф' },
  bed: { w: 160, h: 200, label: 'Кровать' },
  lamp: { w: 40, h: 40, label: 'Лампа' },
};

export default function DesignerCanvas() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [wallColor, setWallColor] = useState('#2c2c30');
  const [floorColor, setFloorColor] = useState('#37373b');
  const [items, setItems] = useState<Item[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [roomSize, setRoomSize] = useState({ w: 960, h: 540 });

  const selectedItem = useMemo(
    () => items.find(i => i.id === selected) || null,
    [selected, items]
  );

  function addItem(type: ItemType) {
    const preset = PRESETS[type];
    const id = Math.random().toString(36).slice(2);
    setItems(prev => [
      ...prev,
      {
        id,
        type,
        x: 40 + prev.length * 10,
        y: 40 + prev.length * 10,
        w: preset.w,
        h: preset.h,
        r: 0,
        color: '#a0a0a6',
        label: preset.label,
      },
    ]);
    setSelected(id);
  }

  function onDrag(e: React.MouseEvent, id: string) {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    setItems(prev => prev.map(it => it.id === id ? { ...it, x: e.clientX - rect.left - it.w/2, y: e.clientY - rect.top - it.h/2 } : it));
  }

  function onWheel(e: React.WheelEvent, id: string) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -5 : 5;
    setItems(prev => prev.map(it => it.id === id ? { ...it, r: (it.r + delta) % 360 } : it));
  }

  function onResize(id: string, dx: number, dy: number) {
    setItems(prev => prev.map(it => it.id === id ? { ...it, w: Math.max(30, it.w + dx), h: Math.max(30, it.h + dy) } : it));
  }

  function removeSelected() {
    if (!selected) return;
    setItems(prev => prev.filter(it => it.id !== selected));
    setSelected(null);
  }

  async function exportProject() {
    if (!stageRef.current) return;
    // snapshot
    const canvas = await html2canvas(stageRef.current, { backgroundColor: null, useCORS: true, scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const margin = 28;
    let y = margin;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('Проект комнаты', margin, y);
    y += 22;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text('Архитектор: Анна', margin, y); y += 16;
    doc.text('Телефон: +7 989 729-11-90', margin, y); y += 16;
    doc.text(`Цвет стен: ${wallColor}`, margin, y); y += 16;
    doc.text(`Цвет пола: ${floorColor}`, margin, y); y += 16;

    y += 6;
    // add snapshot (fit to page width)
    const pageW = doc.internal.pageSize.getWidth() - margin*2;
    const snapW = pageW;
    const snapH = snapW * (stageRef.current.clientHeight / stageRef.current.clientWidth);
    doc.addImage(imgData, 'PNG', margin, y, snapW, snapH);
    y += snapH + 12;

    doc.setFont('helvetica', 'bold');
    doc.text('Состав мебели', margin, y); y += 16;
    doc.setFont('helvetica', 'normal');
    items.forEach((it, idx) => {
      doc.text(`${idx+1}. ${it.label} — ${Math.round(it.w)}×${Math.round(it.h)} см (цвет ${it.color})`, margin, y);
      y += 14;
      if (y > doc.internal.pageSize.getHeight() - margin*2) {
        doc.addPage(); y = margin;
      }
    });

    doc.save('proekt-komnaty.pdf');
  }

  return (
    <section id="designer" className="mx-auto max-w-6xl px-4">
      <div className="grid lg:grid-cols-[1fr,360px] gap-6">
        <div className="card">
          <div
            ref={stageRef}
            className="relative w-full overflow-hidden rounded-2xl border border-graphite-800"
            style={{ background: wallColor }}
          >
            <div
              className="relative"
              style={{ width: roomSize.w, height: roomSize.h, margin: '0 auto', background: `linear-gradient(0deg, ${floorColor} 0 40%, transparent 40%)` }}
            >
              {items.map(it => (
                <div
                  key={it.id}
                  className={`absolute rounded-xl border ${selected === it.id ? 'border-white' : 'border-graphite-700'} cursor-move`}
                  style={{
                    left: it.x,
                    top: it.y,
                    width: it.w,
                    height: it.h,
                    background: it.color,
                    transform: `rotate(${it.r}deg)`,
                    transformOrigin: 'center'
                  }}
                  onMouseDown={() => setSelected(it.id)}
                  onMouseMove={e => e.buttons === 1 && selected === it.id ? onDrag(e, it.id) : null}
                  onWheel={e => onWheel(e, it.id)}
                  title="Колесо мыши — вращение; перетаскивайте мышью"
                >
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-medium select-none">{it.label}</div>
                  {/* Resize handle */}
                  {selected === it.id && (
                    <div
                      onMouseDown={e => {
                        e.stopPropagation();
                        const startX = e.clientX, startY = e.clientY;
                        const startW = it.w, startH = it.h;
                        function onMove(ev: MouseEvent) {
                          onResize(it.id, ev.clientX - startX, ev.clientY - startY);
                        }
                        function onUp() {
                          window.removeEventListener('mousemove', onMove);
                          window.removeEventListener('mouseup', onUp);
                        }
                        window.addEventListener('mousemove', onMove);
                        window.addEventListener('mouseup', onUp);
                      }}
                      className="absolute right-0 bottom-0 w-4 h-4 bg-white/80 rounded-br-xl cursor-nwse-resize"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
        <aside className="card">
          <h3 className="text-lg font-semibold mb-3">Параметры комнаты</h3>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-graphite-300">Ширина (см)</span>
              <input type="number" className="input" value={roomSize.w} onChange={e => setRoomSize(v => ({...v, w: parseInt(e.target.value || '0')}))}/>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-graphite-300">Глубина (см)</span>
              <input type="number" className="input" value={roomSize.h} onChange={e => setRoomSize(v => ({...v, h: parseInt(e.target.value || '0')}))}/>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-graphite-300">Цвет стен</span>
              <input type="color" className="h-10 w-full rounded-lg" value={wallColor} onChange={e => setWallColor(e.target.value)} />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-graphite-300">Цвет пола</span>
              <input type="color" className="h-10 w-full rounded-lg" value={floorColor} onChange={e => setFloorColor(e.target.value)} />
            </label>
          </div>

          <h3 className="text-lg font-semibold mb-2">Мебель</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            <button className="btn" onClick={() => addItem('sofa')}>+ Диван</button>
            <button className="btn" onClick={() => addItem('table')}>+ Стол</button>
            <button className="btn" onClick={() => addItem('wardrobe')}>+ Шкаф</button>
            <button className="btn" onClick={() => addItem('bed')}>+ Кровать</button>
            <button className="btn" onClick={() => addItem('lamp')}>+ Лампа</button>
          </div>

          {selectedItem && (
            <div className="mb-4">
              <h4 className="font-medium mb-2">Выделено: {selectedItem.label}</h4>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-sm">
                  <span>Ширина</span>
                  <input type="number" className="input" value={Math.round(selectedItem.w)}
                    onChange={e => setItems(prev => prev.map(it => it.id === selectedItem.id ? { ...it, w: parseInt(e.target.value || '0')} : it))} />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  <span>Высота</span>
                  <input type="number" className="input" value={Math.round(selectedItem.h)}
                    onChange={e => setItems(prev => prev.map(it => it.id === selectedItem.id ? { ...it, h: parseInt(e.target.value || '0')} : it))} />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  <span>Поворот</span>
                  <input type="number" className="input" value={Math.round(selectedItem.r)}
                    onChange={e => setItems(prev => prev.map(it => it.id === selectedItem.id ? { ...it, r: parseInt(e.target.value || '0')} : it))} />
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  <span>Цвет</span>
                  <input type="color" className="h-10 w-full rounded-lg" value={selectedItem.color}
                    onChange={e => setItems(prev => prev.map(it => it.id === selectedItem.id ? { ...it, color: e.target.value } : it))} />
                </label>
              </div>
              <div className="flex gap-2 mt-3">
                <button className="btn" onClick={removeSelected}>Удалить</button>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <button className="btn" onClick={exportProject}>Скачать проект (PDF)</button>
          </div>

          <p className="text-xs text-graphite-400 mt-4">
            Совет: перетаскивайте мебель мышью по комнате, вращайте колесом мыши, меняйте размеры за нижний правый угол.
          </p>
        </aside>
      </div>
    </section>
  );
}
