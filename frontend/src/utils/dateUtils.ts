/**
 * Utility to format dates in a clear, unambiguous way.
 * Formats a Date object or string as DD/MM/YYYY (date/month/year).
 */
export const formatDate = (dateInput: string | Date | undefined): string => {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "";
  
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  
  return `${day}/${month}/${year}`;
};
