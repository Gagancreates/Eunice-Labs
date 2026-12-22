'use client';

import React, { useState } from 'react';
import { EntryRow } from './EntryList';
import { Resource } from '../types';

interface ResourceListProps {
  items: Resource[];
  /** How many to show before the reader asks for more, and how many each click reveals */
  initialCount?: number;
}

const ResourceList: React.FC<ResourceListProps> = ({ items, initialCount = 5 }) => {
  const [visibleCount, setVisibleCount] = useState(initialCount);
  const visible = items.slice(0, visibleCount);
  const remaining = items.length - visible.length;

  return (
    <div>
      <div className="border-t border-lab-accent/20">
        {visible.map((resource, i) => (
          <EntryRow
            key={resource.id}
            index={i}
            entry={{
              key: String(resource.id),
              title: resource.title,
              description: resource.description,
              meta: resource.type,
              href: resource.url,
            }}
          />
        ))}
      </div>

      {(remaining > 0 || visibleCount > initialCount) && (
        <div className="mt-8 flex items-center gap-6">
          {remaining > 0 && (
            <button
              type="button"
              onClick={() => setVisibleCount((count) => count + initialCount)}
              className="font-sans text-xs uppercase tracking-widest text-lab-text/40 hover:text-lab-accent transition-colors"
            >
              Load more ({remaining})
            </button>
          )}
          {visibleCount > initialCount && (
            <button
              type="button"
              onClick={() => setVisibleCount(initialCount)}
              className="font-sans text-xs uppercase tracking-widest text-lab-text/40 hover:text-lab-accent transition-colors"
            >
              Show less
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ResourceList;
