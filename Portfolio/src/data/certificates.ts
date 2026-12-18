/**
 * ADD CERTIFICATES HERE — nothing else to edit.
 *
 * 1. Copy the PDF / PNG / JPG into  public/certificates/
 * 2. Add an entry below. Example:
 *
 *   {
 *     id: "python-basics",
 *     title: "Python for Everybody",
 *     issuer: "Coursera",
 *     date: "2025-03",                        // any text you like
 *     file: "/certificates/python-basics.pdf", // PDF or image
 *     thumbnail: "/certificates/python-basics.png", // optional image preview
 *   },
 *
 * While this array is empty the site shows a "coming soon" empty state.
 */
export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  date: string;
  file: string;
  thumbnail?: string;
}

export const certificates: Certificate[] = [];
