import React from 'react';

const Loading = ({ message = "Cargando..." }) => {
  return (
    <div className="text-center py-4 fade-in">
      <div style={{display: 'inline-block', width: 48, height: 48, borderRadius: 9999, border: '4px solid rgba(14,138,88,0.12)', borderTopColor: 'var(--mint-400)', animation: 'fadeIn 900ms linear infinite'}} aria-hidden="true"></div>
      <p className="mt-2 muted">{message}</p>
    </div>
  );
};

export default Loading;