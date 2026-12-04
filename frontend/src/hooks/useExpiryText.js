// src/hooks/useExpiryText.js

const useExpiryText = () => {
  const getExpiryText = (expiryDate) => {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diffMs = expiry - now;
    const absDiff = Math.abs(diffMs);

    const mins = Math.floor(absDiff / (1000 * 60));
    const hours = Math.floor(absDiff / (1000 * 60 * 60));
    const days = Math.floor(absDiff / (1000 * 60 * 60 * 24));
    const months = Math.floor(days / 30.44); // avg month length
    const years = Math.floor(months / 12);
    const remMonths = months % 12;

    if (diffMs > 0) {
      // Future
      if (mins < 60) return `expires in ${mins} mins`;
      if (hours < 24) return `expires in ${hours} hours`;
      if (days < 30) return `expires in ${days} days`;
      if (months < 12) return `expires in ${months} months`;
      return `expires in ${years} years${remMonths > 0 ? ` and ${remMonths} months` : ''}`;
    } else {
      // Past
      if (mins < 60) return `expired ${mins} mins ago`;
      if (hours < 24) return `expired ${hours} hours ago`;
      if (days < 30) return `expired ${days} days ago`;
      if (months < 12) return `expired ${months} months ago`;
      return `expired ${years} years${remMonths > 0 ? ` and ${remMonths} months` : ''} ago`;
    }
  };

  return getExpiryText;
};

export default useExpiryText;
