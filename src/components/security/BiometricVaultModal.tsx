import React, { useState, useEffect } from 'react';
import {
  Fingerprint,
  ShieldCheck,
  Key,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { motion } from 'motion/react';

interface BiometricVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  actionTitle?: string;
  isUnlocked: boolean;
  setIsUnlocked: (unlocked: boolean) => void;
  e2eEncrypted: boolean;
  setE2eEncrypted: (encrypted: boolean) => void;
}

export const BiometricVaultModal: React.FC<BiometricVaultModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  actionTitle = 'Bóveda de Seguridad (Vista Demo)',
  isUnlocked,
  setIsUnlocked,
}) => {
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'success'>('idle');
  const [activeTab, setActiveTab] = useState<'scan' | 'crypto'>('scan');

  useEffect(() => {
    if (isOpen) {
      setScanState('idle');
    }
  }, [isOpen]);

  const handleStartDemoScan = () => {
    setScanState('scanning');
    window.setTimeout(() => {
      setScanState('success');
      setIsUnlocked(true);
      window.setTimeout(() => {
        onSuccess();
        onClose();
      }, 600);
    }, 900);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[#090e1c] border border-amber-400/35 shadow-2xl overflow-hidden text-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-slate-900/50">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-1.5 rounded-lg bg-amber-500/15 text-amber-300 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-semibold text-white truncate">
                Bóveda y Seguridad — Demo
              </h3>
              <p className="text-xs text-amber-300">
                Próximamente · Sin autenticación ni cifrado real activo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="text-slate-400 hover:text-white text-sm p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Honest Notice Banner */}
        <div className="px-5 py-3 bg-amber-500/10 border-b border-amber-500/20 flex items-start gap-2.5 text-xs text-amber-200 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            Esta pantalla es únicamente una <strong>demostración visual</strong>. Actualmente no
            ejecuta verificación biométrica real ni cifrado de extremo a extremo (E2EE) sobre los
            datos del servidor.
          </span>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-white/10 bg-black/20 p-1 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('scan')}
            className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'scan'
                ? 'bg-[#00f5d4]/15 text-[#00f5d4] border border-[#00f5d4]/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Fingerprint className="w-4 h-4" />
            <span>Demo visual</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('crypto')}
            className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'crypto'
                ? 'bg-[#00f5d4]/15 text-[#00f5d4] border border-[#00f5d4]/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Key className="w-4 h-4" />
            <span>Estado real</span>
          </button>
        </div>

        {/* Tab content */}
        <div className="p-5 sm:p-6">
          {activeTab === 'scan' ? (
            <div className="flex flex-col items-center text-center space-y-5">
              <div>
                <div className="text-sm font-medium text-slate-200">{actionTitle}</div>
                <p className="text-xs text-slate-400 max-w-sm mt-1">
                  Puedes probar el estado desbloqueado en esta sesión local. No se usa ningún
                  sensor ni se solicitan contraseñas reales.
                </p>
              </div>

              <div
                className={`w-28 h-28 rounded-full border-2 flex items-center justify-center relative transition-colors duration-300 ${
                  scanState === 'scanning'
                    ? 'border-[#00f5d4] shadow-[0_0_30px_rgba(0,245,212,0.45)]'
                    : scanState === 'success' || isUnlocked
                    ? 'border-emerald-400 shadow-[0_0_30px_rgba(52,211,153,0.45)]'
                    : 'border-white/20 bg-slate-950/60'
                }`}
              >
                {scanState === 'scanning' && (
                  <motion.div
                    initial={{ top: '12%' }}
                    animate={{ top: ['12%', '84%', '12%'] }}
                    transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute left-4 right-4 h-0.5 bg-[#00f5d4]"
                  />
                )}

                {scanState === 'success' ? (
                  <CheckCircle2 className="w-14 h-14 text-emerald-400" />
                ) : (
                  <Fingerprint
                    className={`w-14 h-14 transition-colors ${
                      scanState === 'scanning' ? 'text-[#00f5d4]' : 'text-slate-400'
                    }`}
                  />
                )}
              </div>

              <div className="text-xs text-slate-400">
                {scanState === 'idle' &&
                  (isUnlocked
                    ? 'Estado demo: desbloqueado en esta sesión.'
                    : 'Estado demo: bloqueado en esta sesión.')}
                {scanState === 'scanning' && 'Simulando vista demo...'}
                {scanState === 'success' && 'Estado demo actualizado.'}
              </div>

              <div className="w-full flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleStartDemoScan}
                  disabled={scanState !== 'idle'}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#00f5d4] to-emerald-400 text-slate-950 font-semibold text-xs hover:brightness-110 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isUnlocked ? 'Volver a probar Demo' : 'Activar estado Demo'}
                </button>
                {isUnlocked && (
                  <button
                    type="button"
                    onClick={() => setIsUnlocked(false)}
                    className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200 cursor-pointer"
                  >
                    Bloquear Demo
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
                <div className="font-semibold text-white flex items-center gap-2">
                  <Info className="w-4 h-4 text-[#00f5d4]" />
                  <span>¿Qué sí está implementado hoy?</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-400">
                  <li>Validación de entradas y sanitización de enlaces en el servidor.</li>
                  <li>Escritura atómica en <span className="font-mono text-slate-300">data/novacell-db.json</span>.</li>
                  <li>Escape de HTML al exportar código independiente.</li>
                  <li>Protección básica contra claves peligrosas en registros de colecciones.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-amber-500/20 space-y-2">
                <div className="font-semibold text-amber-300">
                  Próximamente (no activo aún)
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-400">
                  <li>Autenticación real de usuarios y sesiones.</li>
                  <li>Cifrado de extremo a extremo (E2EE) y gestión de llaves.</li>
                  <li>Base de datos administrada para despliegues multiinstancia.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-950 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-500 font-mono">
          <span>MODO: DEMO</span>
          <span>PRÓXIMAMENTE</span>
        </div>
      </motion.div>
    </div>
  );
};
