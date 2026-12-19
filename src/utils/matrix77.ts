/**
 * Utilidad matemática determinista para la matriz 7x11 (77 bits)
 * Cubo Hexadecimal Matrix — Solaris Núcleo 1.618 (SXcaner)
 *
 * Ejecución 100% determinista local en el navegador.
 */

export interface Matrix77State {
  rawText: string;
  bits: number[][]; // 7 filas x 11 columnas (0 o 1)
  rowHex: string[]; // 7 valores hexadecimales (ej. '0x5A3')
  masterHex: string; // Hash hexadecimal de 77 bits
  activeBitsCount: number;
  totalBits: 77;
  phiHarmonic: number;
}

export const PHI_CONSTANT = 1.618033988749895;

/**
 * Genera deterministamente una matriz 7x11 de 77 bits a partir de un texto
 */
export function generateMatrixFromText(input: string): Matrix77State {
  const text = (input || '').trim() || 'Solaris 1.618 SXcaner';

  // Hash FNV-1a extendido con semilla Phi
  let h1 = 0x811c9dc5;
  let h2 = 0x16180339;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 = (h2 + c * 31 + (i + 1) * 1618) >>> 0;
  }

  const bits: number[][] = [];
  let activeCount = 0;

  for (let r = 0; r < 7; r++) {
    const row: number[] = [];
    for (let c = 0; c < 11; c++) {
      const idx = r * 11 + c;
      // Resonancia determinista combinando FNV, desplazamiento y factor Phi
      const phiFactor = Math.floor(((idx + 1) * PHI_CONSTANT * 100000) % 65535);
      const seed =
        (Math.imul(h1 ^ (idx * 2654435761), 0x9e3779b9) + h2 + phiFactor) >>> 0;
      const bit = (seed >> ((idx * 3) % 24)) & 1;
      row.push(bit);
      if (bit === 1) activeCount++;
    }
    bits.push(row);
  }

  const rowHex = bits.map((row) => bitsToHex(row));
  const masterHex = computeMasterHex(bits);

  return {
    rawText: text,
    bits,
    rowHex,
    masterHex,
    activeBitsCount: activeCount,
    totalBits: 77,
    phiHarmonic: Number((activeCount / 77).toFixed(4)),
  };
}

/**
 * Convierte un arreglo de 11 bits a representación hexadecimal (0x000 a 0x7FF)
 */
export function bitsToHex(row: number[]): string {
  let val = 0;
  for (let i = 0; i < row.length; i++) {
    val = (val << 1) | (row[i] ? 1 : 0);
  }
  return `0x${val.toString(16).toUpperCase().padStart(3, '0')}`;
}

/**
 * Calcula un hash hexadecimal continuo de los 77 bits
 */
export function computeMasterHex(bits: number[][]): string {
  const flatBits = bits.flat();
  let hexStr = '';
  // 77 bits = 19 nibbles de 4 bits + 1 nibble de 1 bit
  for (let i = 0; i < 77; i += 4) {
    let nibble = 0;
    for (let j = 0; j < 4 && i + j < 77; j++) {
      nibble = (nibble << 1) | (flatBits[i + j] ? 1 : 0);
    }
    hexStr += nibble.toString(16).toUpperCase();
  }
  // Formato elegante con prefijo Phi 1618
  return `1618-${hexStr.slice(0, 4)}-${hexStr.slice(4, 8)}-${hexStr.slice(8, 12)}-${hexStr.slice(12, 16)}-${hexStr.slice(16)}`;
}

/**
 * Invierte los bits de la matriz
 */
export function invertMatrixBits(currentBits: number[][]): Matrix77State {
  const newBits = currentBits.map((row) => row.map((b) => (b === 1 ? 0 : 1)));
  const activeCount = newBits.flat().filter((b) => b === 1).length;
  const rowHex = newBits.map((row) => bitsToHex(row));
  const masterHex = computeMasterHex(newBits);

  return {
    rawText: 'Matriz Invertida',
    bits: newBits,
    rowHex,
    masterHex,
    activeBitsCount: activeCount,
    totalBits: 77,
    phiHarmonic: Number((activeCount / 77).toFixed(4)),
  };
}
