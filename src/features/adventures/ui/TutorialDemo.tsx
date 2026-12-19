import { ArrowLeft, ArrowRight, ArrowUp, Hand } from "lucide-react";

/** Animated "how to play" picture: a hand that shows the gesture. No reading needed. */
export function TutorialDemo({
  controls,
}: {
  controls: "arrows" | "lanes" | "fly" | "touch";
}) {
  return (
    <div
      className="mx-auto flex h-40 max-w-md items-center justify-center gap-6 rounded-[2rem] bg-sky-soft"
      aria-label="شاهد كيف تلعب"
      role="img"
    >
      {controls === "touch" ? (
        <div className="relative h-24 w-48 rounded-3xl bg-white">
          <span className="absolute inset-y-6 end-6 w-24 rounded-2xl bg-sky/40" />
          <Hand
            className="adv-hand absolute end-6 top-8 h-12 w-12 text-leaf-deep"
            aria-hidden
          />
        </div>
      ) : (
        <>
          <ArrowRight className="h-14 w-14 text-leaf-deep" aria-hidden />
          <div className="relative h-24 w-40 rounded-3xl bg-white">
            <Hand
              className="adv-hand absolute end-6 top-6 h-12 w-12 text-leaf-deep"
              aria-hidden
            />
          </div>
          {controls === "lanes" || controls === "fly" ? (
            <ArrowUp className="h-14 w-14 text-leaf-deep" aria-hidden />
          ) : (
            <ArrowLeft className="h-14 w-14 text-leaf-deep" aria-hidden />
          )}
        </>
      )}
    </div>
  );
}
