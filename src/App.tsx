import { useEffect, useState } from 'react';
import { useDeckStore } from './store';
import { PlayerHome } from './components/player/PlayerHome';
import { DeckDetail } from './components/player/DeckDetail';
import { GameScreen } from './components/player/GameScreen';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { DeckEditor } from './components/admin/DeckEditor';
import { CardList } from './components/admin/CardList';
import { Toast } from './components/Toast';

type Mode = 'player' | 'admin';

type Route =
  | { name: 'home' }
  | { name: 'detail'; deckId: string }
  | { name: 'game'; deckId: string; drinking: boolean }
  | { name: 'admin' }
  | { name: 'newDeck' }
  | { name: 'editDeck'; deckId: string }
  | { name: 'cards'; deckId: string };

export default function App() {
  const decks = useDeckStore((s) => s.decks);
  const loaded = useDeckStore((s) => s.loaded);
  const load = useDeckStore((s) => s.load);

  const [mode, setMode] = useState<Mode>('player');
  const [route, setRoute] = useState<Route>({ name: 'home' });

  useEffect(() => {
    load();
  }, [load]);

  if (!loaded) {
    return (
      <div className="fixed inset-0 flex items-center justify-center text-white/40 text-sm">
        Đang tải…
      </div>
    );
  }

  // Game is fullscreen; render outside of any layout
  if (route.name === 'game') {
    const deck = decks.find((d) => d.id === route.deckId);
    if (!deck) {
      setRoute({ name: 'home' });
      return null;
    }
    return (
      <>
        <GameScreen
          deck={deck}
          drinking={route.drinking}
          onExit={() => setRoute({ name: 'detail', deckId: deck.id })}
        />
        <Toast />
      </>
    );
  }

  if (mode === 'player') {
    if (route.name === 'detail') {
      const deck = decks.find((d) => d.id === route.deckId);
      if (!deck) {
        setRoute({ name: 'home' });
        return null;
      }
      return (
        <>
          <DeckDetail
            deck={deck}
            onBack={() => setRoute({ name: 'home' })}
            onStart={(drinking) => setRoute({ name: 'game', deckId: deck.id, drinking })}
          />
          <Toast />
        </>
      );
    }
    return (
      <>
        <PlayerHome
          decks={decks}
          onOpen={(id) => setRoute({ name: 'detail', deckId: id })}
          onAdmin={() => { setMode('admin'); setRoute({ name: 'admin' }); }}
        />
        <Toast />
      </>
    );
  }

  // admin mode
  if (route.name === 'editDeck' || route.name === 'newDeck') {
    const editing = route.name === 'editDeck' ? decks.find((d) => d.id === route.deckId) : null;
    if (route.name === 'editDeck' && !editing) {
      setRoute({ name: 'admin' });
      return null;
    }
    return (
      <>
        <DeckEditor
          deck={editing ?? null}
          onBack={() => setRoute({ name: 'admin' })}
          onOpenCards={(id) => setRoute({ name: 'cards', deckId: id })}
        />
        <Toast />
      </>
    );
  }

  if (route.name === 'cards') {
    const deck = decks.find((d) => d.id === route.deckId);
    if (!deck) {
      setRoute({ name: 'admin' });
      return null;
    }
    return (
      <>
        <CardList
          deck={deck}
          onBack={() => setRoute({ name: 'editDeck', deckId: deck.id })}
        />
        <Toast />
      </>
    );
  }

  return (
    <>
      <AdminDashboard
        onPickDeck={(id) => setRoute({ name: 'editDeck', deckId: id })}
        onNewDeck={() => setRoute({ name: 'newDeck' })}
        onPlayer={() => { setMode('player'); setRoute({ name: 'home' }); }}
      />
      <Toast />
    </>
  );
}
