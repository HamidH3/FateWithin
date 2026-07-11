/** Turn a Cloudinary delivery URL into a forced-download URL. */
export function downloadUrl(url: string): string {
  return url.replace("/upload/", "/upload/fl_attachment/");
}
