// A lightweight 3x3 cube logic implementation for generating previews
// This avoids heavy external dependencies for just a 2D preview

export type FaceColor = 'white' | 'yellow' | 'green' | 'blue' | 'red' | 'orange';
export type Face = FaceColor[]; // 9 stickers
export type CubeState = {
  U: Face; // Up (White)
  D: Face; // Down (Yellow)
  F: Face; // Front (Green)
  B: Face; // Back (Blue)
  L: Face; // Left (Orange)
  R: Face; // Right (Red)
};

const SOLVED_STATE: CubeState = {
  U: ['white', 'white', 'white', 'white', 'white', 'white', 'white', 'white', 'white'],
  D: ['yellow', 'yellow', 'yellow', 'yellow', 'yellow', 'yellow', 'yellow', 'yellow', 'yellow'],
  F: ['green', 'green', 'green', 'green', 'green', 'green', 'green', 'green', 'green'],
  B: ['blue', 'blue', 'blue', 'blue', 'blue', 'blue', 'blue', 'blue', 'blue'],
  L: ['orange', 'orange', 'orange', 'orange', 'orange', 'orange', 'orange', 'orange', 'orange'],
  R: ['red', 'red', 'red', 'red', 'red', 'red', 'red', 'red', 'red'],
};

// Helper to deep copy state
function cloneState(state: CubeState): CubeState {
  return {
    U: [...state.U],
    D: [...state.D],
    F: [...state.F],
    B: [...state.B],
    L: [...state.L],
    R: [...state.R],
  };
}

// Rotate a face 90 degrees clockwise
function rotateFace(face: Face): Face {
  const newFace = [...face];
  // Corners
  newFace[0] = face[6];
  newFace[1] = face[3];
  newFace[2] = face[0];
  newFace[5] = face[1];
  newFace[8] = face[2];
  newFace[7] = face[5];
  newFace[6] = face[8];
  newFace[3] = face[7];
  return newFace;
}

// Map moves to logic
export function applyMove(state: CubeState, move: string): CubeState {
  let s = cloneState(state);
  const m = move.replace("'", "P").replace("2", "D"); // Prime, Double

  // Basic Moves (Clockwise)
  const moves: Record<string, () => void> = {
    U: () => {
      s.U = rotateFace(s.U);
      const temp = [s.F[0], s.F[1], s.F[2]];
      s.F[0] = s.R[0]; s.F[1] = s.R[1]; s.F[2] = s.R[2];
      s.R[0] = s.B[0]; s.R[1] = s.B[1]; s.R[2] = s.B[2];
      s.B[0] = s.L[0]; s.B[1] = s.L[1]; s.B[2] = s.L[2];
      s.L[0] = temp[0]; s.L[1] = temp[1]; s.L[2] = temp[2];
    },
    D: () => {
      s.D = rotateFace(s.D);
      const temp = [s.F[6], s.F[7], s.F[8]];
      s.F[6] = s.L[6]; s.F[7] = s.L[7]; s.F[8] = s.L[8];
      s.L[6] = s.B[6]; s.L[7] = s.B[7]; s.L[8] = s.B[8];
      s.B[6] = s.R[6]; s.B[7] = s.R[7]; s.B[8] = s.R[8];
      s.R[6] = temp[0]; s.R[7] = temp[1]; s.R[8] = temp[2];
    },
    R: () => {
      s.R = rotateFace(s.R);
      const temp = [s.U[2], s.U[5], s.U[8]];
      s.U[2] = s.F[2]; s.U[5] = s.F[5]; s.U[8] = s.F[8];
      s.F[2] = s.D[2]; s.F[5] = s.D[5]; s.F[8] = s.D[8];
      s.D[2] = s.B[6]; s.D[5] = s.B[3]; s.D[8] = s.B[0];
      s.B[6] = temp[0]; s.B[3] = temp[1]; s.B[0] = temp[2];
    },
    L: () => {
      s.L = rotateFace(s.L);
      const temp = [s.U[0], s.U[3], s.U[6]];
      s.U[0] = s.B[8]; s.U[3] = s.B[5]; s.U[6] = s.B[2];
      s.B[8] = s.D[0]; s.B[5] = s.D[3]; s.B[2] = s.D[6];
      s.D[0] = s.F[0]; s.D[3] = s.F[3]; s.D[6] = s.F[6];
      s.F[0] = temp[0]; s.F[3] = temp[1]; s.F[6] = temp[2];
    },
    F: () => {
      s.F = rotateFace(s.F);
      const temp = [s.U[6], s.U[7], s.U[8]];
      s.U[6] = s.L[8]; s.U[7] = s.L[5]; s.U[8] = s.L[2];
      s.L[2] = s.D[0]; s.L[5] = s.D[1]; s.L[8] = s.D[2];
      s.D[0] = s.R[6]; s.D[1] = s.R[3]; s.D[2] = s.R[0];
      s.R[0] = temp[0]; s.R[3] = temp[1]; s.R[6] = temp[2];
    },
    B: () => {
      s.B = rotateFace(s.B);
      const temp = [s.U[0], s.U[1], s.U[2]];
      s.U[0] = s.R[2]; s.U[1] = s.R[5]; s.U[2] = s.R[8];
      s.R[2] = s.D[8]; s.R[5] = s.D[7]; s.R[8] = s.D[6];
      s.D[6] = s.L[0]; s.D[7] = s.L[3]; s.D[8] = s.L[6];
      s.L[0] = temp[2]; s.L[3] = temp[1]; s.L[6] = temp[0];
    },
  };

  const baseMove = m.charAt(0);
  const suffix = m.length > 1 ? m.charAt(1) : "";

  if (moves[baseMove]) {
    moves[baseMove]();
    if (suffix === "2" || suffix === "D") {
      moves[baseMove]();
    } else if (suffix === "P") {
      // 3 rotations = 1 prime rotation
      moves[baseMove]();
      moves[baseMove]();
    }
  }

  return s;
}

export function getCubeStateFromScramble(scramble: string): CubeState {
  let state = cloneState(SOLVED_STATE);
  if (!scramble) return state;

  const moves = scramble.trim().split(/\s+/);
  for (const move of moves) {
    state = applyMove(state, move);
  }
  return state;
}
