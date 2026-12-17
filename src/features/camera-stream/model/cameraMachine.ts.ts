export type CameraStatus = "idle" | "connecting" | "streaming" | "error";

export interface CameraState {
  status: CameraStatus;
  isModalOpen: boolean;
  error: string | null;
}

export type CameraEvent =
  | { type: "START" }
  | { type: "WS_OPEN" }
  | { type: "WS_ERROR"; message: string }
  | { type: "FRAME_SIZE_MISMATCH"; message: string }
  | { type: "WS_CLOSE" }
  | { type: "STOP" };

export const INITIAL_CAMERA_STATE: CameraState = {
  status: "idle",
  isModalOpen: false,
  error: null,
};

export function cameraReducer(state: CameraState, event: CameraEvent): CameraState {
  switch (state.status) {
    case "idle":
      if (event.type === "START") {
        return { status: "connecting", isModalOpen: true, error: null };
      }
      return state;

    case "connecting":
      if (event.type === "WS_OPEN") {
        return { ...state, status: "streaming", error: null };
      }
      if (event.type === "WS_ERROR") {
        return { ...state, status: "error", error: event.message };
      }
      if (event.type === "WS_CLOSE" || event.type === "STOP") {
        return INITIAL_CAMERA_STATE;
      }
      return state;

    case "streaming":
      if (event.type === "FRAME_SIZE_MISMATCH") {
        return { ...state, status: "error", error: event.message };
      }
      if (event.type === "WS_ERROR") {
        return { ...state, status: "error", error: event.message };
      }
      if (event.type === "WS_CLOSE" || event.type === "STOP") {
        return INITIAL_CAMERA_STATE;
      }
      return state;

    case "error":
      if (event.type === "START") {
        return { status: "connecting", isModalOpen: true, error: null };
      }
      if (event.type === "STOP") {
        return INITIAL_CAMERA_STATE;
      }
      return state;
  }
}