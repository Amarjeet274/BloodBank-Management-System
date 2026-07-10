import React from 'react';

const StatCard = ({ title, value, icon: Icon, color }) => {
  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 dark:text-gray-400 text-sm font-medium transition-colors duration-200">{title}</p>
          <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2 transition-colors duration-200">{value}</p>
        </div>
        <div className={`p-3 rounded-full bg-opacity-20 ${color === 'blue' ? 'bg-blue-500' : color === 'red' ? 'bg-red-500' : color === 'green' ? 'bg-green-500' : 'bg-purple-500'}`}>
          <Icon className={`text-2xl ${color === 'blue' ? 'text-blue-500' : color === 'red' ? 'text-red-500' : color === 'green' ? 'text-green-500' : 'text-purple-500'}`} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;