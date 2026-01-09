/**
 * Formats a date string or Firestore Timestamp to a human-readable format
 * @param {string|object} dateSource - ISO string or Firestore Timestamp
 * @returns {string} Formatted date string
 */
export const formatDate = (dateSource) => {
  if (!dateSource) return 'N/A';

  try {
    let date;
    
    // Handle Firestore Timestamp
    if (dateSource.toDate && typeof dateSource.toDate === 'function') {
      date = dateSource.toDate();
    } else {
      date = new Date(dateSource);
    }

    // Check if valid date
    if (isNaN(date.getTime())) {
      return dateSource.toString();
    }

    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch (error) {
    console.error('Error formatting date:', error);
    return dateSource.toString();
  }
};
