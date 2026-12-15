/** Errors that start in a worker (see ../errors). */
export default {
  avifFailed: 'The AVIF encoder failed.',
  heicEmpty: 'No picture was found in this file.',
  heicFailed: 'This HEIC file could not be decoded.',
  downloadFailed: 'The download failed (HTTP {status}). Check your connection and try again.',
  downloadTooBig: 'The download was larger than expected, so it was discarded.',
  downloadStopped: 'The download stopped early. Try again to resume it.',
  downloadChecksum: 'The downloaded file did not match its published checksum, so it was discarded. Try again.',
  modelNotOpen: 'The model is not open.',
  speechNotOpen: 'The speech model is not open.',
  captionNotOpen: 'The image description model is not open.',
} as const;
