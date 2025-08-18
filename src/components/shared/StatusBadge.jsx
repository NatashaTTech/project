const StatusBadge = ({ status, variant = 'default' }) => {
  const getStatusClasses = (status) => {
    const baseClasses = variant === 'large' 
      ? 'px-3 py-1 text-sm font-semibold rounded-md'
      : 'px-2 py-1 text-xs font-semibold rounded-full';

    if (!status) {
      return `${baseClasses} bg-gray-100 text-gray-800`;
    }

    switch (status.toLowerCase()) {
      case 'pending':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case 'selected':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'confirmed':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'completed':
        return `${baseClasses} bg-purple-100 text-purple-800`;
      case 'rejected':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'open':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'filled':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case 'closed':
        return `${baseClasses} bg-gray-100 text-gray-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  return (
    <span className={getStatusClasses(status)}>
      {status ? status.toUpperCase() : 'UNKNOWN'}
    </span>
  );
};

export default StatusBadge;