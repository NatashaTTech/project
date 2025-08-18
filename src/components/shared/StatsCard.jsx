const StatsCard = ({ 
  title, 
  value, 
  icon: Icon, 
  iconColor = 'text-primary',
  trend,
  description,
  size = 'default'
}) => {
  const isSmall = size === 'small';
  
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${isSmall ? 'p-4' : 'p-6'}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`font-medium text-gray-600 ${isSmall ? 'text-xs' : 'text-sm'}`}>{title}</p>
          <p className={`font-bold text-gray-900 ${isSmall ? 'text-xl mt-1' : 'text-3xl mt-2'}`}>{value}</p>
          {trend && (
            <div className={`flex items-center ${isSmall ? 'mt-1' : 'mt-2'}`}>
              <span className={`font-medium ${isSmall ? 'text-xs' : 'text-sm'} ${
                trend.positive ? 'text-green-600' : 'text-red-600'
              }`}>
                {trend.positive ? '+' : ''}{trend.value}
              </span>
              <span className={`text-gray-500 ml-1 ${isSmall ? 'text-xs' : 'text-sm'}`}>from last month</span>
            </div>
          )}
          {description && (
            <p className={`text-gray-500 mt-1 ${isSmall ? 'text-xs' : 'text-sm'}`}>{description}</p>
          )}
        </div>
        <div className={`rounded-lg bg-gray-50 ${iconColor} ${isSmall ? 'p-2' : 'p-3'}`}>
          <Icon className={isSmall ? 'h-4 w-4' : 'h-6 w-6'} />
        </div>
      </div>
    </div>
  );
};

export default StatsCard;