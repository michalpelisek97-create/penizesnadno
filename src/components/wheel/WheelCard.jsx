import React, { useState, useEffect, useRef, useMemo } from 'react';
import { X } from 'lucide-react';

const PALETTE = ['#c0392b', '#27ae60', '#2c3e50', '#f1c40f', '#16a085', '#8e44ad', '#d35400', '#2980b9'];

export default function WheelCard({ products = [] }) {
  const prizes = useMemo(
    () =>
      products
        .filter((p) => p && p.url)
        .slice(0, 8)
        .map((p, i) => ({
          title: p.title,
          url: p.url,
          description: p.description,
          color: PALETTE[i % PALETTE.length],
        })),
    [products]
  );

  const [isSpinning, setIsSpinning] = useState(false);
  const [winnerIndex, setWinnerIndex] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [rotation, setRotation] = useState(0);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prizes.length === 0) return;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 4;

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((rotation * Math.PI) / 180);

    prizes.forEach((prize, index) => {
      const sliceAngle = (2 * Math.PI) / prizes.length;
      const startAngle = index * sliceAngle;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, startAngle + sliceAngle);
      ctx.closePath();
      ctx.fillStyle = prize.color;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${size * 0.09}px Arial`;
      ctx.fillText('🎁', radius - 6, 5);
      ctx.restore();
    });

    // Střed kola
    const centerR = size * 0.13;
    ctx.beginPath();
    ctx.arc(0, 0, centerR, 0, 2 * Math.PI);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#2c3e50';
    ctx.font = `bold ${size * 0.07}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPIN', 0, 0);

    ctx.restore();
  }, [rotation, prizes]);

  const handleSpin = () => {
    if (isSpinning || prizes.length === 0) return;
    setIsSpinning(true);
    const spinCount = 5 + Math.random() * 5;
    const randomPrize = Math.floor(Math.random() * prizes.length);
    const sliceAngle = 360 / prizes.length;
    const targetCenter = randomPrize * sliceAngle + sliceAngle / 2;
    const finalRotation = spinCount * 360 + (270 - targetCenter);

    let currentRotation = 0;
    const startTime = Date.now();
    const duration = 3000;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 0.25 * progress - 1.25 * progress ** 2 + 2 * progress ** 3;
      currentRotation = ease * finalRotation;
      setRotation(currentRotation);
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setRotation(finalRotation);
        setWinnerIndex(randomPrize);
        setIsSpinning(false);
        setShowModal(true);
      }
    };
    requestAnimationFrame(animate);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const winner = winnerIndex !== null ? prizes[winnerIndex] : null;

  return (
    <>
      <div className="group relative">
        <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 border border-purple-500/40 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col">
          {/* Header */}
          <div className="relative h-40 overflow-hidden bg-gradient-to-br from-purple-900 to-indigo-900 flex flex-col items-center justify-center">
            <div
              className="absolute top-2 left-1/2 -translate-x-1/2 z-10"
              style={{
                width: 0,
                height: 0,
                borderLeft: '8px solid transparent',
                borderRight: '8px solid transparent',
                borderTop: '14px solid #f1c40f',
                filter: 'drop-shadow(0 0 6px rgba(241,196,15,0.8))',
              }}
            />
            <canvas
              ref={canvasRef}
              width={160}
              height={160}
              style={{ maxWidth: '100%', filter: 'drop-shadow(0 0 10px rgba(241,196,15,0.3))' }}
            />
          </div>

          {/* Content */}
          <div className="p-5 flex flex-col flex-1">
            <p className="text-lg font-semibold text-white mb-2 line-clamp-1">🎡 Kolo Štěstí</p>
            <p className="text-sm text-slate-400 mb-4 line-clamp-2 leading-relaxed">
              Roztoč kolo a vyber si produkt z našeho webu!
            </p>

            <button
              onClick={handleSpin}
              disabled={isSpinning || prizes.length === 0}
              className="w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:opacity-90 text-slate-900 font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 text-sm uppercase tracking-wide disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {prizes.length === 0 ? '⏳ Načítám…' : isSpinning ? '⏳ Točím...' : '🎯 Roztočit kolo'}
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && winner && (
        <div
          className="fixed inset-0 bg-black/80 flex items-start justify-center z-50 p-4 pt-16"
          onClick={closeModal}
        >
          <div
            className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-8 max-w-sm w-full relative border-2 border-yellow-400"
            style={{ boxShadow: '0 0 40px rgba(241,196,15,0.4)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="absolute top-3 right-3 text-yellow-400 hover:text-yellow-200" onClick={closeModal}>
              <X size={24} />
            </button>
            <div className="text-center">
              <h2 className="text-3xl font-bold text-yellow-400 mb-3">🎉 Gratulujeme!</h2>
              <p className="text-cyan-400 text-lg mb-4">Vyhrál jsi:</p>
              <div className="text-2xl font-bold text-yellow-400 bg-yellow-400/10 border-2 border-yellow-400 rounded-xl p-4 mb-4">
                {winner.title}
              </div>
              {winner.description && (
                <p className="text-slate-300 text-sm mb-5 line-clamp-3">{winner.description}</p>
              )}
              <a
                href={winner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 font-bold py-3 px-8 rounded-full shadow-lg text-sm uppercase tracking-wide"
              >
                💰 Chci tento bonus
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}