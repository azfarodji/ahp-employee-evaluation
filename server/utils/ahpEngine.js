/**
 * AHP Engine - Analytical Hierarchy Process Calculation Core
 * 
 * Implementasi lengkap algoritma AHP:
 * 1. Normalisasi matriks (column sum normalization)
 * 2. Hitung Priority Vector (rata-rata baris dari matriks ternormalisasi)
 * 3. Hitung Weighted Sum Vector
 * 4. Hitung Lambda Max (λmax)
 * 5. Hitung Consistency Index: CI = (λmax - n) / (n - 1)
 * 6. Hitung Consistency Ratio: CR = CI / RI
 * 7. Return: { eigenVector, eigenValue, CI, CR, isConsistent }
 */

// Random Index (RI) table — Saaty
const RANDOM_INDEX = {
  1: 0.00,
  2: 0.00,
  3: 0.58,
  4: 0.90,
  5: 1.12,
  6: 1.24,
  7: 1.32,
  8: 1.41,
  9: 1.45,
  10: 1.49,
  11: 1.51,
  12: 1.48,
  13: 1.56,
  14: 1.57,
  15: 1.59
};

/**
 * Validasi matriks pairwise comparison
 * - Harus persegi (n×n)
 * - Diagonal harus 1
 * - a[i][j] * a[j][i] harus ≈ 1 (reciprocal)
 */
function validateMatrix(matrix) {
  const n = matrix.length;

  if (n < 2) {
    return { valid: false, message: 'Matriks harus minimal 2×2' };
  }

  for (let i = 0; i < n; i++) {
    if (matrix[i].length !== n) {
      return { valid: false, message: 'Matriks harus persegi (n×n)' };
    }
  }

  for (let i = 0; i < n; i++) {
    if (matrix[i][i] !== 1) {
      return { valid: false, message: 'Diagonal matriks harus bernilai 1' };
    }
  }

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const product = matrix[i][j] * matrix[j][i];
      if (Math.abs(product - 1) > 0.01) {
        return {
          valid: false,
          message: `Nilai reciprocal tidak valid pada posisi [${i+1}][${j+1}]: ${matrix[i][j]} × ${matrix[j][i]} ≠ 1`
        };
      }
    }
  }

  return { valid: true };
}

/**
 * Step 1: Normalisasi matriks — setiap elemen dibagi jumlah kolomnya
 */
function normalizeMatrix(matrix) {
  const n = matrix.length;
  const colSums = new Array(n).fill(0);

  // Hitung jumlah setiap kolom
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      colSums[j] += matrix[i][j];
    }
  }

  // Normalisasi: setiap elemen / jumlah kolomnya
  const normalized = [];
  for (let i = 0; i < n; i++) {
    normalized[i] = [];
    for (let j = 0; j < n; j++) {
      normalized[i][j] = matrix[i][j] / colSums[j];
    }
  }

  return { normalized, colSums };
}

/**
 * Step 2: Hitung Priority Vector (Eigen Vector)
 * Rata-rata setiap baris dari matriks ternormalisasi
 */
function calculatePriorityVector(normalizedMatrix) {
  const n = normalizedMatrix.length;
  const priorityVector = [];

  for (let i = 0; i < n; i++) {
    let rowSum = 0;
    for (let j = 0; j < n; j++) {
      rowSum += normalizedMatrix[i][j];
    }
    priorityVector[i] = rowSum / n;
  }

  return priorityVector;
}

/**
 * Step 3: Hitung Weighted Sum Vector
 * Matriks asli × Priority Vector
 */
function calculateWeightedSumVector(matrix, priorityVector) {
  const n = matrix.length;
  const wsv = [];

  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let j = 0; j < n; j++) {
      sum += matrix[i][j] * priorityVector[j];
    }
    wsv[i] = sum;
  }

  return wsv;
}

/**
 * Step 4: Hitung Lambda Max (λmax)
 * λmax = rata-rata dari (WSV[i] / PV[i])
 */
function calculateLambdaMax(weightedSumVector, priorityVector) {
  const n = weightedSumVector.length;
  let sum = 0;

  for (let i = 0; i < n; i++) {
    sum += weightedSumVector[i] / priorityVector[i];
  }

  return sum / n;
}

/**
 * Step 5: Hitung Consistency Index (CI)
 * CI = (λmax - n) / (n - 1)
 */
function calculateConsistencyIndex(lambdaMax, n) {
  if (n <= 1) return 0;
  return (lambdaMax - n) / (n - 1);
}

/**
 * Step 6: Hitung Consistency Ratio (CR)
 * CR = CI / RI
 */
function calculateConsistencyRatio(CI, n) {
  const RI = RANDOM_INDEX[n] || 1.59;
  if (RI === 0) return 0;
  return CI / RI;
}

/**
 * Main AHP Calculation
 * Menerima matriks pairwise comparison, mengembalikan semua hasil kalkulasi
 */
function calculateAHP(matrix) {
  // Validasi matriks
  const validation = validateMatrix(matrix);
  if (!validation.valid) {
    return {
      success: false,
      message: validation.message
    };
  }

  const n = matrix.length;

  // Step 1: Normalisasi
  const { normalized, colSums } = normalizeMatrix(matrix);

  // Step 2: Priority Vector (Eigen Vector)
  const eigenVector = calculatePriorityVector(normalized);

  // Step 3: Weighted Sum Vector
  const weightedSumVector = calculateWeightedSumVector(matrix, eigenVector);

  // Step 4: Lambda Max
  const eigenValue = calculateLambdaMax(weightedSumVector, eigenVector);

  // Step 5: Consistency Index
  const consistencyIndex = calculateConsistencyIndex(eigenValue, n);

  // Step 6: Consistency Ratio
  const consistencyRatio = calculateConsistencyRatio(consistencyIndex, n);

  // Step 7: Konsistensi check (CR <= 0.1)
  const isConsistent = n <= 2 ? true : consistencyRatio <= 0.1;

  return {
    success: true,
    data: {
      normalizedMatrix: normalized,
      colSums,
      eigenVector,
      eigenValue: parseFloat(eigenValue.toFixed(6)),
      weightedSumVector,
      consistencyIndex: parseFloat(consistencyIndex.toFixed(6)),
      consistencyRatio: parseFloat(consistencyRatio.toFixed(6)),
      randomIndex: RANDOM_INDEX[n] || 1.59,
      isConsistent,
      n
    }
  };
}

module.exports = {
  calculateAHP,
  validateMatrix,
  normalizeMatrix,
  calculatePriorityVector,
  calculateWeightedSumVector,
  calculateLambdaMax,
  calculateConsistencyIndex,
  calculateConsistencyRatio,
  RANDOM_INDEX
};
