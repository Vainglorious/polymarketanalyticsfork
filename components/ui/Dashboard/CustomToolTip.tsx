import React from 'react';

interface CustomTooltipProps {
  active: boolean;
  payload: any[];
  label: string;
  valueKey: 'count' | 'volume';
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
  valueKey
}) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-white p-2 border rounded shadow">
      <p>{`Date: ${label}`}</p>
      <p>{`${valueKey === 'volume' ? 'Volume: $' : 'Count: '}${payload[0].value}`}</p>
    </div>
  );
};

export default CustomTooltip;
