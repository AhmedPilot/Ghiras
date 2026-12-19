"use client";
import type { Question } from "@/content/schema";
import { Unavailable } from "@/components/ui/Unavailable";
import { FamilyChallenge } from "../family/FamilyChallenge";
import { GameShell } from "./GameShell";
import { DivineNamesGame } from "./play/DivineNamesGame";
import { KnowledgeRaceGame } from "./play/KnowledgeRaceGame";
import { MapQuestGame } from "./play/MapQuestGame";
import { MemoryGame } from "./play/MemoryGame";
import { MissingWordGame } from "./play/MissingWordGame";
import { OrderEventsGame } from "./play/OrderEventsGame";
import { SpotMistakeGame } from "./play/SpotMistakeGame";
import { WhoAmIGame } from "./play/WhoAmIGame";
import { gameBySlug } from "./registry";
import type { GamesData } from "./types";

/** Minimum content needed for each game to be playable (empty in production until content is reviewed). */
function hasContent(slug: string, g: GamesData, q: Question[]) {
  switch (slug) {
    case "who-am-i": return g.whoami.length >= 3;
    case "missing-word": return g.missingWord.length >= 3;
    case "spot-the-mistake": return g.spotMistake.length >= 3;
    case "knowledge-race": return q.length >= 5;
    case "order-events": return g.sequences.length >= 1;
    case "memory-cards": return g.memory.length >= 4;
    case "makkah-journey": return g.journey.length >= 2;
    case "family-challenge": return q.length >= 4;
    case "divine-names": return g.names.length >= 4;
    case "seerah-treasure": return g.seerah.length >= 2;
    default: return false;
  }
}

export function GamePlayer({ slug, games, questions }: { slug: string; games: GamesData; questions: Question[] }) {
  const meta = gameBySlug(slug);
  if (!meta) return null;
  if (!hasContent(slug, games, questions))
    return <Unavailable title={`لعبة «${meta.title}» بانتظار المحتوى المراجَع`}>تعتمد هذه اللعبة على محتوى ديني لم تكتمل مراجعته العلمية بعد، وستُتاح بعد المراجعة بإذن الله.</Unavailable>;
  return (
    <GameShell meta={meta}>
      {({ difficulty, ageGroup, onComplete, round }) => {
        const p = { difficulty, ageGroup, onComplete };
        switch (slug) {
          case "who-am-i": return <WhoAmIGame key={round} data={games.whoami} {...p} />;
          case "missing-word": return <MissingWordGame key={round} data={games.missingWord} {...p} />;
          case "spot-the-mistake": return <SpotMistakeGame key={round} data={games.spotMistake} {...p} />;
          case "knowledge-race": return <KnowledgeRaceGame key={round} data={questions} {...p} />;
          case "order-events": return <OrderEventsGame key={round} data={games.sequences} {...p} />;
          case "memory-cards": return <MemoryGame key={round} data={games.memory} {...p} />;
          case "makkah-journey": return <MapQuestGame key={round} variant="journey" stops={games.journey} onComplete={onComplete} />;
          case "seerah-treasure": return <MapQuestGame key={round} variant="treasure" stops={games.seerah} onComplete={onComplete} />;
          case "divine-names": return <DivineNamesGame key={round} data={games.names} {...p} />;
          case "family-challenge": return <FamilyChallenge key={round} questions={questions} onFinished={() => onComplete(0, 0)} />;
          default: return null;
        }
      }}
    </GameShell>
  );
}
