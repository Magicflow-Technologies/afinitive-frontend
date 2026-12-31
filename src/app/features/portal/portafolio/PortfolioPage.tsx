'use client';

import React from 'react';
import PortfolioTable from './components/PortfolioTable';
import StockHoldingsSection from './components/StockHoldingsSection';

export default function PortfolioPage() {
  return (
    <div className="space-y-12">
      <PortfolioTable />
      <StockHoldingsSection />
    </div>
  );
}
