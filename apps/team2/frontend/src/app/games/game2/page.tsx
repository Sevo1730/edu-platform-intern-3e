'use client';

import { GameCanvas } from './_components/GameCanvas';
import { GameOverOverlay } from './_components/GameOverOverlay';
import { NameEntryOverlay } from './_components/NameEntryOverlay';
import { ShooterGameShell } from './_components/ShooterGameShell';
import { useShooterLogic } from './_hooks/useShooterLogic';
import { useGame } from '../../context/GameContext';

export default function Shooter2DPage() {
  const { character } = useGame();
  const {
    canvasRef,
    screen,
    finalScore,
    finalWave,
    startGame,
    replay,
  } = useShooterLogic(character.name);

  return (
    <ShooterGameShell screen={screen}>
      <GameCanvas ref={canvasRef} />
      {screen === 'name' && (
        <NameEntryOverlay
          playerName={character.name}
          onPlayerNameChange={() => {}}
          onStart={() => startGame()}
        />
      )}
      {screen === 'gameover' && (
        <GameOverOverlay
          finalScore={finalScore}
          finalWave={finalWave}
          onReplay={replay}
        />
      )}
    </ShooterGameShell>
  );
}
