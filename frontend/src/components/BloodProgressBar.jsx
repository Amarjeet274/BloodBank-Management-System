import React from 'react';

const BloodProgressBar = ({ bloodGroup, units, maxUnits = 100 }) => {
  const percentage = (units / maxUnits) * 100;
  let colorClass = 'bg-green-500';
  if (percentage < 20) colorClass = 'bg-red-500';
  else if (percentage < 40) colorClass = 'bg-yellow-500';
  
  return (
    <div className="mb-4">
      <div className="flex justify-between mb-1">
        <span className="font-medium text-gray-700 dark:text-gray-300 transition-colors duration-200">{bloodGroup}</span>
        <span className="text-sm text-gray-500 dark:text-gray-400 transition-colors duration-200">{units} units</span>
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 transition-colors duration-200">
        <div
          className={`${colorClass} h-2.5 rounded-full transition-all duration-500`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        ></div>
      </div>
    </div>
  );
};

export default BloodProgressBar;