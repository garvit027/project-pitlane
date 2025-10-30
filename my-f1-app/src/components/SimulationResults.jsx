import React from 'react';
import './SimulationResults.css'; // We'll create this CSS

function SimulationResults({ results }) {
  if (!results) {
    return null; // Don't render if no results
  }

  return (
    <div className={`simulation-results ${results.success ? 'success' : 'failed'}`}>
      <h4>🔍 Simulation Results</h4>
      {results.success ? (
        <div className="results-summary success">
           <span className="icon">✅</span> Simulation Passed
        </div>
      ) : (
        <div className="results-summary failed">
           <span className="icon">❌</span> Simulation Failed
        </div>
      )}
      <div className="results-details">
        {results.success ? (
          <>
            <div className="detail-item">
              <span className="label">Estimated Gas Used:</span>
              <span className="value">{results.gasUsed?.toLocaleString() ?? 'N/A'}</span>
            </div>
            {/* Add more details if needed, e.g., logs, output */}
            {results.logs && results.logs.length > 0 && (
                <div className="detail-item">
                    <span className="label">Events Emitted:</span>
                    <span className="value">{results.logs.length}</span>
                </div>
            )}
          </>
        ) : (
          <div className="detail-item error-detail">
            <span className="label">Error:</span>
            <span className="value">{results.error || 'Unknown simulation error'}</span>
          </div>
        )}
      </div>
       {/* Optionally link to Tenderly dashboard if simulation was saved */}
       {/* <a href={`https://dashboard.tenderly.co/...`} target="_blank" rel="noopener noreferrer">View on Tenderly</a> */}
    </div>
  );
}

export default SimulationResults;
