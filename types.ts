
export enum AppState {
  START = 'START',
  CAMERA = 'CAMERA',
  PROCESSING = 'PROCESSING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export interface ProcessingResult {
  imageUrl: string;
  originalCapture: string;
}
