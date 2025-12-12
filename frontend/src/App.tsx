import { SplitLayout } from './components/layout/SplitLayout';
import { GoldenTicketStore } from './components/store/GoldenTicket';
import { MatrixLogs } from './components/matrix/MatrixLogs';
import { purchaseTicket } from './lib/api';
import { useState } from 'react';

function App() {
  const [isSafeMode, setSafeMode] = useState(true);

  const handleSimulateChaos = () => {
    // Launch 20 concurrent requests
    for (let i = 1; i <= 20; i++) {
      // Small random delay to make it realistic race, but mostly concurrent
      const delay = Math.random() * 50;
      setTimeout(() => {
        purchaseTicket(`Bot-${i}`, isSafeMode);
      }, delay);
    }
  };

  return (
    <SplitLayout
      left={
        <GoldenTicketStore
          onSimulate={handleSimulateChaos}
          isSafeMode={isSafeMode}
          onToggleMode={() => setSafeMode(!isSafeMode)}
        />
      }
      right={<MatrixLogs />}
    />
  );
}

export default App;
