//src\components\dashboard\StudyGlanceCard.tsx
import Link from "next/link";
import { BookOpen } from "lucide-react";

export function StudyGlanceCard({ newCount, dueCount }: { newCount: number, dueCount: number }) {
  
  const total = newCount + dueCount;
  
  return (
    <div className="card bg-base-100 shadow-lg">
      <div className="card-body items-center text-center">
        {total > 0 ? (
          <>
            <span className="text-6xl font-bold">{total}</span>
            <p className="text-xl mt-2">cards to study</p>

            <div className="mt-2 text-base-content/70">
              <span className="mr-3">
                <span className="font-semibold">{newCount}</span> new
              </span>
              <span>
                <span className="font-semibold">{dueCount}</span> due
              </span>
            </div>

            <Link href="/study" className="btn btn-accent mt-4">
              <BookOpen className="mr-2" />
              Start Studying
            </Link>
          </>
        ) : (
          <>
            <span className="text-4xl">🎉</span>
            <p className="text-xl mt-2">No cards due today!</p>
            <p className="opacity-80 mt-2">You&apos;re all caught up</p>
          </>
        )}
      </div>
    </div>
  );
}
