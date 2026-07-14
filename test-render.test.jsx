import { describe, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './src/App.jsx';

describe('App interactions', () => {
  it('renders and interacts without crashing', async () => {
    try {
      render(<App />);
      console.log('1. Rendered Morning Brief');
      
      // Navigate to Simulator
      const simButton = screen.getAllByText('Simulate')[0];
      fireEvent.click(simButton);
      console.log('2. Navigated to Simulator');

      // Click an intervention card
      const strategyCard = screen.getAllByText('Teacher Reading Circles')[0];
      fireEvent.click(strategyCard);
      console.log('3. Clicked Strategy Card');

      // Try Library Kits
      const libCard = screen.getAllByText('Library Kits')[0];
      fireEvent.click(libCard);
      console.log('4. Clicked Library Kits Card');

    } catch (e) {
      console.error('RENDER CRASH:', e);
      throw e;
    }
  });
});
