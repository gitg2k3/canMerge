"use client";
import { useState } from "react";
import type { Story } from "@/lib/data/types";
import { StoryCard } from "./StoryCard";

export interface StoryGridItem {
  story: Story;
  programTitle: string;
  href: string;
}

/**
 * Finovate Insights 3-column loop grid with progressive "Load more" reveal.
 */
export function StoriesGrid({ items, pageSize = 9 }: { items: StoryGridItem[]; pageSize?: number }) {
  const [visible, setVisible] = useState(pageSize);
  const shown = items.slice(0, visible);
  const hasMore = visible < items.length;

  return (
    <>
      <div className="grid auto-rows-fr gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map(({ story, programTitle, href }) => (
          <StoryCard key={story.slug} s={story} programTitle={programTitle} href={href} />
        ))}
      </div>

      {hasMore && (
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + pageSize)}
            className="btn btn-dark"
          >
            Load more stories
          </button>
        </div>
      )}
    </>
  );
}
