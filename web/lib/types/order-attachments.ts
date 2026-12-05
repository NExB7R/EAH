export type OrderAttachmentPreview =
  | { type: 'image'; size: number; mime: string }
  | { type: 'voice'; size: number; mime: string; duration_sec: number }
